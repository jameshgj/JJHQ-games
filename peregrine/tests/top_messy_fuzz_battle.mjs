// Random play against ../game/TOPDOWN.md: a careless thumb that taps, drags, holds, presses what is showing, loses touches, hides the page and turns the phone, with the enemies on and off.
// usage: node peregrine/tests/top_messy_fuzz.mjs
//   PAGE=<index.html>  CHROME=<chrome>  SIZES=393x852,375x667  SESSIONS=<per size and per condition, default 6>  ACTIONS=400  SEED=<first seed, default 101>
//   AT=<seconds> starts every flight there (#at=), to play the handover to the skull
//   ONLY=on or ONLY=off (the enemies)  ONE=<seed> replays one session (with ONLY and SIZES)  IMPOSSIBLE=1 swaps every limit for an impossible one: every line must FAIL
// Every frame the page's own loop draws is judged in the page; every action is followed by a read.  A failure prints the seed and the last ten actions.
import {launch,open,wait} from './top_messy_lib.mjs';
const IMP=process.env.IMPOSSIBLE==='1',SIZES=(process.env.SIZES||'393x852,375x667').split(',').map(s=>s.split('x').map(Number));
const SESSIONS=+(process.env.SESSIONS||6),ACTIONS=+(process.env.ACTIONS||400),SEED=+(process.env.SEED||101),ONE=process.env.ONE&&+process.env.ONE;
const lim=(real,imp)=>IMP?imp:real,le=(v,m)=>v<=lim(m,-1e18);
const n={PASS:0,FAIL:0,SKIP:0};
const say=(id,size,what,ok,x)=>{const v=[ok].flat().every(Boolean)?'PASS':'FAIL';n[v]++;console.log(`${v} ${id} ${size} ${what} ${JSON.stringify(x)}`);};
let b=await launch();

// in the page: judge every frame.  A frame is "still" when no pointer event, resize or jump of the level came since the frame before.
function judge(){
  const G=__game,J=window.__j={frames:0,nan:0,box:0,off:0,rock:0,jump:0,pbox:0,most:{craft:0,bolts:0,own:0,marks:0,caps:0,waiting:0},first:{},worst:{side:99,jump:0}};
  let dirty=true,prev=null;for(const t of ['pointerdown','pointermove','pointerup','pointercancel','resize','visibilitychange'])addEventListener(t,()=>{dirty=2;},true);
  window.__jdirty=()=>{dirty=2;};
  const note=(k,x)=>{J[k]++;if(!J.first[k])J.first[k]=x;};
  // what kind each frame outside the box was: over a side, below or above it; whether a new size had come since the ship last flew; the longest run
  const K=J.kinds={side:0,below:0,above:0,afterNewSize:0,longestRun:0,worstSideNoNewSize:99};let sized=false,flew=0,run=0,W0=innerWidth;addEventListener('resize',()=>{sized=true;flew=0;});
  const step=()=>{__tm_raf(step);const M=J.most;M.craft=Math.max(M.craft,G.tf?G.tf.length:0);M.bolts=Math.max(M.bolts,G.tb?G.tb.length:0);M.own=Math.max(M.own,G.sh.length);M.marks=Math.max(M.marks,G.tm?G.tm.length:0);M.caps=Math.max(M.caps,G.pk.length);M.waiting=Math.max(M.waiting,G.tw?G.tw.length:0);
    const h=G.hero;if(G.mode!=='play'||!G.top){if(G.mode==='play')J.skullFrames=(J.skullFrames||0)+1;prev=null;return;}          // !G.top: the skull fight, not this version's boxJ.frames++;
    if(![h.x,h.y,h.z,G.tp.u,G.tp.v,G.scroll,G.t].every(Number.isFinite)){note('nan',{x:String(h.x),y:String(h.y),z:String(h.z),u:String(G.tp.u),v:String(G.tp.v)});prev=null;return;}
    if(!h.alive){prev=null;return;}
    const s=__tm_ship(),r=__tm_rect(),x=s.x-r.l,y=s.y-r.t,W=r.w,H=r.h,side=Math.min(s.l-r.l,r.l+W-s.r)/W*100;
    if(![s.x,s.y,s.l,s.r].every(Number.isFinite)){note('nan',{ship:s});prev=null;return;}
    const still=!dirty&&prev&&prev.w===W&&prev.h===H;if(dirty)dirty--;
    // a frame right after a change of size is left alone for one frame
    if(!prev||(prev.w===W&&prev.h===H)){
      J.worst.side=Math.min(J.worst.side,side);
      if(G.paused){if(y<lim.y0*H-1||y>H-112*W/390+1||side<3.8)note('pbox',{x:+x.toFixed(1),y:+y.toFixed(1),W,H,sidePct:+side.toFixed(2)});}
      else{ const low=y>H-112*W/390+1,high=y<lim.y0*H-1,sd=side<3.8;if(sized&&++flew>12)sized=false;
        if(low||high||sd){note('box',{x:+x.toFixed(1),y:+y.toFixed(1),W,H,sidePct:+side.toFixed(2),m:Math.round(__terrain.TS()),t:+G.t.toFixed(1)});if(sd)K.side++;if(low)K.below++;if(high)K.above++;if(sized)K.afterNewSize++;else if(sd)K.worstSideNoNewSize=Math.min(K.worstSideNoNewSize,+side.toFixed(2));K.longestRun=Math.max(K.longestRun,++run);}else run=0; }
      if(!G.paused&&(s.t<r.t-.5||s.b>r.t+H+.5||side<0))note('off',{x,y,W,H});
      if(__tm_over())note('rock',{x:+x.toFixed(1),y:+y.toFixed(1),m:Math.round(__terrain.TS()),points:__tm_over()});
    }
    if(still){const d=Math.hypot(s.x-prev.x,s.y-prev.y);J.worst.jump=Math.max(J.worst.jump,d);if(d>12)note('jump',{px:+d.toFixed(1),m:Math.round(__terrain.TS()),t:+G.t.toFixed(1)});}
    prev={x:s.x,y:s.y,w:W,h:H};};
  const lim={y0:.38};__tm_raf(step);
}

