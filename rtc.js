/* JJHQ direct link (James, 26 Dec 2026): WebRTC data channel between
   the two players' phones so a move lands near-instantly when both
   are in the game, instead of waiting on the sheet poll.
   - Signalling (offer/answer) rides the same private Sheet endpoint
     on a per-game board (rtc-<game>-<id>) so it never evicts moves.
   - The sheet stays the source of truth: every move is still posted
     there exactly as before. The direct channel is only a fast path;
     if it never connects (different networks that block peer links,
     opponent away, old browser) play continues on the 1s poll,
     unchanged. Nothing to tap, nothing to configure.
   - Non-trickle: wait for ICE gathering (max 2.5s), then one offer /
     one answer row. Host candidates cover same-Wi-Fi; STUN helps
     direct links across the internet. No TURN relay, no third-party
     game backend, no IP shown or stored by us (candidates live only
     inside the two browsers and the private sheet signalling row).
   - Ping/pong every 5s measures real round-trip; state exposed for
     the tiny "direct link" line and for tests.
   - Fast-path message kinds (26 Dec 2026): besides moves, the same
     channel carries nudge (turn reminder), invite / responded
     (challenge created, joined, declined, deleted), wave/message
     (silly hello reply) and presence. Every one is ALSO posted to
     the sheet exactly as before — the channel only beats the poll,
     the sheet remains the source of truth. sendFast() never queues:
     a stale nudge flushed minutes later is worse than the sheet
     row, so it returns false unless the channel is open right now
     and the caller just relies on its sheet post. Ackable kinds
     carry a mid; the receiver acks and drops duplicate mids, so a
     fast toast + the later sheet row never double-toast. Presence
     rides the channel on open and every 20s while connected; the
     sheet heartbeat stays as the away/lobby fallback. */
