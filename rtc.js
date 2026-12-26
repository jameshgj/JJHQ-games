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
     the tiny "direct link" line and for tests. */
(function(){
"use strict";
function now(){return Date.now()}
function rid(p){return p+"-"+now().toString(36)+"-"+Math.random().toString(36).slice(2,9)}
function eq(a,b){return !!a&&!!b&&String(a).toLowerCase()===String(b).toLowerCase()}

function connect(opts){
 var EP=opts.ep,board=opts.board,me=opts.me,opp=opts.opp,initiator=!!opts.initiator;
 var onMessage=opts.onMessage||function(){},onState=opts.onState||function(){};
 var pc=null,dc=null,sid=null,state="idle",rtt=null,path=null,closed=false;
 var pollTimer=null,retryTimer=null,pingTimer=null,answeredSid=null,offerAt=0,attempt=0;
 var stats={attempts:0,connectedAt:0,sent:0,received:0,lastRtt:null,path:null,lastError:null,signalsSeen:0,stage:null,ice:null,conn:null};
 function setState(s){if(state===s)return;state=s;try{onState(s,{rtt:rtt,path:path})}catch(e){}}
 function postSignal(kind,sdp){
  /* endpoint drops meta over ~1k chars: chunk the SDP across rows */
  var CH=620,parts=[];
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
   "&limit=100&_="+now()).then(function(r){return r.json()})
   .then(function(d){return (d&&d.scores)||[]}).catch(function(){return[]});
 }
 function metaOf(row){var m=row&&row.meta;if(typeof m==="string"){try{m=JSON.parse(m)}catch(e){m=null}}return m||{}}
 function waitIce(pc){
  return new Promise(function(res){
   if(pc.iceGatheringState==="complete"){res();return}
   var done=false;function fin(){if(!done){done=true;res()}}
   pc.addEventListener("icegatheringstatechange",function(){
    if(pc.iceGatheringState==="complete")fin()});
   setTimeout(fin,2500);
  });
 }
 function wireChannel(ch){
  dc=ch;
  ch.onopen=function(){
   stats.connectedAt=now();setState("connected");
   stopPoll();startPing();measurePath();
   try{ch.send(JSON.stringify({kind:"hello",from:me,at:now()}))}catch(e){}
  };
  ch.onclose=function(){if(!closed&&dc===ch){setState("closed");scheduleRetry(4000)}};
  ch.onerror=function(){};
  ch.onmessage=function(ev){
   var m;try{m=JSON.parse(ev.data)}catch(e){return}
   if(!m||typeof m!=="object")return;
   if(m.kind==="ping"){try{ch.send(JSON.stringify({kind:"pong",at:m.at}))}catch(e){}return}
   if(m.kind==="pong"){rtt=Math.max(1,now()-m.at);stats.lastRtt=rtt;
    try{onState(state,{rtt:rtt,path:path})}catch(e){}return}
   if(m.kind==="hello")return;
   stats.received++;onMessage(m);
  };
 }
 function startPing(){
  clearInterval(pingTimer);
  var ping=function(){if(dc&&dc.readyState==="open"){
   try{dc.send(JSON.stringify({kind:"ping",at:now()}))}catch(e){}}};
  ping();pingTimer=setInterval(ping,5000);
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
  pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});
  var mine=pc;
  pc.oniceconnectionstatechange=function(){if(pc===mine)stats.ice=mine.iceConnectionState};
  pc.onconnectionstatechange=function(){
   if(pc===mine)stats.conn=mine.connectionState;
   if(!pc||pc!==mine)return;
   if(pc.connectionState==="failed"||pc.connectionState==="disconnected"){
    if(state==="connected")setState("closed");
    scheduleRetry(6000);
   }
  };
  if(!initiator)pc.ondatachannel=function(ev){wireChannel(ev.channel)};
  return pc;
 }
 function closePeer(){
  clearInterval(pingTimer);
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
     return postSignal("offer",peer.localDescription.sdp);
    }).then(function(){pollSignals()})
    .catch(function(e){stats.lastError="offer:"+(e&&e.message||e);scheduleRetry(8000)});
  }else{
   pollSignals();
  }
  /* give this attempt 30s, then quietly try again with a fresh sid */
  clearTimeout(retryTimer);
  var wait=Math.min(30000*Math.pow(2,attempt-1),180000);
  retryTimer=setTimeout(function(){
   if(!closed&&state!=="connected"){setState("idle");start()}
  },wait);
 }
 function pollSignals(){
  stopPoll();
  var tick=function(){
   if(closed||state==="connected")return;
   if(document.hidden){pollTimer=setTimeout(tick,3000);return}
   fetchSignals().then(function(rows){
    if(closed||state==="connected")return;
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
       .then(function(){stats.stage="ice-done";if(!closed&&pc===peer)return postSignal("answer",peer.localDescription.sdp)})
       .catch(function(e){stats.lastError="answer:"+(e&&e.message||e)});
     }
    }
    pollTimer=setTimeout(tick,1600);
   });
  };
  tick();
 }
 function stopPoll(){clearTimeout(pollTimer);pollTimer=null}
 start();
 return {
  send:function(obj){
   if(!dc||dc.readyState!=="open")return false;
   try{dc.send(JSON.stringify(obj));stats.sent++;return true}catch(e){return false}
  },
  close:function(){closed=true;stopPoll();clearTimeout(retryTimer);closePeer();setState("closed")},
  state:function(){return state},
  rtt:function(){return rtt},
  path:function(){return path},
  stats:stats
 };
}
window.JJHQ_RTC={connect:connect};
})();