async function session(g,[W,H],war,seed){
  let s=seed*48271%2147483647;const rnd=()=>(s=(s*48271)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
  const size=W+'x'+H,log=[],trouble=[],count={};let stuck=0,recovered=0,checks=0,w=W,h=H;const errs0=g.errs.length;
  await g.view(W,H);await g.load(process.env.AT?'#q=low&mp=.01&at='+process.env.AT:undefined,false);await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"',{timeout:120000,polling:50});
  if(!war)await g.p.evaluate(()=>__peace(true));await g.p.evaluate(judge);
  const where=()=>[Math.round(rnd()*w*1.2-w*.1),Math.round(rnd()*h*1.2-h*.1)],inglass=()=>[Math.round(8+rnd()*(w-16)),Math.round(h*(.2+rnd()*.78))];
  // a touch is lost only if there is one: Chrome refuses a cancel with no finger down
  const drop=async()=>{if(g.hand.F.size)await g.hand.cancel(1).catch(()=>g.hand.F.clear());},gone=e=>{if(!/TouchStart first/.test(e.message))throw e;g.hand.F.clear();};let dropped=0;
  const buttons=()=>g.p.evaluate(()=>['#start','#resume','#restart','#again','#pause','#sound'].filter(q=>__tm_shown(q)));
  const press=async sel=>{const q=await g.centre(sel);if(!q)return false;await g.hand.tap(q[0],q[1],80).catch(gone);return true;};
  const state=()=>g.p.evaluate(()=>({mode:__game.mode,paused:!!__game.paused,alive:__game.hero.alive,t:__game.t,j:window.__j&&{nan:__j.nan,box:__j.box,off:__j.off,rock:__j.rock,jump:__j.jump,pbox:__j.pbox}}));
  // back to play by the buttons alone
  const back=async()=>{ checks++;await drop();for(let i=0;i<40;i++){const st=await state();if(st.mode==='play'&&!st.paused&&st.alive){recovered++;return true;}
      const q=await buttons();if(q.includes('#resume'))await press('#resume');else if(q.includes('#again'))await press('#again');else if(q.includes('#start'))await press('#start');await wait(350);}stuck++;return false; };
  const acts=[
    [22,async()=>{const id=1+Math.floor(rnd()*2),p=rnd()<.75?inglass():where();if(g.hand.F.has(id))await g.hand.up(id,1);await g.hand.down(id,p[0],p[1],1);return 'down '+id+' '+p;}],
    [28,async()=>{const id=pick([...g.hand.F.keys()]);if(id===undefined)return 'move (no finger)';const p=where();await g.hand.move(id,p[0],p[1],1);return 'jump '+id+' '+p;}],
    [10,async()=>{const id=pick([...g.hand.F.keys()]);if(id===undefined)return 'drag (no finger)';const p=where();await g.hand.drag(id,p[0],p[1],90,1);return 'drag '+id+' '+p;}],
    [14,async()=>{const id=pick([...g.hand.F.keys()]);if(id===undefined)return 'lift (no finger)';await g.hand.up(id,1);return 'up '+id;}],
    [4,async()=>{if(!g.hand.F.size)return 'lost touch (no finger)';await g.hand.cancel(1);return 'lost touch';}],
    [8,async()=>{const p=inglass();await g.hand.tap(p[0],p[1],70+Math.floor(rnd()*5));return 'tap '+p;}],
    [10,async()=>{const ms=Math.round(rnd()*rnd()*700);await wait(ms);return 'hold '+ms+' ms';}],
    [6,async()=>{const q=await buttons();if(!q.length)return 'no button';const sel=pick(q);await press(sel);return 'press '+sel;}],
    // while paused, a panel or the card is up: press on, so that most of a session is play
    [10,async()=>{const st=await state();if(st.mode==='play'&&!st.paused&&st.alive)return 'playing on';const q=await buttons(),sel=q.includes('#resume')?'#resume':q.includes('#again')?'#again':q.includes('#start')?'#start':null;if(!sel)return 'waiting for a button';await press(sel);return 'go on with '+sel;}],
    [3,async()=>{const sec=+(1+rnd()*5).toFixed(1);const st=await state();if(st.mode!=='play'||st.paused)return 'no skip';await g.p.evaluate(sec=>{const G=__game,was=G.paused;G.paused=true;__simSkip(sec);G.paused=was;__jdirty();},sec);return 'level runs on '+sec+' s';}],
    [.6,async()=>{await drop();await g.hide();await wait(300);await g.show();await g.frames(2);return 'hidden and shown';}],
    [1,async()=>{const t=pick([[W,H],[H,W],[375,667],[430,932],[W,H]]);await drop();await g.view(...t);[w,h]=t;await wait(150);await g.frames(2);return 'size '+t;}],
  ];
  const total=acts.reduce((a,x)=>a+x[0],0);let done=0;
  for(let i=0;i<ACTIONS;i++){ let r=rnd()*total,k=0;while((r-=acts[k][0])>0)k++;
    try{ try{log.push(i+': '+await acts[k][1]());}catch(e){gone(e);dropped++;log.push(i+': (Chrome had already dropped that touch)');}
      const st=await state();done++;
      for(const [key,v] of Object.entries(st.j||{}))if(v>(count[key]||0)){if(!(count[key]))trouble.push({kind:key,at:i,last:log.slice(-10),first:await g.p.evaluate(k=>__j.first[k],key)});count[key]=v;}
      if(g.errs.length>errs0&&!count.err){count.err=1;trouble.push({kind:'error',at:i,last:log.slice(-10),first:g.errs[errs0]});}
      // a panel or the card with nothing to press
      if(st.mode!=='play'||st.paused){const q=await buttons();if(!q.length){await wait(4000);const q2=await buttons(),s2=await state();if(!q2.length&&(s2.mode!=='play'||s2.paused)){stuck++;trouble.push({kind:'stuck',at:i,last:log.slice(-10),first:s2});}}}
      if(i%80===79||i===ACTIONS-1){if(!await back())trouble.push({kind:'stuck',at:i,last:log.slice(-10),first:await state()});}
    }catch(e){trouble.push({kind:'run',at:i,last:log.slice(-10),first:e.message.split('\n')[0]});break;} }
  const J=await g.p.evaluate(()=>window.__j).catch(()=>null)||{frames:0,most:{},worst:{},nan:-1,box:-1,off:-1,rock:-1,jump:-1};
  const tag=`enemies ${war?'on':'off'}, seed ${seed}`,t=k=>trouble.find(q=>q.kind===k),show=k=>{const q=t(k);return q?{seed,action:q.at,first:q.first,lastTen:q.last}:undefined;};
  say('TF7',size,`${tag}: ${done} of ${ACTIONS} actions, no page error`,[le(g.errs.length-errs0,0),done===ACTIONS],{actions:done,errors:g.errs.slice(errs0,errs0+3),trouble:show('error')||show('run')});
  say('TF1',size,`${tag}: no NaN in the ship's place; with a still finger it never moves more than 12 px in a frame`,[le(J.nan,0),le(J.jump,0),J.frames>200],{frames:J.frames,skullFightFrames:J.skullFrames||0,nanFrames:J.nan,jumpFrames:J.jump,worstStillPx:+(J.worst.jump||0).toFixed(1),nan:show('nan'),jump:show('jump')});
  say('TF3',size,`${tag}: the ship stays in its box and on the picture`,[le(J.box,0),le(J.off,0)],{outOfBox:J.box,kinds:J.kinds,offPicture:J.off,leastSidePct:J.worst.side&&+J.worst.side.toFixed(2),box:show('box'),off:show('off')});
  say('TF3',size,`${tag}: also behind the pause panel (a new size pauses the game) the ship is in its box`,[le(J.pbox,0)],{pausedFramesOutside:J.pbox,first:show('pbox')});
  say('TF5',size,`${tag}: never overlapping rock`,[le(J.rock,0)],{framesInRock:J.rock,rock:show('rock')});
  const m=J.most;say('TB7',size,`${tag}: counts stay bounded (craft 25, enemy bolts 10, own bolts 120, marks 8, capsules 12, waiting 10)${war?'':'; no craft or enemy bolt at all'}`,[le(m.craft,war?25:0),le(m.bolts,war?10:0),le(m.own,120),le(m.marks,war?8:0),le(m.caps,war?12:0),le(m.waiting,war?10:0)],m);
  say('TF7',size,`${tag}: the game can always be brought back to play by the buttons on the screen`,[le(stuck,0),recovered===checks&&checks>0],{checks,recovered,stuck:show('stuck')});
  await drop();if(dropped)console.log('# '+tag+' '+size+': Chrome had dropped a touch '+dropped+' times (a new size or another tab); the finger was forgotten and play went on');
}
for(const war of [true,false]){ if(process.env.ONLY&&process.env.ONLY!==(war?'on':'off'))continue;
  for(let si=0;si<SIZES.length;si++){const size=SIZES[si];for(let k=0;k<(ONE?1:SESSIONS);k++){const seed=ONE||SEED+(war?0:1000)+si*100+k,t0=Date.now();
    if(!b.connected)b=await launch();const g=await open(b,{size});
    try{await session(g,size,war,seed);}catch(e){say('TF7',size.join('x'),`enemies ${war?'on':'off'}, seed ${seed}: the session could not be run`,false,{error:e.message.split('\n')[0]});}
    await g.ctx.close().catch(()=>{});console.log(`# session ${seed} ${size.join('x')}: ${((Date.now()-t0)/1000).toFixed(0)} s`);}}}
console.log(`# ${n.PASS} passed, ${n.FAIL} failed, ${n.SKIP} skipped`);
await b.close();process.exit(n.FAIL?1:0);