(function(){
"use strict";
function now(){return Date.now()}
function rid(p){return p+"-"+now().toString(36)+"-"+Math.random().toString(36).slice(2,9)}
function eq(a,b){return !!a&&!!b&&String(a).toLowerCase()===String(b).toLowerCase()}
var ACKABLE={nudge:1,invite:1,responded:1,wave:1,message:1,"bs-move":1,"c4-move":1};
function mid(p){return (p||"m")+"-"+now().toString(36)+"-"+Math.random().toString(36).slice(2,10)}
/* Optimistic bell clear (26 Dec 2026): responding to a nudge/invite
   in a game dismisses its homepage drawer row + badge at once, by
   key prefix over the shared bell cache/history — no waiting for
   the next alerts poll to reconcile. History rows stay for View
   all; only popup/badge eligibility clears, exactly like the
   drawer's own dismiss. Returns the keys cleared. */
function bellDismiss(prefixes){
 try{
  var keys={};
  ["jjhq_bell_cache","jjhq_bell_history"].forEach(function(store){
   var rows=[];try{rows=JSON.parse(localStorage.getItem(store)||"[]")||[]}catch(e){}
   rows.forEach(function(a){if(a&&a.key)keys[a.key]=1})});
  var hit=Object.keys(keys).filter(function(k){
   return (prefixes||[]).some(function(px){return px&&k.indexOf(px)===0})});
  if(!hit.length)return hit;
  ["jjhq_bell_dismissed","jjhq_bell_read"].forEach(function(store){
   var o={};try{o=JSON.parse(localStorage.getItem(store)||"{}")||{}}catch(e){}
   var at=now();hit.forEach(function(k){if(!o[k])o[k]=at});
   var ks=Object.keys(o).sort(function(a,b){return o[b]-o[a]}).slice(0,500),out={};
   ks.forEach(function(k){out[k]=o[k]});
   try{localStorage.setItem(store,JSON.stringify(out))}catch(e){}});
  return hit;
 }catch(e){return[]}
}
/* Pre-dismiss one exact turn-toast key (updates.js): a reminder
   shown instantly over the direct link must not pop again when
   the sheet poll builds the same reminder toast. */
function toastDismiss(key){
 if(!key)return;
 try{var d=JSON.parse(localStorage.getItem("jjhq_turn_dismissed")||"[]")||[];
  if(d.indexOf(key)<0){d.push(key);
   localStorage.setItem("jjhq_turn_dismissed",JSON.stringify(d.slice(-120)))}}catch(e){}
}

function connect(opts){
 var EP=opts.ep,board=opts.board,me=opts.me,opp=opts.opp,initiator=!!opts.initiator;
 var onMessage=opts.onMessage||function(){},onState=opts.onState||function(){},
     onAck=opts.onAck||function(){};
 var pc=null,dc=null,sid=null,state="idle",rtt=null,path=null,closed=false;
 var pollTimer=null,retryTimer=null,pingTimer=null,presenceTimer=null,answeredSid=null,offerAt=0,attempt=0,startedAt=now(),queued=[],lastPong=0,restarting=false;
 var seenMids={},seenMidOrder=[];
 var stats={attempts:0,connectedAt:0,sent:0,received:0,acked:0,deduped:0,
  presenceSent:0,presenceReceived:0,lastPresenceAt:0,lastRtt:null,path:null,
  lastError:null,signalsSeen:0,stage:null,ice:null,conn:null};
 function setState(s){if(state===s)return;state=s;try{onState(s,{rtt:rtt,path:path})}catch(e){}}
 function postSignal(kind,sdp){
  /* endpoint drops meta over ~1k chars: chunk the SDP across rows */
  var CH=700,parts=[];
  for(var i=0;i<sdp.length;i+=CH)parts.push(sdp.slice(i,i+CH));
  return Promise.all(parts.map(function(chunk,idx){
   var body={game:"progressive-drawing-game",board:board,name:me,
    score:Math.floor((now()-Date.UTC(2026,0,1))/600000),run_id:rid("rtc"),played_at:new Date().toISOString(),
    meta:{t:"rtc",kind:kind,sid:sid,from:me,to:opp,part:idx,n:parts.length,sdp:chunk}};
   return fetch(EP,{method:"POST",headers:{"Content-Type":"text/plain"},
    body:JSON.stringify(body)}).then(function(r){return r.json()}).catch(function(){return null});
  }));
 }
 function assemble(rows){
  var groups={};
  rows.forEach(function(r){
   var m=metaOf(r);
   if(m.t!=="rtc"||!m.sid||!m.kind)return;
   var key=m.sid+"|"+m.kind;
   var g=groups[key]||(groups[key]={kind:m.kind,sid:m.sid,from:m.from,to:m.to,
    parts:{},n:m.n||1,at:Date.parse(r.played_at)||0});
   g.parts[m.part||0]=m.sdp||"";
   g.at=Math.max(g.at,Date.parse(r.played_at)||0);
  });
  return Object.keys(groups).map(function(k){
   var g=groups[k],out=[];
   for(var i=0;i<g.n;i++){if(g.parts[i]==null)return null;out.push(g.parts[i])}
   g.sdp=out.join("");return g;
  }).filter(Boolean).sort(function(a,b){return a.at-b.at});
 }
 function fetchSignals(){
  return fetch(EP+"?game=progressive-drawing-game&board="+encodeURIComponent(board)+
   "&limit=40&_="+now()).then(function(r){return r.json()})
   .then(function(d){return (d&&d.scores)||[]}).catch(function(){return[]});
 }
 function metaOf(row){var m=row&&row.meta;if(typeof m==="string"){try{m=JSON.parse(m)}catch(e){m=null}}return m||{}}
 function slimSdp(sdp){
  /* Drop lines a data channel never needs; fewer signalling rows,
     faster sheet round-trip. Keep candidates, dtls, sctp, mid. */
  return sdp.split(/\r?\n/).filter(function(l){
   /* keep a=group:BUNDLE: max-bundle peers reject an offer without it */
   return l && !/^a=(extmap|rtcp-fb|fmtp|rtpmap|ssrc|msid|ice-options:trickle)/.test(l)
    && !/^a=candidate:.*\btyp (prflx|relay)\b/.test(l)
    && !/^a=candidate:.*\btcp\b/.test(l);
  }).join("\r\n")+"\r\n";
 }
 function waitIce(pc){
  /* Early-send: host candidates (same Wi-Fi, the common case) appear
     in ms; one srflx is enough for direct-internet. Don't wait for
     full gathering (was up to 2.5s) — send at first host+350ms grace
     for srflx, hard cap 1.1s. */
  return new Promise(function(res){
   if(pc.iceGatheringState==="complete"){res();return}
   var done=false,hostAt=0,srflx=false;
   function fin(){if(!done){done=true;res()}}
   pc.addEventListener("icecandidate",function(e){
    if(!e.candidate){fin();return}
    var c=e.candidate.candidate||"";
    if(/ typ host /.test(c)&&!hostAt){hostAt=now();setTimeout(fin,srflx?60:350)}
    if(/ typ srflx /.test(c)){srflx=true;if(hostAt)setTimeout(fin,60)}
   });
   pc.addEventListener("icegatheringstatechange",function(){
    if(pc.iceGatheringState==="complete")fin()});
   setTimeout(fin,1100);
  });
 }
 function sendPresence(ch){
  if(!ch||ch.readyState!=="open"||document.hidden)return;
  try{ch.send(JSON.stringify({kind:"presence",from:me,at:now(),
   page:location.pathname}));stats.presenceSent++}catch(e){}
 }
 function wireChannel(ch){
  dc=ch;
  ch.onopen=function(){
   stats.connectedAt=now();lastPong=now();stats.lastPresenceAt=now();
   setState("connected");queued.splice(0).forEach(function(q){try{ch.send(JSON.stringify(q));stats.sent++}catch(e){}});
   startPing();measurePath();pollSignals();
   try{ch.send(JSON.stringify({kind:"hello",from:me,at:now()}))}catch(e){}
   sendPresence(ch);
   clearInterval(presenceTimer);
   presenceTimer=setInterval(function(){sendPresence(ch)},20000);
  };
  ch.onclose=function(){if(!closed&&dc===ch){setState("closed");scheduleRetry(500)}};
  ch.onerror=function(){};
  ch.onmessage=function(ev){
   var m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(!m||typeof m!=="object")return;
   if(m.kind==="ping"){try{ch.send(JSON.stringify({kind:"pong",at:m.at}))}catch(e){}return}
   if(m.kind==="pong"){lastPong=now();rtt=Math.max(1,now()-m.at);stats.lastRtt=rtt;
    try{onState(state,{rtt:rtt,path:path})}catch(e){}return}
   if(m.kind==="ack"){stats.acked++;try{onAck(m)}catch(e){}return}
   if(m.kind==="hello"){stats.lastPresenceAt=now();return}
   if(m.kind==="presence"){stats.presenceReceived++;stats.lastPresenceAt=now();
    stats.received++;onMessage(m);return}
   if(m.mid&&ACKABLE[m.kind]){
    try{ch.send(JSON.stringify({kind:"ack",mid:m.mid,at:now()}))}catch(e){}
    if(seenMids[m.mid]){stats.deduped++;return}
    seenMids[m.mid]=1;seenMidOrder.push(m.mid);
    if(seenMidOrder.length>200)delete seenMids[seenMidOrder.shift()];
   }
   stats.received++;onMessage(m);
  };
 }
 function startPing(){
  clearInterval(pingTimer);
  var ping=function(){if(dc&&dc.readyState==="open"){
   try{dc.send(JSON.stringify({kind:"ping",at:now()}))}catch(e){}}};
  ping();pingTimer=setInterval(function(){ping();
   if(lastPong&&now()-lastPong>9000&&state==="connected"){setState("closed");scheduleRetry(300)}},2000);
 }
 function measurePath(){
  if(!pc||!pc.getStats)return;
  pc.getStats().then(function(rep){
   var pair=null,cands={};
   rep.forEach(function(s){
    if(s.type==="local-candidate"||s.type==="remote-candidate")cands[s.id]=s;
    if(s.type==="candidate-pair"&&(s.selected||s.nominated)&&s.state==="succeeded")pair=s;
   });
   if(pair){var lc=cands[pair.localCandidateId];
    if(lc){path=lc.candidateType==="host"?"local Wi-Fi":
     lc.candidateType==="relay"?"relay":"direct internet";
     stats.path=path;try{onState(state,{rtt:rtt,path:path})}catch(e){}}}
  }).catch(function(){});
 }
 function newPeer(){
  closePeer();
  pc=new RTCPeerConnection({iceServers:[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun.cloudflare.com:3478"]}],
   iceCandidatePoolSize:4,bundlePolicy:"max-bundle",rtcpMuxPolicy:"require"});
  var mine=pc;
  pc.oniceconnectionstatechange=function(){if(pc===mine)stats.ice=mine.iceConnectionState};
  pc.onconnectionstatechange=function(){
   if(pc===mine)stats.conn=mine.connectionState;
   if(!pc||pc!==mine)return;
   if(pc.connectionState==="failed"){
    if(state==="connected")setState("closed");
    scheduleRetry(400);
   }else if(pc.connectionState==="disconnected"&&state==="connected"){
    /* brief blip (Wi-Fi roam): ICE restart in place first */
    setTimeout(function(){
     if(closed||pc!==mine||mine.connectionState==="connected")return;
     if(initiator&&mine.restartIce&&!restarting){restarting=true;
      try{mine.restartIce()}catch(e){}
      mine.createOffer({iceRestart:true}).then(function(o){return mine.setLocalDescription(o)})
       .then(function(){return waitIce(mine)})
       .then(function(){restarting=false;sid=rid("s");return postSignal("offer",slimSdp(mine.localDescription.sdp))})
       .then(function(){pollSignals()}).catch(function(){restarting=false;scheduleRetry(500)});
     }else scheduleRetry(1500);
    },1200);
   }
  };
  if(!initiator)pc.ondatachannel=function(ev){wireChannel(ev.channel)};
  return pc;
 }
 function closePeer(){
  clearInterval(pingTimer);clearInterval(presenceTimer);
  try{if(dc)dc.close()}catch(e){}
  try{if(pc)pc.close()}catch(e){}
  dc=null;pc=null;
 }
 function scheduleRetry(ms){
  if(closed)return;
  clearTimeout(retryTimer);
  retryTimer=setTimeout(function(){if(!closed&&state!=="connected")start()},ms);
 }
 function start(){
  if(closed||state==="connected"||state==="connecting")return;
  if(typeof RTCPeerConnection==="undefined"){setState("unsupported");return}
  attempt++;stats.attempts=attempt;setState("connecting");
  sid=rid("s");
  var peer=newPeer();
  if(initiator){
   wireChannel(peer.createDataChannel("jjhq",{ordered:true}));
   peer.createOffer().then(function(o){return peer.setLocalDescription(o)})
    .then(function(){return waitIce(peer)})
    .then(function(){
     if(closed||pc!==peer)return;
     offerAt=now();
     return postSignal("offer",slimSdp(peer.localDescription.sdp));
    }).then(function(){pollSignals()})
    .catch(function(e){stats.lastError="offer:"+(e&&e.message||e);scheduleRetry(1200)});
  }else{
   pollSignals();
  }
  /* give this attempt 30s, then quietly try again with a fresh sid */
  clearTimeout(retryTimer);
  var wait=Math.min(14000*Math.pow(1.7,attempt-1),120000);
  retryTimer=setTimeout(function(){
   if(!closed&&state!=="connected"){setState("idle");start()}
  },wait);
 }
 function pollSignals(){
  stopPoll();
  var tick=function(){
   if(closed)return;
   if(document.hidden){pollTimer=setTimeout(tick,3000);return}
   fetchSignals().then(function(rows){
    if(closed)return;
    var sigs=assemble(rows),acted=false;stats.signalsSeen=sigs.length;
    for(var i=sigs.length-1;i>=0&&!acted;i--){
     var m=sigs[i];
     if(!eq(m.from,opp)||!eq(m.to,me))continue;
     if(now()-m.at>90000)continue; /* stale */
     if(initiator&&m.kind==="answer"&&m.sid===sid&&pc&&!pc.remoteDescription){
      acted=true;
      pc.setRemoteDescription({type:"answer",sdp:m.sdp}).catch(function(e){stats.lastError="setAnswer:"+(e&&e.message||e)});
     }else if(!initiator&&m.kind==="offer"){
      if(m.sid===answeredSid)break; /* newest offer already answered; older ones are dead */
      acted=true;answeredSid=m.sid;sid=m.sid;stats.stage="offer-seen";
      var peer=newPeer();
      peer.setRemoteDescription({type:"offer",sdp:m.sdp})
       .then(function(){stats.stage="remote-set";return peer.createAnswer()})
       .then(function(a){stats.stage="answer-made";return peer.setLocalDescription(a)})
       .then(function(){stats.stage="local-set";return waitIce(peer)})
       .then(function(){stats.stage="ice-done";if(!closed&&pc===peer)return postSignal("answer",slimSdp(peer.localDescription.sdp))})
       .catch(function(e){stats.lastError="answer:"+(e&&e.message||e)});
     }
    }
    var age=now()-startedAt;
    pollTimer=setTimeout(tick,state==="connected"?6000:(age<25000?450:age<90000?1200:3500));
   });
  };
  tick();
 }
 function stopPoll(){clearTimeout(pollTimer);pollTimer=null}
 function wake(){
  if(closed||document.hidden)return;
  if(state==="connected"){startPing();return}
  startedAt=now();
  if(state==="connecting"){pollSignals()}else start();
 }
 document.addEventListener("visibilitychange",wake);
 window.addEventListener("online",wake);
 window.addEventListener("focus",wake);
 window.addEventListener("pageshow",wake);
 start();
 function stamp(obj){
  if(obj&&ACKABLE[obj.kind]&&!obj.mid)obj.mid=mid(obj.kind);
  if(obj&&!obj.from)obj.from=me;
  if(obj&&!obj.at)obj.at=new Date(now()).toISOString();
  return obj;
 }
 return {
  wake:wake,
  connected:function(){return state==="connected"&&!!dc&&dc.readyState==="open"},
  /* Notifications only: deliver now over the open channel or not
     at all (sheet post is the fallback). True = handed to peer. */
  sendFast:function(obj){
   if(closed||!dc||dc.readyState!=="open")return false;
   try{dc.send(JSON.stringify(stamp(obj)));stats.sent++;return true}
   catch(e){return false}
  },
  sendPresence:function(){sendPresence(dc)},
  send:function(obj){
   stamp(obj);
   if(!dc||dc.readyState!=="open"){
    /* move made while link still connecting: queue it, flush the
       instant the channel opens (receiver dedupes by seq/n) */
    if(!closed&&now()-startedAt<120000){queued.push(obj);if(queued.length>4)queued.shift();wake();return "queued"}
    return false}
   try{dc.send(JSON.stringify(obj));stats.sent++;return true}catch(e){return false}
  },
  close:function(){closed=true;stopPoll();clearTimeout(retryTimer);closePeer();setState("closed")},
  state:function(){return state},
  rtt:function(){return rtt},
  path:function(){return path},
  stats:stats
 };
}
window.JJHQ_RTC={connect:connect,mid:mid,bellDismiss:bellDismiss,
 toastDismiss:toastDismiss,
 kinds:["bs-move","c4-move","nudge","invite","responded","wave","message","presence"]};
})();
