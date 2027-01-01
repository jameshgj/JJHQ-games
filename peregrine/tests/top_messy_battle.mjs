// The careless thumb in the battles (../game/TOPDOWN.md, TB1 to TB13), played: a section per rule, then the messy cases in the middle of a battle.
// Two ways of flying, and every line says which: "stepped" is the page's own __simSkip with the casual thumb of top_thumbs.js (the hull kept up so that the run reaches the end);
// "live" is the page's own loop with real touches (puppeteer / CDP) or, in the slow-frame sections, the casual thumb called once a frame.
// usage: node peregrine/tests/top_messy_battle.mjs
//   PAGE=<index.html>  CHROME=<chrome>  ONLY=TB,M (a section runs if its name starts with one)  SIZES=393x852,375x667  SEED=<n> the thumb's seed (default 2)
//   IMPOSSIBLE=1 swaps every limit for an impossible one: every line must FAIL      VERBOSE=1 prints the whole record of the watched level
import {launch,open,wait,here,SMALL} from './top_messy_lib.mjs';import fs from 'fs';import path from 'path';
const IMP=process.env.IMPOSSIBLE==='1',SEED=+(process.env.SEED||2),ONLY=process.env.ONLY&&process.env.ONLY.split(',');
const SIZES=(process.env.SIZES||'393x852,375x667').split(',').map(s=>s.split('x').map(Number));
const lim=(real,imp)=>IMP?imp:real;
const le=(v,m)=>v!=null&&v<=lim(m,-1e18),ge=(v,m)=>v!=null&&v>=lim(m,1e18),is=(v,e)=>JSON.stringify(v)===JSON.stringify(lim(e,'-impossible-'));
const n={PASS:0,FAIL:0,SKIP:0};let size='-';
const say=(id,what,ok,x)=>{const v=ok===null?'SKIP':[ok].flat().every(Boolean)?'PASS':'FAIL';n[v]++;console.log(`${v} ${id} ${size} ${what} ${JSON.stringify(x===undefined?null:x)}`);};
const f=v=>+(+v).toFixed(2),f1=v=>+(+v).toFixed(1);
const THUMBS=fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8');
let b=await launch(),g=null;const errs=[];
const page=async(w,h)=>{if(g&&(g.p.isClosed()||g.size[0]!==w||g.size[1]!==h)){await g.ctx.close().catch(()=>{});g=null;}if(!g){g=await open(b,{size:[w,h]});errs.push(g.errs);}return g;};
const load=async()=>{await g.load(SMALL,false);await g.p.addScriptTag({content:THUMBS});};
const fresh=async()=>{if(g){await g.ctx.close().catch(()=>{});g=null;}};
const ev=(fn,...a)=>g.p.evaluate(fn,...a);
// a flight begun by a real tap on START, the battle on
const start=async(fps=0)=>{await load();await ev(f=>__tm_fps=f,fps);await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"',{timeout:120000,polling:50});};
// stepped to `t` seconds of the level with the hull kept up, then held (paused flag without the panel); thumb null: the ship stays
const skipTo=(t,thumb,seed=SEED)=>ev((t,thumb,seed)=>{const G=__game,step=thumb?__thumb(thumb,seed):null;G.paused=true;while(G.t<t&&G.mode==='play'){step&&step(1/60);G.hull=G.hullMax;__simSkip(1/60-1e-9);}return {t:G.t,craft:G.tf.length,bolts:G.tb.length,marks:G.tm.length};},t,thumb,seed);
const go=()=>ev(()=>{__game.paused=false;__game.auto=false;});

// ------------------------------------------------------------------ the watch: the whole level, stepped, every craft, bolt and mark followed
const watch=(seed,opt)=>ev((seed,opt)=>{
  __flyTop(0,'still',seed);const step=__thumb('casual',seed),G=__game,h=G.hero,W=innerWidth,H=innerHeight,dt=1/60,D=Math.PI/180;
  const craft=new Map(),bolts=new Map(),marks=new Map(),flights=new Map(),hits=[],caps=[],crafts=[],allBolts=[],volleys=[],rocks=[];
  let nh=0,maxIn=0,prevRocks=0,yaw0=null,restYaw=[],repair=null,atCall=null,endT=null;
  const laneX=(x,y)=>x;
  const eye=[0,-121,138];
  for(let i=0;i<90*60&&G.mode==='play';i++){ step(dt);G.hull=G.hullMax;if(opt.noGuns)for(const e of G.tf){if(!e.tough){e.tough=1;}e.hp=1e6;}__simSkip(dt-1e-9);const t=G.t,TS=__terrain.TS();
    // the watch is the canyon's: it ends at the cut (the skull fight is top_skull_test.mjs's).  What was still up when the call's banner came is kept
    if(G.sk&&G.sk.ph==='in'&&!atCall)atCall={craft:G.tf.length,bolts:G.tb.length,marks:G.tm.length,waiting:G.tw.length,capsules:G.pk.length};
    if(G.sk&&(G.sk.ph==='tip'||G.sk.on)){for(let j=0;j<600&&!G.sk.on&&G.mode==='play';j++){G.hull=G.hullMax;__simSkip(1/60-1e-9);}break;}
    const broke=__terrain.STACKS.filter(k=>k[11]&&k[5]).length;if(broke>prevRocks){rocks.push(f(t));prevRocks=broke;}
    if(t>=34&&t<=36)restYaw.push(G.tc.yaw);
    for(const fl of G.fls)if(!flights.has(fl))flights.set(fl,{id:fl.id,t:f(t),move:fl.name,cap:fl.cap,crafts:[]});
    for(const m of G.tm)if(!marks.has(m)){ let drawn=null;if(opt.draw){const q=__cam(m.u!==undefined?0:0,m.y,0);const L=__tm_hud(),top=m.edge==='top',Yw=top?H*(m.ram?.11:.185):H*.875;drawn=L.filter(o=>o.op!=='text'&&o.box[2]-o.box[0]<90&&Math.abs((o.box[1]+o.box[3])/2-Yw)<30).map(o=>[Math.round((o.box[0]+o.box[2])/2),Math.round((o.box[1]+o.box[3])/2)]);}
      marks.set(m,{edge:m.edge,t,drawn,drawnN:drawn?drawn.length:null,u:m.u,q:m.q,y:m.y,dur:m.dur,shipU:__topSee().ship.u}); }
    for(const m of G.tm){const q=marks.get(m);const mx=m.u!==undefined?null:null;}
    const see=__topSee();
    for(const e of G.tf){ let q=craft.get(e);
      if(e.away){ if(q&&q.on){q.leaves.push({X:q.X,Y:q.Y,t:f(t),why:'next pass'});q.on=false;q.run=0;q.hist=[];q.was=null;q.seen=0;} continue; }
      if(!q){q={role:e.role,move:e.move,fl:e.fl.id,born:t,q0:e.x-0,onT:0,run:0,longest:0,seen:0,apps:[],leaves:[],hist:[],was:null,on:false,nose:0,noseAt:null,back:null,hang:0,hangMax:0,turn:0,turnAt:null,bankOk:0,bankN:0,under:false,maxPitch:0,maxRoll:0,speeds:[],brk:null,loop:null,qmin:1e9,qmax:-1e9,sc:e.sc,hp:e.hp,flashed:false};craft.set(e,q);crafts.push(q);const F=flights.get(e.fl);if(F)F.crafts.push(q);q.spawn={y:Math.round(e.s-TS),x:e.x};}
      q.move0=q.move0||e.move;q.alive=true;
      const y=e.s-TS,[X,Y]=__cam(e.x,y,e.h),on=X>0&&X<W&&Y>0&&Y<H&&e.h<118;
      if(q.was){ const vx=(e.x-q.was[0])/dt,vs=(e.s-q.was[1])/dt,vh=(e.h-q.was[2])/dt,sp=Math.hypot(vx,vs);
        if(on&&q.on){ const c=__terrain.canyonAt(e.s);const qq=(e.x-c.c)/c.w;q.qmin=Math.min(q.qmin,qq);q.qmax=Math.max(q.qmax,qq);
          q.speeds.push(sp);
          if(sp>3){ const d=Math.abs(((Math.atan2(vx,vs)/D-e.yaw+540)%360)-180);const flip=(e.phase===1||e.phase===2);const dd=flip?0:d;if(dd>q.nose){q.nose=dd;q.noseAt={t:f(t),move:e.move,v:[f1(vx),f1(vs)],yaw:f1(e.yaw)};} }
          else if(e.phase!==1&&e.phase!==2&&Math.abs(Math.abs(e.yaw)-180)>30&&!q.back){q.back={t:f(t),why:'still and not facing the ship',yaw:f1(e.yaw),move:e.move};}
          // hangs in the picture: hardly moves on the glass while it moves fast over the ground
          const scr=Math.hypot(X-q.X,Y-q.Y)/dt;if(scr<15&&sp>90){q.hang+=dt;q.hangMax=Math.max(q.hangMax,q.hang);}else q.hang=0;
          let L=Math.hypot(vx,vs,vh),dir=[vx/L,vs/L,vh/L];if(e.role==='heavy'&&(e.phase===1||e.phase===2)){const a=e.yaw*D,b=e.pitch*D;dir=[Math.sin(a)*Math.cos(b),Math.cos(a)*Math.cos(b),Math.sin(b)];L=9;}if(L>3){ q.hist.push([t,dir]);while(q.hist.length&&q.hist[0][0]<t-.4+1e-6)q.hist.shift();const a=Math.acos(Math.max(-1,Math.min(1,dir[0]*q.hist[0][1][0]+dir[1]*q.hist[0][1][1]+dir[2]*q.hist[0][1][2])))/D;if(a>q.turn){q.turn=a;q.turnAt={t:f(t),move:e.move,brk:!!e.brk,phase:e.phase};} }
          if(e.phase===undefined&&q.py!==undefined){const turn=((e.yaw-q.py+540)%360-180)/dt;if(Math.abs(turn)>40&&sp>20){q.bankN++;if(Math.sign(e.roll)===Math.sign(turn)&&Math.abs(e.roll)>5)q.bankOk++;}}
          // which way its belly faces: the camera sits 121 m behind and 138 m up
          const ps=e.yaw*D,th=e.pitch*D,ro=e.roll*D,up0=[-Math.sin(ps)*Math.sin(th),-Math.cos(ps)*Math.sin(th),Math.cos(th)],rt=[Math.cos(ps),-Math.sin(ps),0],up=up0.map((v,k)=>v*Math.cos(ro)+rt[k]*Math.sin(ro)),to=[see.mid*0-(e.x-__aimCam().x),eye[1]-y,eye[2]-e.h];
          if(up[0]*to[0]+up[1]*to[1]+up[2]*to[2]<0)q.under=true;
          q.maxPitch=Math.max(q.maxPitch,Math.abs(e.pitch));q.maxRoll=Math.max(q.maxRoll,Math.abs(e.roll)); }
      }
      if(e.brk&&!q.brk)q.brk={y:Math.round(y-h.y),side:e.side,t:f(t),q:e.x-__terrain.canyonAt(e.s).c,move:e.move};
      if(e.brk&&q.brk)q.brk.dq=e.x-__terrain.canyonAt(e.s).c-q.brk.q;
      if(e.phase===1){ if(!q.loop)q.loop={startAhead:Math.round(y-h.y),far:y-h.y,t:f(t),startY:Math.round(Y)};q.loop.far=Math.max(q.loop.far,y-h.y);q.loop.endT=f(t);q.loop.endAhead=Math.round(y-h.y); }
      if(on){ q.seen+=dt;q.onT+=dt;q.run+=dt;q.longest=Math.max(q.longest,q.run);
        if(!q.on){ const edge=Y<H*.22?'top':Y>H*.82?'bottom':X<W*.12||X>W*.88?'side':'middle';q.apps.push({t,edge,X:Math.round(X),Y:Math.round(Y),move:e.move,u:see.ship.u,su:e.x}); } }
      else{ if(q.on)q.leaves.push({X:Math.round(q.X),Y:Math.round(q.Y),t:f(t),why:'flew off'});q.run=0; }
      q.on=on;q.X=X;q.Y=Y;q.was=[e.x,e.s,e.h];q.py=e.yaw; }
    for(const [e,q] of craft)if(!q.done&&!G.tf.includes(e)&&G.mode==='play'){ q.done=true;q.killed=e.hp<=0;if(q.on&&!q.killed)q.leaves.push({X:Math.round(q.X),Y:Math.round(q.Y),t:f(t),why:'removed while in the picture',gone:true});q.on=false; }
    // bolts
    let fresh=[];for(const bb of G.tb){ if(!bolts.has(bb)){ const T=(bb.y-h.y)/-bb.vy,uRow=bb.u+bb.vu*T;let best=null,bd=1e9;for(const e of G.tf){if(e.away)continue;const d=Math.hypot(e.x-bb.x,e.s-TS-bb.y);if(d<bd){bd=d;best=e;}}const q=craft.get(best)||{};
          const r={t,pred:T,y0:bb.y,uRow,aim:uRow-see.ship.u,shooterSeen:q.seen,shooterAhead:best?best.s-TS-h.y:null,shooterDist:bd,role:bb.role,arrived:null,row:h.y,moving:null};bolts.set(bb,r);allBolts.push(r);fresh.push(bb); } }
    let inPic=0;for(const bb of G.tb){ const [X,Y]=__cam(bb.x,bb.y,0);if(X>0&&X<W&&Y>0&&Y<H)inPic++;const r=bolts.get(bb);if(r.arrived===null&&bb.y<=r.row)r.arrived=t-r.t;if(r.moving===null&&bb.y<=h.y)r.moving=t-r.t; }
    for(const [bb,r] of bolts)if(!G.tb.includes(bb)){ bolts.delete(bb); }
    maxIn=Math.max(maxIn,inPic);
    if(fresh.length){ const top=__top(),k=see.ppm.x;
      // a standing rock beside the ship cuts the box for the quarter second it takes to pass, long before a bolt arrives: there the picture's own sides and the canyon floor are taken
      const byRock=__terrain.STACKS.some(q=>q[11]&&!q[5]&&Math.abs(q[0]-TS-h.y)<60),lo=(byRock?Math.max(see.mid-see.room,see.ship.u+(54*W/390-see.px)/k):see.ship.u+(top.box.x0-see.px)/k)-6.6,hi=(byRock?Math.min(see.mid+see.room,see.ship.u+(W-54*W/390-see.px)/k):see.ship.u+(top.box.x1-see.px)/k)+6.6,at=G.tb.filter(c=>c.y>h.y-6).map(c=>c.u+c.vu*(c.y-h.y)/-c.vy).sort((a,c)=>a-c);
      let best=0,from=lo;for(const a of at){best=Math.max(best,Math.min(a,hi)-from);from=Math.max(from,a);}best=Math.max(best,hi-from);volleys.push({byRock,t:f(t),fresh:fresh.length,inAir:at.length,boxM:f1(hi-lo),lane:f1(best),at:at.map(f1)}); }
    if(G.nHits>nh){ nh=G.nHits;const head=G.dmg&&G.dmg.head;let shown=null,glow=G.shFl;if(opt.draw){const L=__tm_hud().filter(o=>o.op==='text').map(o=>o.text);shown=!!head&&L.includes(head);}hits.push({t:f(t),head,why:G.dmg&&G.dmg.why,shield:G.shield,shown,glow:f(glow)}); }
    for(const p of G.pk){if(!p.seen_){p.seen_=1;caps.push(p.rec={t:f(t),k:p.k,y:Math.round(p.y),last:f(t)});}p.rec.last=f(t);}
    if(G.endT&&!endT)endT=f(t);
  }
  function f(v){return +(+v).toFixed(2);}function f1(v){return +(+v).toFixed(1);}
  const q=__tally(),skull={reached:q.skull.reached,at:f(q.skull.at),atCall,alive:h.alive};
  return {end:{mode:G.mode,t:f(skull.reached?skull.at:G.t),downed:G.stat.downed,hits:G.nHits,best:G.stat.best,whole:G.stat.whole,capsTaken:G.stat.caps,alive:h.alive},skull,endT,rocks,maxIn,
    restTurn:restYaw.length?f1(Math.max(...restYaw)-Math.min(...restYaw)):0,
    marks:[...marks.values()].map(m=>({edge:m.edge,t:f(m.t),dur:m.dur,u:m.u===undefined?null:f1(m.u),q:m.q===undefined?null:f1(m.q),shipU:f1(m.shipU),drawnN:m.drawnN,drawn:m.drawn&&m.drawn.slice(0,3)})),
    flights:[...flights.values()].map(F=>({id:F.id,t:F.t,move:F.move,cap:F.cap,n:F.crafts.length,killed:F.crafts.filter(c=>c.killed).length,roles:F.crafts.map(c=>c.role)})),
    crafts:crafts.map(q=>({role:q.role,move:q.move,move0:q.move0,fl:q.fl,sc:q.sc,born:f(q.born),spawnY:q.spawn.y,onT:f(q.onT),longest:f(q.longest),apps:q.apps.map(a=>({t:f(a.t),edge:a.edge,X:a.X,Y:a.Y,move:a.move})),leaves:q.leaves,nose:f1(q.nose),noseAt:q.noseAt,back:q.back,hang:f(q.hangMax),turn:f1(q.turn),turnAt:q.turnAt,bankOk:q.bankOk,bankN:q.bankN,under:q.under,maxPitch:f1(q.maxPitch),maxRoll:f1(q.maxRoll),speed:q.speeds.length?f1(q.speeds.sort((a,c)=>a-c)[q.speeds.length>>1]):null,qmin:q.qmin<1e8?f(q.qmin):null,qmax:q.qmax>-1e8?f(q.qmax):null,brk:q.brk,loop:q.loop&&Object.assign(q.loop,{far:Math.round(q.loop.far)}),killed:!!q.killed})),
    bolts:allBolts.map(r=>({t:f(r.t),pred:f(r.pred),arrived:r.arrived===null?null:f(r.arrived),moving:r.moving===null?null:f(r.moving),aim:f1(r.aim),seen:r.shooterSeen===undefined?null:f(r.shooterSeen),ahead:r.shooterAhead===null?null:Math.round(r.shooterAhead),dist:f1(r.shooterDist),role:r.role})),
    volleys,hitLog:hits,caps,
    W,H};
},seed,opt);

const worst=(a,key,cmp=Math.max)=>a.length?cmp(...a.map(key)):null;
const watched={};
// two watched levels: as played, and with craft the guns cannot down (every craft lives out its moves: flips, weaves, all the heavy's passes, the most bolts)
const getWatch=async(off)=>{ const key=size+(off?' off':'');if(watched[key])return watched[key];await load();const r=await watch(SEED,{draw:true,noGuns:!!off});watched[key]=r;
  console.log(`# ${size}: watched level, casual thumb seed ${SEED}, craft ${off?'UNHARMABLE (guns cannot down them)':'as played'}, stepped: ${JSON.stringify(r.end)} crafts ${r.crafts.length}, bolts ${r.bolts.length}, volleys ${r.volleys.length}, marks ${r.marks.length}, hits ${r.hitLog.length}`);
  if(process.env.VERBOSE)console.log('# record '+JSON.stringify(r));return r; };
const S={};

S.TB1=async()=>{ const r=await getWatch(true),C=r.crafts.filter(c=>c.onT>0);
  const off=C.filter(c=>c.nose>6),back=C.filter(c=>c.back),hang=C.filter(c=>c.hang>1);
  say('TB1','stepped: every craft points the way it moves over the ground (6 degrees allowed; loop and roll judged under TB3)',[ge(C.length,60),le(worst(C,c=>c.nose),6)],{craft:C.length,worstDeg:worst(C,c=>c.nose),over6:off.length,first:off.slice(0,3).map(c=>[c.role,c.move,c.nose,c.noseAt])});
  say('TB1','stepped: nothing stands still facing away, and nothing hangs in the picture (under 15 px/s on the glass while over 90 m/s over the ground, for over a second)',[is(back.length,0),le(worst(C,c=>c.hang),1)],{stillFacingWrong:back.slice(0,3).map(c=>c.back),longestHang:worst(C,c=>c.hang),hangers:hang.slice(0,3).map(c=>[c.role,c.move,c.hang])}); };

S.TB2=async()=>{ const r=await getWatch(true),apps=r.crafts.flatMap(c=>c.apps.map(a=>({...a,role:c.role,fl:c.fl,born:c.born})));
  const middle=apps.filter(a=>a.edge==='middle'),late=apps.filter(a=>a.edge==='bottom'||a.edge==='side');
  const lead=late.map(a=>{const m=r.marks.filter(m=>m.edge===a.edge&&m.t<=a.t).sort((p,q)=>q.t-p.t)[0];return {t:a.t,move:a.move,edge:a.edge,X:a.X,Y:a.Y,lead:m?f(a.t-m.t):null,drawn:m?m.drawnN:null};});
  say('TB2','stepped: nothing appears in the middle of the picture (first seen nearer the top than 22% of the height, the bottom than 82%, or a side than 12%)',[ge(apps.length,60),is(middle.length,0)],{appearances:apps.length,middle:middle.slice(0,6).map(a=>[a.role,a.move,a.X,a.Y,a.t])});
  say('TB2','stepped: every craft from behind or the side has a mark on that edge a second before it is in the picture (0.95 s allowed)',[ge(late.length,2),is(lead.filter(a=>!(a.lead>=.95&&a.lead<3)).length,0)],{fromBehindOrSide:lead.length,worst:lead.filter(a=>!(a.lead>=.95)).slice(0,4),leads:lead.map(a=>a.lead).slice(0,8)});
  const bm=r.marks.filter(m=>m.edge==='bottom'),tm=r.marks.filter(m=>m.edge==='top');
  say('TB2','the marks are really drawn on their edge (shapes found on the HUD in the frame the mark appears)',[ge(bm.length,2),is(r.marks.filter(m=>!m.drawnN).length,0)],{marks:r.marks.map(m=>[m.edge,m.t,m.drawnN])}); };

S.TB3=async()=>{ const r=await getWatch(true),C=r.crafts.filter(c=>c.onT>0),sharp=C.filter(c=>c.turn>90),bank=C.reduce((a,c)=>[a[0]+c.bankOk,a[1]+c.bankN],[0,0]),over=C.filter(c=>c.move0==='overtake'||c.loop);
  say('TB3','stepped: no craft turns back on itself (150 degrees or more) in under 0.4 s',[ge(C.length,60),le(worst(C,c=>c.turn),150)],{worstDegIn04s:worst(C,c=>c.turn),over:sharp.slice(0,4).map(c=>[c.role,c.move,c.turn,c.turnAt])});
  say('TB3','stepped: craft bank into turns (turning over 40 degrees a second: rolled over 5 degrees to the side of the turn in 85% of frames)',[ge(bank[1],100),ge(bank[0]/Math.max(1,bank[1]),.85)],{turningFrames:bank[1],banked:f(bank[0]/Math.max(1,bank[1]))});
  say('TB3','stepped: a craft in a half loop and roll pitches past 45 degrees, rolls to 150 or more and shows its belly to the camera',[ge(over.length,1),ge(worst(over,c=>c.maxPitch,Math.min),45),ge(worst(over,c=>c.maxRoll,Math.min),150),is(over.every(c=>c.under),true)],{flips:over.map(c=>({role:c.role,pitch:c.maxPitch,roll:c.maxRoll,belly:c.under,killed:c.killed}))});
  const sc={};for(const c of C)sc[c.role]=c.sc;
  say('TB3','the four roles are used, drone smallest, leader a little larger than the scout, the heavy nearly twice the scout or more',[is(Object.keys(sc).sort(),['drone','heavy','leader','scout']),le(sc.drone/sc.scout,.95),ge(sc.leader/sc.scout,1.05),le(sc.leader/sc.scout,1.4),ge(sc.heavy/sc.scout,1.75)],{scale:sc}); };

S.TB4=async()=>{ const r=await getWatch(true),C=r.crafts.filter(c=>c.onT>0);
  const L=C.flatMap(c=>c.leaves.map(l=>({...l,role:c.role,move:c.move}))),inside=L.filter(l=>l.X>r.W*.12&&l.X<r.W*.88&&l.Y>r.H*.1&&l.Y<r.H*.9);
  say('TB4','stepped: no craft stays in the picture more than 8 s at a time',[ge(C.length,60),le(worst(C,c=>c.longest),8)],{longest:worst(C,c=>c.longest),total:worst(C,c=>c.onT)});
  say('TB4','stepped: every craft that is not shot down leaves over an edge, none goes in the middle of the picture',[ge(L.length,5),is(inside.length,0)],{left:L.length,goneInside:inside.slice(0,5)}); };

S.TB5=async()=>{ await load();
  // one scout hovering ahead, the ship's own guns held off; single bolts put in at a set distance to the side of its middle (in half spans of the craft)
  const r=await ev(()=>{__flyTop(0,'still');const G=__game,h=G.hero;G.ti=1e9;G.scroll=G.s0+2900;const out=[];
    h.fire=0;for(let i=0;i<20&&!G.sh.length;i++)__simSkip(1/60-1e-9);const T=Object.assign({},G.sh[0]);
    for(const off of [0,.9,1.25,-1.25,1.45,-1.45,2]){ G.sh.length=0;G.tf.length=0;G.tb.length=0;h.fire=1e9;__send({move:'ambush',form:'astern',n:1,q:0,role:'scout'});
      for(let i=0;i<600;i++){h.fire=1e9;__simSkip(1/60-1e-9);const see=__topSee().foes[0];if(see&&see.y<230)break;}
      const e=G.tf[0],see=__topSee().foes[0],s=__terrain.TS(),y=e.s-s,x=e.x+off*see.half,hp=e.hp;
      G.sh.length=0;G.sh.push(Object.assign({},T,{x,x0:x,y:y-30,y0:y-30,ux:0,uy:1,r:0,far:80,dz:e.h,z:T.z,d:1}));let fl=0,died=false;
      for(let i=0;i<20;i++){h.fire=1e9;__simSkip(1/60-1e-9);fl=Math.max(fl,e.flash);if(!G.sh.length)break;}
      out.push({off,half:+see.half.toFixed(1),h:+e.h.toFixed(1),hit:e.hp<hp,flash:+fl.toFixed(3)}); }
    // a kill: the craft explodes, and the pieces left behind go back with the ground
    G.sh.length=0;const e=G.tf[0];e.hp=1;const s=__terrain.TS(),x=e.x,y=e.s-s,n0=(G.hits||[]).length,d0=G.stat.downed;G.sh.push(Object.assign({},T,{x,x0:x,y:y-30,y0:y-30,ux:0,uy:1,r:0,far:80,dz:e.h,d:1}));
    for(let i=0;i<20&&G.tf.includes(e);i++){h.fire=1e9;__simSkip(1/60-1e-9);}
    const pieces=(G.hits||[]).slice(n0).map(q=>Math.round(q.yw-G.scroll));h.fire=1e9;__simSkip(.2);const after=(G.hits||[]).slice(n0).map(q=>Math.round(q.yw-G.scroll));
    return {out,kill:{gone:!G.tf.includes(e),downed:G.stat.downed-d0,pieces,after}}; });
  const o=r.out;
  say('TB5','a bolt inside the outline widened by a third hits (0, 0.9 and 1.25 half spans from the middle), one outside it does not (1.45, 2); a hit flashes the craft',[is(o.filter(q=>Math.abs(q.off)<=1.25).map(q=>q.hit&&q.flash>0),[true,true,true,true]),is(o.filter(q=>Math.abs(q.off)>1.4).map(q=>q.hit),[false,false,false])],{shots:o});
  say('TB5','a kill takes the craft away as downed, with pieces that fall behind with the ground',[is(r.kill.gone,true),is(r.kill.downed,1),ge(r.kill.pieces.length,1),ge(r.kill.after.length?r.kill.pieces[0]-r.kill.after[0]:null,15)],r.kill); };

S.TB6=async()=>{ for(const off of [false,true]){ const gl=off?'craft unharmable, ':'',r=await getWatch(off),B=r.bolts,arr=B.filter(b=>b.arrived!==null),fast=arr.filter(b=>b.arrived<1.5);
  say('TB6',gl+'stepped: muzzle to the row the ship was on when it was fired, timed on every bolt that got there, 1.5 s or more (one frame allowed)',[ge(arr.length,20),ge(worst(arr,b=>b.arrived,Math.min),1.483)],{bolts:B.length,arrived:arr.length,fastest:worst(arr,b=>b.arrived,Math.min),slowest:worst(arr,b=>b.arrived),under:fast.slice(0,4),toTheShipsRowAsItMoved:worst(B.filter(b=>b.moving!==null),b=>b.moving,Math.min),movedUpIntoUnder1_5:B.filter(b=>b.moving!==null&&b.moving<1.5).length});
  say('TB6',gl+'stepped: each bolt is aimed at where the ship was when it was fired (2.5 m at most to the side at the ship\'s row)',[ge(B.length,20),le(worst(B,b=>Math.abs(b.aim)),2.5)],{widestMiss:worst(B,b=>Math.abs(b.aim))}); } };

S.TB7=async()=>{ for(const off of [false,true]){ const gl=off?'craft unharmable, ':'',r=await getWatch(off),V=r.volleys,w=V.slice().sort((a,c)=>a.lane-c.lane)[0];
  say('TB7',gl+'stepped: after every volley of the level a lane 26 m wide is left inside the ship\'s box (box of that moment from __top, ship span added; bolts as points)',[ge(V.length,10),ge(w&&w.lane,26)],{volleys:V.length,narrowest:w,under26:V.filter(v=>v.lane<26).length});
  say('TB7',gl+'stepped: never more than 10 enemy bolts in the picture',[ge(r.maxIn,1),le(r.maxIn,10)],{most:r.maxIn}); } };

S.TB8=async()=>{ for(const off of [false,true]){ const gl=off?'craft unharmable, ':'',r=await getWatch(off),B=r.bolts;const y=B.filter(b=>!(b.seen>=.583)),n_=B.filter(b=>b.ahead<90);
  say('TB8',gl+'stepped: no craft fires in its first 0.6 s in the picture (one frame allowed)',[ge(B.length,20),ge(worst(B,b=>b.seen,Math.min),.583)],{bolts:B.length,youngest:worst(B,b=>b.seen,Math.min),young:y.slice(0,4)});
  say('TB8',gl+'stepped: no craft fires from nearer than 90 m',[ge(B.length,20),ge(worst(B,b=>b.ahead,Math.min),90)],{nearest:worst(B,b=>b.ahead,Math.min),near:n_.slice(0,4),muzzleMatchWorst_m:worst(B,b=>b.dist)}); } };

S.TB9=async()=>{ const r=await getWatch(true),C=r.crafts,F=r.flights,by=m=>F.filter(x=>x.move===m),of=fl=>C.filter(c=>c.fl===fl.id);
  const amb=C.filter(c=>c.move0==='ambush'&&c.speed!==null);
  say('TB9','ambush: flights in a V or line that hover and come down with the ground (over-ground speed of each craft, middle value)',[ge(by('ambush').length,3),le(worst(amb,c=>c.speed),8)],{flights:by('ambush').map(x=>[x.t,x.n]),fastest:worst(amb,c=>c.speed)});
  const ps=C.filter(c=>c.move0==='pass'&&c.speed!==null),br=C.filter(c=>c.move0==='pass'&&c.brk);
  say('TB9','pass: flies at the ship at 30 to 60 m/s over the ground (each craft, middle value)',[ge(ps.length,6),ge(worst(ps,c=>c.speed,Math.min),30),le(worst(ps,c=>c.speed),60.5)],{craft:ps.length,speeds:[worst(ps,c=>c.speed,Math.min),worst(ps,c=>c.speed)],outside:ps.filter(c=>c.speed<30||c.speed>60.5).slice(0,4).map(c=>[c.role,c.speed,c.born])});
  say('TB9','pass: breaks away about 150 m short of the ship\'s row (130 to 170)',[ge(br.length,4),ge(worst(br,c=>c.brk.y,Math.min),130),le(worst(br,c=>c.brk.y),170)],{broke:br.length,at_m:[worst(br,c=>c.brk.y,Math.min),worst(br,c=>c.brk.y)]});
  const groups=by('pass').map(x=>of(x).filter(c=>c.brk&&c.brk.dq!==undefined)).filter(a=>a.length>=2&&Math.abs(a[0].brk.y)<400);
  const onesided=groups.filter(a=>!(a.some(c=>c.brk.dq<0)&&a.some(c=>c.brk.dq>0)));const pincers=by('pass').filter(x=>x.n===2);
  say('TB9','pass: of a flight that breaks, some go left and some right (the two halves of the pincer, one from each wall, left out)',[ge(groups.length,3),is(onesided.filter(a=>!pincers.some(p=>p.id===a[0].fl)).length,0)],{flightsBreaking:groups.length,oneSide:onesided.map(a=>[a[0].born,a.map(c=>Math.round(c.brk.dq))]).slice(0,4)});
  const sn=by('snake'),sc=sn.flatMap(of).filter(c=>c.qmin!==null);
  say('TB9','snake: five in line astern, weaving wall to wall (each craft reaches 40% of the half width or more on both sides)',[ge(sn.length,2),is(sn.every(x=>x.n===5),true),le(worst(sc,c=>c.qmin),-.4),ge(worst(sc,c=>c.qmax,Math.min),.4)],{snakes:sn.map(x=>[x.t,x.n]),leftmostWorst:worst(sc,c=>c.qmin),rightmostWorst:worst(sc,c=>c.qmax,Math.min),weave:sc.slice(0,5).map(c=>[c.qmin,c.qmax,c.killed])});
  const dv=by('diver');const dm=dv.map(x=>{const m=r.marks.filter(m=>m.edge==='top'&&m.u!==null&&m.t<=x.t&&x.t-m.t<1.6)[0];return {t:x.t,n:x.n,markAt:m&&m.u,shipAt:m&&m.shipU};});
  say('TB9','diver: one craft, announced by a mark on its lane, which is where the ship was (2 m)',[ge(dv.length,2),is(dm.every(d=>d.n===1&&d.markAt!==undefined&&Math.abs(d.markAt-d.shipAt)<2),true)],{divers:dm});
  const ov=by('overtake').flatMap(of),om=r.marks.filter(m=>m.edge==='bottom'&&by('overtake').some(x=>x.t-m.t>=0&&x.t-m.t<1.6));
  say('TB9','overtake: comes in from the bottom edge beside the ship (15 to 22 m to the side of where the ship was), announced',[ge(ov.length,2),is(ov.every(c=>c.apps[0]&&c.apps[0].edge==='bottom'),true),ge(om.length,2),is(om.every(m=>Math.abs(m.u-m.shipU)>15&&Math.abs(m.u-m.shipU)<22),true)],{first:ov.map(c=>c.apps[0]),marks:om.map(m=>[m.t,m.u,m.shipU])});
  const lp=ov.filter(c=>c.loop);
  say('TB9','overtake: the half loop is flown about 220 m ahead of the ship (begins between 180 and 260 m)',[ge(lp.length,1),ge(worst(lp,c=>c.loop.startAhead,Math.min),180),le(worst(lp,c=>c.loop.startAhead),260)],{loops:lp.map(c=>c.loop)}); };
// the heavy's two passes, with the guns held off so that it lives to fly them
S.TB9heavy=async()=>{ await load();const r=await ev(()=>{__flyTop(0,'still');const G=__game,h=G.hero;G.ti=1e9;G.scroll=G.s0+2900;h.fire=1e9;__send({move:'heavy',cap:'P'});const marks=[],seen=new Set(),apps=[];let on=false,e0=null,scouts=0,flip=false,fired=0,back=0;const set=new Set(),W=innerWidth,H=innerHeight,t0=G.t;
    for(let i=0;i<40*60;i++){h.fire=1e9;G.hull=G.hullMax;__simSkip(1/60-1e-9);for(const m of G.tm)if(!seen.has(m)){seen.add(m);marks.push({edge:m.edge,t:+(G.t-t0).toFixed(2),u:m.u,q:m.q});}
      const e=G.tf.find(e=>e.role==='heavy');if(e){if(!e0){e0=e;scouts=G.tf.filter(q=>q.role==='scout').length;}let now=false,X,Y;if(!e.away){[X,Y]=__cam(e.x,e.s-__terrain.TS(),e.h);now=X>0&&X<W&&Y>0&&Y<H&&e.h<118;}if(e.phase===1)flip=true;if(now&&!on)apps.push({t:+(G.t-t0).toFixed(2),pass:e.pass,X:Math.round(X),Y:Math.round(Y),edge:Y<H*.22?'top':Y>H*.82?'bottom':X<W*.12||X>W*.88?'side':'middle'});on=now;}
      for(const bb of G.tb)if(!set.has(bb)){set.add(bb);if(bb.role==='heavy'){fired++;if(flip)back++;}}
      if(e0&&!G.tf.includes(e0))break;}
    return {marks,apps,scouts,flip,fired,firedAfterTheFlip:back,gone:e0&&!G.tf.includes(e0),secs:+(G.t-t0).toFixed(1)};});
  say('TB9','heavy: two announced passes (down, then up from behind with a flip and a volley as it comes back), two scouts beside it on the first, and it leaves after the second',[is(r.scouts,2),is(r.marks.map(m=>m.edge),['top','bottom']),ge(r.apps.length,2),is(r.apps[1]&&r.apps[1].edge,'bottom'),is(r.flip,true),is(r.gone,true),ge(r.firedAfterTheFlip,1)],r); };

S.TB10=async()=>{ const r=await getWatch(),H=r.hitLog;
  say('TB10','stepped: every hit of the watched level is named on the HUD in that frame, and the shield lights when it takes one',[ge(H.length,1),is(H.filter(h=>!h.shown).length,0),is(H.filter(h=>/SHIELD/.test(h.head||'')&&!(h.glow>0)).length,0)],{hits:H.length,first:H.slice(0,4)});
  // seen, not read: the pixels round the ship with and without the hit
  await start();await g.p.evaluate(()=>{__game.ti=1e9;__game.scroll=__game.s0+2900;__game.spd=0;});await wait(700);
  const shot=async()=>{const s=await g.S();const b64=await g.p.screenshot({encoding:'base64',clip:{x:s.x-50,y:s.y-50,width:100,height:100}});return ev(async b64=>{const im=await createImageBitmap(await (await fetch('data:image/png;base64,'+b64)).blob()),c=new OffscreenCanvas(im.width,im.height).getContext('2d');c.drawImage(im,0,0);const d=c.getImageData(0,0,im.width,im.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i+2];return +(s/(d.length/4)).toFixed(1);},b64);};
  const before=await shot();await ev(()=>{const G=__game,h=G.hero;G.paused=true;G.tb.push({u:__topSee().ship.u,y:h.y+14,vu:0,vy:-150,t:0,role:'scout',x:h.x});for(let i=0;i<20&&!G.nHits;i++)__simSkip(1/60-1e-9);__draw();});const hit=await shot(),info=await ev(()=>({hits:__game.nHits,shield:__game.shield,glow:__game.shFl,head:__game.dmg&&__game.dmg.head}));
  say('TB10','a bolt that strikes takes a shield cell, the HUD says so, and the picture round the ship turns bluer (mean blue, 100 px square)',[is(info.hits,1),is(info.shield,2),is(info.head,'SHIELD HIT'),ge(hit-before,8)],{blueBefore:before,blueHit:hit,...info}); };

// ---- real touches from here on.  A finger that steers the ship to a spot (metres across from the camera's line)
const steer=async(u,y)=>{const s=await ev(()=>__topSee()),dx=(u-s.ship.u)*s.ppm.x,dy=y===undefined?0:-(y-s.ship.y)*s.ppm.y;if(!g.hand.F.has(1))await g.hand.down(1,s.W*.5,s.H*.85,1);let [x,yy]=g.hand.F.get(1),nx=x+dx,ny=yy+dy;
  if(nx<6||nx>s.W-6||ny<s.H*.3||ny>s.H-6){await g.hand.up(1,1);await g.hand.down(1,s.W*.5,s.H*.8,1);[x,yy]=g.hand.F.get(1);nx=Math.max(6,Math.min(s.W-6,x+dx));ny=Math.max(s.H*.3,Math.min(s.H-6,yy+dy));}
  await g.hand.move(1,nx,ny,1);};
S.TB11=async()=>{ await start();await ev(()=>{const G=__game;G.ti=1e9;G.scroll=G.s0+2900;});const out=[];
  for(const [k,label] of [['P','POWER UP'],['R','RAPID FIRE'],['S','SHIELD CELLS'],['H','REPAIR']]){
    await ev(k=>{const G=__game;G.scroll=G.s0+2900;G.hurtT=1e9;          // this line is about capsules: a steering finger that rubs a boulder must cost nothing (rock damage off; there is no enemy fire here)
      if(k==='H'){G.hull=2;G.parts.L=1;}if(k==='S')G.shield=1;const h=G.hero,q=h.x-__terrain.canyonAt(__terrain.TS()+h.y).c;__send({move:'ambush',form:'astern',n:3,q,role:'drone',cap:k});},k);
    const before=await ev(()=>({downed:__game.stat.downed,whole:__game.stat.whole,caps:__game.stat.caps,score:__game.score}));
    const t0=Date.now();let got=null,dropped=null;const trace=[];let was='';
    while(Date.now()-t0<60000){const s=await ev(()=>({foes:__topSee().foes.map(f=>[f.u,f.y]),caps:__game.pk.map(p=>[p.u,p.y,p.k]),stat:__game.stat.caps,n:__game.tf.length,lab:__game.lab&&__game.lab[0],hull:__game.hull,shield:__game.shield,pow:__game.pow,rapid:__game.rapid,L:__game.parts.L}));
      const now=JSON.stringify([s.hull,s.shield,s.L]);if(now!==was){was=now;trace.push([s.hull,s.shield,s.L,await ev(()=>__game.dmg&&__game.dmg.why)]);}
      if(s.stat>before.caps){got=s;break;}
      if(s.caps.length){dropped=dropped||s.caps[0][2];await steer(s.caps[0][0],Math.max(-5,Math.min(40,s.caps[0][1])));}
      else if(s.foes.length){await steer(s.foes.sort((a,c)=>a[1]-c[1])[0][0]);}else if(!s.n)break; }
    await g.frames(2);const hud=await ev(()=>__tm_hud().filter(o=>o.op==='text').map(o=>o.text));const after=await ev(()=>({downed:__game.stat.downed,whole:__game.stat.whole,chain:__game.chain,score:__game.score}));
    out.push({k,label,trace,dropped,taken:!!got,lab:got&&got.lab,onHud:hud.includes(label),hull:got&&got.hull,shield:got&&got.shield,pow:got&&got.pow,rapid:got&&got.rapid,partL:got&&got.L,downed:after.downed-before.downed,whole:after.whole-before.whole,chain:after.chain,gain:after.score-before.score});
    await g.hand.all();await ev(()=>{__game.pk.length=0;__game.tf.length=0;}); }
  const want={P:o=>o.pow===2,R:o=>o.rapid===true,S:o=>o.shield===3,H:o=>{const a=o.trace,z=a[a.length-1],y=a[a.length-2];return !!y&&z[0]===y[0]+1&&o.partL===0;}};
  for(const o of out)say('TB11',`live, real touches: three drones shot down by the ship's guns with the finger lining it up, the chain paid, the ${o.label} capsule dropped, flown over and named`,[is(o.downed,3),is(o.whole,1),ge(o.gain,3*100+750),is(o.taken,true),is(o.lab,o.label),is(o.onHud,true),is(!!want[o.k](o),true)],o);
  // left alone, how long a capsule takes to cross the box
  const c=await ev(()=>{const H=innerHeight,W=innerWidth,out=[];for(const k of ['P','R','S']){__flyTop(0,'still');const G=__game,h=G.hero;G.ti=1e9;G.scroll=G.s0+2900;G.pk.push({k,u:19,y:420,x:19,z:h.z,t:0});const p=G.pk[0];let top=null,low=null;for(let i=0;i<1200&&G.pk.includes(p);i++){h.fire=1e9;__simSkip(1/60-1e-9);const Y=__cam(p.x,p.y,0)[1];if(top===null&&Y>=.38*H)top=G.t;if(low===null&&Y>=H-112*W/390)low=G.t;}out.push(top!==null&&low!==null?+(low-top).toFixed(2):null);G.pk.length=0;}return out;});
  say('TB11','stepped: a capsule left alone takes 2.5 s or more to cross the box',[ge(Math.min(...c),2.5)],{seconds:c});
  // a flight let go ends the chain
  const e=await ev(()=>{__flyTop(0,'still');const G=__game,h=G.hero;G.ti=1e9;G.scroll=G.s0+2900;G.chain=2;__send({move:'ambush',form:'V',n:3,q:30,role:'drone',cap:'P'});const was=G.chain;for(let i=0;i<900&&(G.tf.length||G.tw.length||i<10);i++){h.fire=1e9;__simSkip(1/60-1e-9);}return {was,now:G.chain,caps:G.pk.length};});
  say('TB11','a flight that gets away pays nothing, drops nothing and ends the chain',[ge(e.was,1),is(e.now,0),is(e.caps,0)],e);
  const ks=(await getWatch()).caps.map(c=>c.k);say('TB11','stepped: level one gives no capsule but P, R, S and H',[ge(ks.length,3),is(ks.every(k=>'PRSH'.includes(k)),true)],{dropped:ks}); };

S.TB12=async()=>{ const r=await getWatch(),F=r.flights,inn=(a,z)=>F.filter(x=>x.t>=a-.05&&x.t<z),B=r.bolts;
  say('TB12','1. 0 to 4 s quiet: no craft, and the rock on the line of fire is shot apart by the guns on their own',[is(inn(0,4).length,0),is(r.rocks.length>0&&r.rocks[0]<=6,true)],{flights:inn(0,4).length,rockBrokenAt:r.rocks});
  say('TB12','2. 4 to 12 s: three flights of drones in ambush (a fourth, the first pass, starts at 11.2), and they do not fire',[is(inn(4,11).map(x=>x.move),['ambush','ambush','ambush']),is(inn(4,11).every(x=>x.roles.every(q=>q==='drone')),true),is(B.filter(b=>b.role==='drone').length,0),is(B.filter(b=>b.t<12).length,0)],{flights:inn(4,12).map(x=>[x.t,x.move,x.n]),boltsBefore12s:B.filter(b=>b.t<12).map(b=>[b.t,b.role]).slice(0,4)});
  const bu=inn(12,24);say('TB12','3. 12 to 24 s: passes that fire, a snake, the first diver',[ge(bu.filter(x=>x.move==='pass').length,3),ge(bu.filter(x=>x.move==='snake').length,1),ge(bu.filter(x=>x.move==='diver').length,1),ge(B.filter(b=>b.t>=12&&b.t<24).length,8),is(F.filter(x=>x.move==='diver').every(x=>x.t>=12),true)],{flights:bu.map(x=>[x.t,x.move,x.n]),bolts:B.filter(b=>b.t>=12&&b.t<24).length});
  const hv=F.filter(x=>x.move==='heavy');say('TB12','4. 24 to 34 s: the heavy (announced from 22.9, there by 24)',[is(hv.length,1),ge(hv[0]&&hv[0].t,22.9),le(hv[0]&&hv[0].t,24.5)],{heavy:hv.map(x=>[x.t,x.n,x.killed])});
  say('TB12','5. 34 to 36 s: a rest (no new flight), in a bend (the camera turns 3 degrees or more)',[is(inn(34,35.9).length,0),ge(r.restTurn,3)],{newFlights:inn(34,35.9).map(x=>[x.t,x.move]),cameraTurnDeg:r.restTurn,boltsIn:B.filter(b=>b.t>=34&&b.t<36).length,craftOfTheHeavyStill:r.crafts.filter(c=>c.role==='heavy'&&c.leaves.some(l=>l.t>34)).length});
  const co=inn(36,50);say('TB12','6. 36 to 50 s combinations: two overtakes, a pincer (two passes of two), snakes, flights overlapping',[is(co.filter(x=>x.move==='overtake').length,2),ge(co.filter(x=>x.move==='pass'&&x.n===2).length,2),ge(co.filter(x=>x.move==='snake').length,2)],{flights:co.map(x=>[x.t,x.move,x.n])});
  // (the breather's REPAIR is sent at 46.4 s so that it is in the ship's box in the breather; with a full hull it comes as SHIELD CELLS)
  const rp=r.caps.filter(c=>c.t>=45.9&&c.t<=46.9&&(c.k==='H'||c.k==='S'));
  say('TB12','7. 50 to 55 s a breather with a REPAIR (sent at about 46 s, still there at 50 s or later): no new flight, no bolt fired after 52 s',[is(inn(50,56).length,0),ge(rp.length,1),ge(rp.length?Math.max(...rp.map(c=>c.last)):null,50),is(B.filter(b=>b.t>52).length,0)],{repair:rp,late:B.filter(b=>b.t>52).length});
  say('TB12','8. then the skull is reached (the fight and its end cards are top_skull_test.mjs\'s)',[is(r.skull.reached,true)],{skull:r.skull,downed:r.end.downed,craftAfter55:r.crafts.filter(c=>c.born>55).length});
  const left=r.skull.atCall;
  say('TB12','the canyon ends at the cut, about 55 s in, with the ship alive and nothing of the battle left in the picture when the call comes',[is(r.skull.alive,true),is(r.end.mode,'play'),ge(r.skull.at,53),le(r.skull.at,61.5),is(left&&Object.values(left).every(v=>v===0),true)],{cutAt:r.skull.at,atTheCall:left}); };

// the breather's capsule with a hull point gone (sent at 46.4 s since the skull was joined in); the ship is held to one side, so that it is left alone
S.TB12repair=async()=>{ await load();const r=await ev(()=>{__flyTop(0,'still');const G=__game,W=innerWidth,H=innerHeight;let p=null,k=null,sent=null,from=null,to=null,top=null,low=null;
    for(let i=0;i<70*60&&G.mode==='play'&&!(G.sk&&G.sk.ph!=='wait');i++){ if(G.t<45.9)G.hull=G.hullMax;else{G.hull=2;G.parts.L=1;}G.tp.u=.12;__simSkip(1/60-1e-9);
      if(!p&&G.t>=45.9&&G.t<=46.9){p=G.pk.find(q=>q.k==='H'&&q.y>450)||null;if(p){k=p.k;sent=+G.t.toFixed(2);}}
      if(p&&G.pk.includes(p)){const Y=__cam(p.x,p.y,0)[1];if(Y>=.38*H&&Y<=H-112*W/390){if(from===null)from=+G.t.toFixed(2);to=+G.t.toFixed(2);}}
      else if(p)break; }
    return {k,sent,inTheBoxFrom:from,to,secs:from===null?null:+(to-from).toFixed(2)};});
  say('TB12','stepped: with a hull point gone, a REPAIR is sent at about 46 s, takes 2.5 s or more to cross the box, and is there between 50 and 55 s',[is(r.k,'H'),ge(r.sent,45.9),le(r.sent,46.9),ge(r.secs,2.5),ge(r.to,50),le(r.inTheBoxFrom,55)],r); };
// (the canyon's thumbs: counted up to the cut to the skull)
S.TB13=async()=>{ await load();const out={};
  for(const who of ['casual','still','skilled']){const rows=[];for(let seed=1;seed<=6;seed++)rows.push(await ev((who,seed)=>{__flyTop(0,'still',seed);const step=__thumb(who,seed),G=__game;let lostAt=null,big=null;for(let i=0;i<80*60&&G.mode==='play';i++){big=big||G.tf.find(e=>e.role==='heavy');step(1/60);__simSkip(1/60-1e-9);if(__tally().skull.reached)break;if(!G.hero.alive){lostAt=+G.t.toFixed(1);break;}}const q=__tally();return {downed:q.downed/q.total,hits:q.hits,alive:G.hero.alive,reached:q.skull.reached,heavy:!!(big&&big.hp<=0),lostAt,why:q.why};},who,seed));out[who]=rows;}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,sum=r=>({downedPct:Math.round(avg(r.map(q=>q.downed))*100),downed:r.map(q=>Math.round(q.downed*100)),hits:r.map(q=>q.hits),reachedSkull:r.filter(q=>q.reached&&q.alive).length,heavyDowned:r.filter(q=>q.heavy).length,lostAt:r.filter(q=>!q.alive).map(q=>q.lostAt),why:[...new Set(r.filter(q=>!q.alive).map(q=>q.why))]});
  const c=sum(out.casual),s=sum(out.still),k=sum(out.skilled);
  say('TB13','stepped, six seeds: casual downs 60 to 85% before the skull (average), is hit 2 to 5 times (average), reaches the skull in 5 flights of 6',[ge(c.downedPct,60),le(c.downedPct,85),ge(avg(out.casual.map(q=>q.hits)),2),le(avg(out.casual.map(q=>q.hits)),5),ge(c.reachedSkull,5)],c);
  say('TB13','stepped: a thumb that never moves is lost before the heavy (24 s), all six',[is(s.lostAt.length,6),le(Math.max(0,...s.lostAt),24)],s);
  say('TB13','stepped: a skilled thumb downs 85% or more and is hit at most once (averages)',[ge(k.downedPct,85),le(avg(out.skilled.map(q=>q.hits)),1)],k);
  say('TB13','stepped: the heavy is downed in at least 4 skilled flights of 6 and at least 2 casual',[ge(k.heavyDowned,4),ge(c.heavyDowned,2)],{skilled:k.heavyDowned,casual:c.heavyDowned}); };

// ------------------------------------------------------------------ the messy cases, in the middle of a battle
const world=()=>ev(()=>{const G=__game;return JSON.stringify({t:G.t,scroll:G.scroll,x:G.hero.x,y:G.hero.y,tf:G.tf.map(e=>[e.x,e.s,e.h,e.away]),tb:G.tb.map(b=>[b.u,b.y]),tm:G.tm.length,tw:G.tw.length,sh:G.sh.map(b=>[b.x,b.y]),pk:G.pk.map(p=>[p.u,p.y]),hull:G.hull,shield:G.shield,score:G.score,hits:G.nHits});});
// stepped to a moment with enemy bolts in the air, then let go
const underFire=async(t=17,need=3)=>{await start();await skipTo(t,'casual');const r=await ev(need=>{const G=__game,step=__thumb('casual',2);for(let i=0;i<900&&G.tb.length<need;i++){step(1/60);G.hull=G.hullMax;__simSkip(1/60-1e-9);}return {t:+G.t.toFixed(2),bolts:G.tb.length,craft:G.tf.length};},need);await go();await g.frames(1);return r;};
// frames of the page's own loop: per frame the game time and every bolt
const rec=()=>ev(()=>{const G=__game,L=window.__b=[],id=new WeakMap();let n=0;const s=()=>{if(window.__b!==L)return;L.push({t:G.t,b:G.tb.map(q=>{if(!id.has(q))id.set(q,++n);return [id.get(q),q.y,q.u,q.vy];})});__tm_raf(s);};__tm_raf(s);});
const unrec=()=>ev(()=>{const L=window.__b;window.__b=null;return L;});
// how far any bolt went beyond its own speed times the game time between two frames; and the biggest single step of game time
const jumps=L=>{let j=0,dt=0;for(let i=1;i<L.length;i++){const d=L[i].t-L[i-1].t;dt=Math.max(dt,d);for(const [id,y,u,vy] of L[i].b){const p=L[i-1].b.find(q=>q[0]===id);if(p)j=Math.max(j,Math.abs(y-p[1])-Math.abs(vy)*Math.max(0,d));}}return {jumpM:f1(j),biggestStepS:f(dt),frames:L.length};};

S.Mpause=async()=>{ const at=await underFire();await g.tap('#pause');const a=await world(),pa=await ev(()=>!!__game.paused);await wait(2500);
  await g.hand.down(1,size.split('x')[0]*.2,size.split('x')[1]*.9);await g.hand.drag(1,size.split('x')[0]*.8,size.split('x')[1]*.8,60,1);await g.hand.up(1);const z=await world(),o=JSON.parse(a);
  say('TF7','paused with bolts in the air: nothing moves (bolts, craft, marks, ship, score) for 2.5 s, a dragging finger included',[is(pa,true),ge(o.tb.length,2),is(a===z,true)],{at,bolts:o.tb.length,craft:o.tf.length,changed:a!==z});
  await rec();await g.tap('#resume');await g.play(1);const L=await unrec(),j=jumps(L);
  say('TF7','after RESUME nothing jumps: no bolt goes farther than its speed allows, no step of game time over 0.1 s',[ge(j.frames,5),le(j.jumpM,1),le(j.biggestStepS,.1)],j);
  // fast pause and resume five times with bolts in the air
  const t0=await ev(()=>__game.t);await rec();for(let i=0;i<5;i++){const p=await g.centre('#pause');if(p)await g.hand.tap(...p);const q=await g.centre('#resume');if(q)await g.hand.tap(...q);}const L2=await unrec(),j2=jumps(L2);const st=await g.S();
  say('TF7','five fast pauses and resumes under fire: no jump, still flying',[le(j2.jumpM,1),le(j2.biggestStepS,.1),is(st.paused,false)],{...j2,paused:st.paused}); };

const leftovers=()=>ev(()=>{const G=__game,N=__tm_n;return {craft:G.tf.length,bolts:G.tb.length,marks:G.tm.length,waiting:G.tw.length,capsules:G.pk.length,banner:G.labT>0||!!G.dmg||!!G.hint,red:G.red,flashShield:G.shFl,chain:G.chain,hits:G.nHits,hull:G.hull,shield:G.shield,score:G.score,flights:G.fls.length,listeners:N.listen,intervals:N.interval,frames:N.raf,elements:document.querySelectorAll('*').length,overlay:+getComputedStyle(document.getElementById('hurt')).opacity};});
const clean=s=>s.craft===0&&s.bolts===0&&s.marks===0&&s.waiting===0&&s.capsules===0&&!s.banner&&s.red===0&&s.chain===0&&s.hits===0&&s.hull===4&&s.shield===3&&s.score<300&&s.overlay===0;
// after a tap that starts a new flight: the state at once, and every frame of the first second watched for an enemy bolt
const afterStart=async()=>{await ev(()=>{const G=__game;window.__first={max:0,craft:0,marks:0};const t0=performance.now();const s=()=>{if(G.mode==='play'&&G.t<1){__first.max=Math.max(__first.max,G.tb.length);__first.craft=Math.max(__first.craft,G.tf.length);__first.marks=Math.max(__first.marks,G.tm.length);}if(G.t<1.1&&performance.now()-t0<60000)__tm_raf(s);};__tm_raf(s);});};
S.Mrestart=async()=>{ await start();const rows=[];let heavyOn=0;
  for(let i=0;i<20;i++){ const t=25.5+(i%5)*1.4;const at=await skipTo(t,i%2?'casual':null,1+i%6);
    const mid=await ev(()=>({heavy:__game.tf.some(e=>e.role==='heavy'),bolts:__game.tb.length,craft:__game.tf.length,marks:__game.tm.length+__game.tw.length}));if(mid.heavy)heavyOn++;
    await go();await g.frames(1);await g.tap('#pause');await g.tap('#restart');await afterStart();const now=await leftovers();await g.play(1.05);const first=await ev(()=>__first),later=await leftovers();
    rows.push({i,from:f1(at.t),mid,now,first,clean:clean(now),t:later}); }
  const bad=rows.filter(r=>!r.clean),a=rows[0].t,z=rows[19].t;
  say('TF7','twenty START AGAINs from the middle of the heavy\'s attack: nothing left over (craft, bolts, marks, waiting flights, capsules, banners, red, chain, score, hull)',[ge(heavyOn,10),is(bad.length,0)],{withHeavyUp:heavyOn,boltsUpWhenRestarted:rows.filter(r=>r.mid.bolts>0).length,bad:bad.slice(0,3).map(r=>({i:r.i,mid:r.mid,now:r.now}))});
  say('TB6','the first second after each restart has no enemy bolt in the picture, and no craft or mark',[le(Math.max(...rows.map(r=>r.first.max)),0),le(Math.max(...rows.map(r=>r.first.craft)),0),le(Math.max(...rows.map(r=>r.first.marks)),0)],{bolts:Math.max(...rows.map(r=>r.first.max)),craft:Math.max(...rows.map(r=>r.first.craft)),marks:Math.max(...rows.map(r=>r.first.marks))});
  say('TF7','nothing piles up over the twenty: listeners, intervals, frame callbacks, page elements',[le(z.listeners-a.listeners,0),le(z.intervals-a.intervals,0),le(z.frames-a.frames,1),le(z.elements-a.elements,0)],{after1:[a.listeners,a.intervals,a.frames,a.elements],after20:[z.listeners,z.intervals,z.frames,z.elements]}); };

S.Mlost=async()=>{ await start();const rows=[];
  for(let k=0;k<3;k++){ await skipTo(17+k*5,'casual');await ev(()=>{const G=__game;G.hull=1;G.shield=0;G.hurtT=G.t;});await go();
    await ev(()=>{const G=__game,h=G.hero;const s=()=>{if(!h.alive||G.mode!=='play')return;if(G.inv<=0&&!G.paused)G.tb.push({u:__topSee().ship.u,y:h.y+25,vu:0,vy:-150,t:0,role:'scout',x:h.x});__tm_raf(s);};G.tb.push({u:__topSee().ship.u,y:h.y+25,vu:0,vy:-150,t:0,role:'scout',x:h.x});__tm_raf(s);});
    await g.p.waitForFunction('!__game.hero.alive',{timeout:60000,polling:50});const why=await ev(()=>({why:__game.why,head:__game.dmg&&__game.dmg.head}));
    // a careless thumb taps all over at once, before the card is up
    for(const [x,y] of [[30,30],[200,400],[200,600]])await g.hand.tap(x,y);
    await g.p.waitForFunction(()=>__tm_shown('#again'),{timeout:60000,polling:30});
    // a card button is dead for the card's first 0.4 s (game.js `early`; decided in STATUS.md), so the tap comes just after that; a real chip is quick enough to tap inside it
    await wait(500);const q=await g.centre('#again');await g.hand.down(1,q[0],q[1],0);await g.hand.up(1,0);await afterStart();
    let started=true;await g.p.waitForFunction('__game.mode==="play"',{timeout:8000,polling:30}).catch(()=>started=false);
    let second=false;if(!started){second=true;await wait(900);await g.tap('#again');await g.p.waitForFunction('__game.mode==="play"',{timeout:30000,polling:30});await afterStart();}
    const now=await leftovers();await g.play(1.05);const first=await ev(()=>__first),st=await g.S();
    rows.push({k,why:why.why,head:why.head,firstTapWorked:!second,now,first,paused:st.paused,t:st.t}); }
  say('TB10','the ship lost to enemy fire (live, three times), and the card says it',[is(rows.every(r=>/fire|gun/i.test(r.why||'')),true)],{why:rows.map(r=>r.why)});
  say('TF7','FLY AGAIN tapped half a second after the card shows (just past its dead first 0.4 s): that one tap starts the flight (TOUCH.md E1)',[is(rows.every(r=>r.firstTapWorked),true)],{firstTap:rows.map(r=>r.firstTapWorked)});
  say('TF7','and the new flight is clean: no craft, bolt, mark or banner, full hull and shield, flying; no enemy bolt in its first second',[is(rows.every(r=>clean(r.now)&&!r.paused),true),le(Math.max(...rows.map(r=>r.first.max+r.first.craft)),0)],{rows:rows.map(r=>({clean:clean(r.now),now:clean(r.now)?undefined:r.now,first:r.first}))}); };

const inbox=s=>{const W=s.pic.w,H=s.pic.h,y=s.y-s.pic.t;return y>=.38*H-1&&y<=H-112*W/390+1&&s.l>=s.pic.l+.04*W-1&&s.r<=s.pic.l+.96*W+1;};
S.Mtwo=async()=>{ const [W,H]=size.split('x').map(Number);const at=await underFire();
  // the level stands while places are measured (no rock carried into the ship); the craft and their bolts go on
  await ev(()=>{const G=__game;G.hullMax=G.hull=999;G.spd=0;G.tp.u=.5;G.tp.v=.7;});await g.frames(3);
  await g.hand.down(1,W*.4,H*.8);const a=await g.S();await g.hand.drag(1,W*.4+50,H*.8-30,12,1);await wait(100);await g.frames(2);const b1=await g.S();
  await g.hand.down(2,W*.8,H*.6);await g.hand.drag(2,W*.15,H*.9,60,1);await wait(100);await g.frames(2);const c=await g.S();
  say('TF6','under fire: one finger drags 1 for 1; a second finger put down and dragged across moves nothing',[le(Math.abs(b1.x-a.x-50)+Math.abs(b1.y-a.y+30),1),le(Math.hypot(c.x-b1.x,c.y-b1.y),.6),ge(at.bolts,2)],{at,moved:[f(b1.x-a.x),f(b1.y-a.y)],bySecond:f(Math.hypot(c.x-b1.x,c.y-b1.y))});
  await g.hand.up(1);await wait(100);await g.frames(2);const d=await g.S();await g.hand.drag(2,W*.15+25,H*.9-10,8,1);await wait(100);await g.frames(2);const e=await g.S();await g.hand.up(2);
  say('TF6','under fire: the first finger lifts and the second takes over with no jump',[le(Math.hypot(d.x-c.x,d.y-c.y),.6),le(Math.abs(e.x-d.x-25)+Math.abs(e.y-d.y+10),1)],{jump:f(Math.hypot(d.x-c.x,d.y-c.y)),then:[f(e.x-d.x),f(e.y-d.y)]});
  await ev(()=>{__game.tp.u=.5;__game.tp.v=.7;});await g.frames(3);await g.hand.down(1,W*.5,H*.8);await g.hand.drag(1,W*.5+20,H*.8,10,1);await wait(100);await g.frames(2);const h0=await g.S();await g.hand.cancel();await wait(200);await g.frames(2);const h1=await g.S();await g.hand.down(3,W*.7,H*.45);await wait(100);const h2=await g.S();await g.hand.drag(3,W*.7-30,H*.45+10,10,1);await wait(100);await g.frames(2);const h3=await g.S();await g.hand.up(3);
  say('TF6','under fire: a lost touch moves nothing, the next touch moves nothing until it moves, then 1 for 1',[le(Math.hypot(h1.x-h0.x,h1.y-h0.y),.6),le(Math.hypot(h2.x-h1.x,h2.y-h1.y),.6),le(Math.abs(h3.x-h2.x+30)+Math.abs(h3.y-h2.y-10),1),is(h3.paused,false)],{lost:f(Math.hypot(h1.x-h0.x,h1.y-h0.y)),then:[f(h3.x-h2.x),f(h3.y-h2.y)]});
  // the size changes while under fire, a finger held, the level flying again
  await ev(()=>{__game.spd=1;});await g.hand.all().catch(()=>{});g.hand.F.clear();
  const out=[];await g.hand.down(1,W*.5,H*.8);for(const [w,h,held] of [[H,W],[W,H],[430,932],[375,667],[W,H]]){ await ev(()=>{const G=__game,step=__thumb('casual',2);G.paused=true;for(let i=0;i<900&&G.tb.length<2&&G.t<45;i++){step(1/60);__simSkip(1/60-1e-9);}G.paused=false;});
    const before=await ev(()=>({bolts:__game.tb.length,hits:__game.nHits}));await rec();await g.view(w,h);await wait(500);let st=await g.S();const paused=st.paused;if(paused){await g.hand.cancel().catch(()=>g.hand.F.clear());const q=await g.centre('#resume');if(q)await g.hand.tap(...q);}await g.play(.5);const L=await unrec();st=await g.S();const over=st.alive?await ev(()=>__tm_over()):0;
    out.push({size:w+'x'+h,paused,bolts:before.bolts,inbox:inbox(st),over,alive:st.alive,...jumps(L)}); }
  await g.hand.all().catch(()=>g.hand.F.clear());await g.view(W,H);
  say('TF3','the size changed five times under fire: the ship stays in its box and out of rock',[is(out.every(o=>o.inbox&&o.over===0&&o.alive),true)],{steps:out.map(o=>[o.size,o.bolts,o.inbox,o.over,o.paused])});
  say('TB6','across the size changes no bolt jumps beyond its speed',[ge(out.filter(o=>o.bolts>0).length,3),le(Math.max(...out.map(o=>o.jumpM)),1)],{steps:out.map(o=>[o.size,o.bolts,o.jumpM,o.biggestStepS])}); };

S.Mhide=async()=>{ const at=await underFire();const a=await g.S(),w0=JSON.parse(await world());await g.hide();await wait(5000);await g.show();await g.frames(3);const st=await g.S(),w1=JSON.parse(await world());
  say('TF7','hidden for five seconds under fire and shown: paused with the panel, at most 0.6 s of game gone, no hit, nothing lost',[is(st.paused,true),is(st.panel,true),le(st.t-a.t,.6),is(w1.hits,w0.hits),is(st.alive,true),ge(w0.tb.length,2)],{at,paused:st.paused,panel:st.panel,gameGone:f(st.t-a.t),bolts:[w0.tb.length,w1.tb.length],hits:[w0.hits,w1.hits]});
  const z=await world();await wait(1000);say('TF7','and stays still until RESUME',[is(z===await world(),true)],{});
  await rec();await g.tap('#resume');await g.play(1);const L=await unrec(),j=jumps(L);say('TF7','after RESUME no bolt jumps',[le(j.jumpM,1),le(j.biggestStepS,.1)],j); };

// the game held to fps frames a second through the whole level, by the page's own loop; the casual thumb is called once a frame, its hull not helped
const slow=async fps=>{ await start(fps);const real=await ev(()=>new Promise(res=>{let k=0;const a=performance.now();const s=()=>{if(++k<30)requestAnimationFrame(s);else res(+(30000/(performance.now()-a)).toFixed(1));};requestAnimationFrame(s);}));
  await g.tap('#pause');await g.tap('#restart');
  await ev(seed=>{const G=__game,h=G.hero,step=__thumb('casual',seed),id=new WeakMap(),B=window.__sl={bolts:[],frames:0,dtMax:0,t0:performance.now(),lostAt:null};let last=G.t;const seen=new Set();
    const s=()=>{if(G.sk&&G.sk.on){B.done=true;B.secs=(performance.now()-B.t0)/1000;return;}const d=G.t-last;last=G.t;if(d>0&&!(G.sk&&G.sk.ph==='tip')){B.frames++;B.dtMax=Math.max(B.dtMax,d);step(d);for(const q of G.tb){if(!id.has(q)){const r={t:G.t,arr:null,q,row:h.y};id.set(q,r);B.bolts.push(r);}const r=id.get(q);if(r.arr===null&&q.y<=r.row)r.arr=G.t-r.t;}}
      if(!h.alive&&B.lostAt===null)B.lostAt=G.t;if(G.mode==='play')__tm_raf(s);else{B.done=true;B.secs=(performance.now()-B.t0)/1000;}};__tm_raf(s);},SEED);
  await g.p.waitForFunction('window.__sl.done',{timeout:900000,polling:500});
  const r=await ev(()=>{const B=__sl,a=B.bolts.filter(b=>b.arr!==null),q=__tally();return {frames:B.frames,gameS:+__game.t.toFixed(1),wallS:+B.secs.toFixed(1),dtMax:+B.dtMax.toFixed(3),alive:__game.hero.alive,mode:q.mode,reachedSkull:q.skull.reached,downed:q.downed,total:q.total,hits:q.hits,why:q.why,lostAt:B.lostAt,bolts:B.bolts.length,arrived:a.length,fastest:a.length?+Math.min(...a.map(b=>b.arr)).toFixed(3):null};});
  say('TB13',`live, held to ${fps} a second (this machine drew ${real}), the whole canyon with the casual thumb (seed ${SEED}): reaches the skull alive`,[le(real,fps+1),is(r.reachedSkull,true),is(r.alive,true)],r);
  say('TB6',`live, held to ${fps}: no bolt reaches the row the ship was on when it was fired in under 1.5 s (one frame allowed)`,[ge(r.arrived,10),ge(r.fastest,1.5-1/fps)],{arrived:r.arrived,fastest:r.fastest});
  // and stepped at that rate, six seeds, so that one flight's luck does not decide it
  await load();const six=[];for(let seed=1;seed<=6;seed++)six.push(await ev((seed,fps)=>{__flyTop(0,'still',seed);const step=__thumb('casual',seed),G=__game,h=G.hero,id=new WeakMap();let fast=9;for(let i=0;i<80*fps&&G.mode==='play'&&h.alive&&!(G.sk&&G.sk.on);i++){if(!(G.sk&&G.sk.ph==='tip'))step(1/fps);__simSkip(1/fps-1e-9,1/fps);for(const q of G.tb){if(!id.has(q))id.set(q,{t:G.t,done:0,row:h.y});const r=id.get(q);if(!r.done&&q.y<=r.row){r.done=1;fast=Math.min(fast,G.t-r.t);}}}return {alive:h.alive,reached:__tally().skull.reached,fast:+fast.toFixed(3),hits:G.nHits,t:+G.t.toFixed(1),downed:G.stat.downed};},seed,fps));
  say('TB13',`stepped at 1/${fps} s, six seeds: casual reaches the skull in 5 of 6`,[ge(six.filter(q=>q.alive&&q.reached).length,5)],{flights:six});
  say('TB6',`stepped at 1/${fps} s: no bolt under 1.5 s (one step allowed)`,[ge(Math.min(...six.map(q=>q.fast)),1.5-1/fps)],{fastest:Math.min(...six.map(q=>q.fast))}); };
S.Mslow30=()=>slow(30);S.Mslow20=()=>slow(20);

const ORDER=['TB1','TB2','TB3','TB4','TB5','TB6','TB7','TB8','TB9','TB9heavy','TB10','TB11','TB12','TB12repair','TB13','Mpause','Mrestart','Mlost','Mtwo','Mhide','Mslow30','Mslow20'];
const want=name=>!ONLY||ONLY.some(o=>name.startsWith(o));
for(const [w,h] of SIZES){size=w+'x'+h;for(const name of ORDER){if(!want(name))continue;const t0=Date.now();try{if(!b.connected){b=await launch();g=null;}await page(w,h);await S[name]();}catch(e){say(name,'the section could not be run to its end',false,{error:e.message.split('\n')[0]});await fresh();}if(g)await g.hand.all().catch(()=>{});console.log(`# ${name} ${size}: ${((Date.now()-t0)/1000).toFixed(0)} s`);}await fresh();}
size='-';const all=errs.flat();say('TF7','no page error and no console error over the whole run',[le(all.length,0)],{errors:all.length,first:all.slice(0,5)});
console.log(`# ${n.PASS} passed, ${n.FAIL} failed, ${n.SKIP} skipped`);
await b.close();process.exit(n.FAIL?1:0);
