// A messy player against the spec game/TOUCH.md, one or more checks for every item (F1..F9, P1..P7, V1, V2, E1..E3, A1..A4).  Written without reading the game's code.
// Real touches (CDP), real taps at a button's centre; long stretches of flight are stepped with the page's own sim hooks.
// usage: node peregrine/tests/messy_test.mjs      (ONLY=F,P6 runs some sections; PAGE=<index.html>; OUT=<dir> keeps pictures; exit code 1 on failure)
import {launch,open,wait} from './messy_lib.mjs';import fs from 'fs';
let b=await launch();let ok=true,n={PASS:0,FAIL:0,SKIP:0};
const say=(id,what,pass,x)=>{const v=pass===null?'SKIP':pass?'PASS':'FAIL';n[v]++;if(v==='FAIL')ok=false;console.log(`${v} ${id} ${what} ${JSON.stringify(x===undefined?null:x)}`);};
const OUT=process.env.OUT;if(OUT)fs.mkdirSync(OUT,{recursive:true});
const allErrs=[];const f=v=>+(+v).toFixed(2);
const only=process.env.ONLY&&process.env.ONLY.split(',');
let g=null;                                             // the page most sections share
const section=async(name,fn)=>{if(only&&!only.some(o=>name.split(' ').some(k=>k.startsWith(o))))return;const t0=Date.now();if(!b.connected){b=await launch();g=null;console.log('# the browser had died: started again');}else if(g&&g.p.isClosed())g=null;const before=allErrs.map(a=>a.length);try{await fn();}catch(e){say(name,'the section could not be run to its end',false,{error:e.message.split('\n')[0]});}allErrs.forEach((a,i)=>{for(let k=before[i]||0;k<a.length;k++)if(!a[k].startsWith('['))a[k]='['+name+'] '+a[k];});console.log(`# ${name}: ${((Date.now()-t0)/1000).toFixed(0)} s`);};
const shared=async()=>{if(!g||g.p.mainFrame().detached){g=await open(b);await g.load();allErrs.push(g.errs);}return g;};
// a clean flight at second t, no fingers, not paused
const flight=async(t=0,auto=false,q=g)=>{await q.hand.all();let s=await q.S();if(s.panel){await q.tap('#resume');}await q.p.evaluate((t,a)=>{__quiet(false);__go(t,a);__game.auto=false;for(let i=0;i<30;i++)__aimCam();},t,auto);await wait(250);await q.p.evaluate(()=>{__events();});return q.S();};
const ev=q=>q.p.evaluate(()=>__events());
const same=(a,b,k,tol=1e-6)=>k.every(n=>Math.abs(a[n]-b[n])<=tol);
const settle=()=>g?g.frames():wait(100);
const quiet=async(q=g)=>{await flight(0,false,q);await q.p.evaluate(()=>__quiet(true));await q.frames();await q.p.evaluate(()=>{__events();});return q.S();};

// ------------------------------------------------------------------ flying
// ---- round 5: the finger moves the aim mark (the far ring, __aim.px(): CSS pixels of the picture), the ship follows it
const VIEWS={LEVEL:'chase',HIGH:'chaseHIGH'};
const px=(q=g)=>q.p.evaluate(()=>{const a=__aim.px();return [a[0],a[1]];});
const viewState=(q=g)=>q.p.evaluate(()=>({look:__game.look,view:__game.view,shown:[...document.querySelectorAll('[data-look][aria-checked=true]')].map(e=>e.dataset.look),stored:localStorage.getItem('peregrine.view'),cam:{pitch:+__scene.cam.pitch.toFixed(2),fov:+__scene.cam.fov.toFixed(2),up:+(__scene.cam.h-__game.hero.a).toFixed(1)}}));
const isView=(r,v)=>r.look===v&&r.view===VIEWS[v]&&r.shown.join()===v;
const setView=async(v,q=g)=>{await q.p.evaluate(()=>__quiet(false));await flight(0,false,q);await q.tap('#pause');await q.tap(`[data-look=${v}]`);await q.tap('#resume');const r=await viewState(q);if(!isView(r,v))throw new Error('could not choose '+v+' '+JSON.stringify(r).replace(/"/g,''));};
// hold the ship at a place with nothing to meet: t=null is the open ground before the canyon, otherwise where the autopilot is t seconds in
const stage=async(t,climb=90,q=g)=>{await q.p.evaluate(()=>__quiet(false));await flight(t||0,!!t,q);await q.p.evaluate(t=>{__game.auto=false;if(t)__quiet(true,'here');else __quiet(true);__game.inv=99;},t);await q.frames();
  if(climb){const [w,h]=await q.p.evaluate(()=>[innerWidth,innerHeight]);await q.hand.down(8,w/2,h*.75);await q.hand.drag(8,w/2,h*.75-climb*h/844,4);await q.hand.up(8);}
  await q.adv(2);await q.frames();return q.p.evaluate(()=>({s:Math.round(__game.scroll-__game.s0),canyonWidthM:Math.round(__terrain.canyonAt(__terrain.TS()).w),heightM:+__game.hero.a.toFixed(1)}));};
const SIZES=[[375,667],[393,852],[430,932],[844,390]];
const size=async(w,h)=>{await g.p.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true,isMobile:true});await g.p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await wait(200);};
const toLoss=async(q)=>{await flight(19,true,q);await q.hand.down(1,195,600);await q.hand.drag(1,1400,600,10);await wait(250);const r=await q.p.evaluate(()=>{let dead=false;__adv(15,()=>{if(!__game.hero.alive){dead=true;return false;}});return {dead,...__S()};});return r;};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// where the finger can take the mark no further (walls, floor, ceiling), found by dragging past it; then the mark is put half way between
const centre=async(q=g)=>{const [w,h]=await q.p.evaluate(()=>[innerWidth,innerHeight]),x0=w/2,y0=h*.7,edge=[];
  for(const [dx,dy,k] of [[-900,0,0],[900,0,0],[0,-900,1],[0,900,1]]){await q.hand.down(8,x0,y0);await q.hand.drag(8,x0+dx,y0+dy,2);await q.adv(1.2);await q.frames();edge.push((await px(q))[k]);await q.hand.up(8);}
  const m=await px(q),to=[(edge[0]+edge[1])/2,(edge[2]+edge[3])/2];await q.hand.down(8,x0,y0);await q.hand.drag(8,x0+to[0]-m[0],y0+to[1]-m[1],3);await q.hand.up(8);await q.adv(2);await q.frames();return {limitsPx:edge.map(Math.round),mark:(await px(q)).map(Math.round)};};
await section('F1 F2',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  for(const view of ['LEVEL','HIGH']){ await setView(view);
    const down=[];await stage(null);for(const [x,y] of [[20,200],[370,800],[195,420],[30,830],[195,600],[340,150]]){const m0=await px(),a=await q.S();await hand.down(1,x,y);await settle();const m1=await px(),c=await q.S();await hand.up(1);await settle();down.push({at:[x,y],markPx:f(dist(m0,m1)),dtx:f(c.tx-a.tx),dta:f(c.ta-a.ta)});}
    // and while the ship is still on its way to the mark
    await hand.down(1,150,600);await hand.move(1,230,540);await hand.up(1);let m0=await px();await hand.down(2,40,200);let m1=await px();await hand.up(2);down.push({at:'while the ship is still travelling',markPx:f(dist(m0,m1))});
    say('F1',view+': putting a finger down moves neither mark nor ship, at six places and while travelling',down.every(r=>r.markPx<=1.5&&!r.dtx&&!r.dta),down);
    const rows=[];const big=[[30,0],[-30,0],[0,-40],[0,40],[60,-50],[-60,30],[100,0],[-90,-60],[10,6],[-120,20]],small=[[20,0],[-20,0],[0,-30],[15,20]];
    for(const [place,t,list] of [['open ground',null,big],['canyon, 12 s in',12,small],['canyon, 18 s in',18,small]]){ let i=0;
      for(const [dx,dy] of list){ const where=await stage(t,t?0:90),room=t?await centre():null,slow=i++%2===1,m0=await px();await hand.down(1,190,600);
        if(slow)await hand.drag(1,190+dx,600+dy,12);else await hand.move(1,190+dx,600+dy);const m1=await px();await q.adv(1.5);await q.frames();const m2=await px();await hand.up(1);
        const d1=[f(m1[0]-m0[0]),f(m1[1]-m0[1])],d2=[f(m2[0]-m0[0]),f(m2[1]-m0[1])];rows.push({place,s:where.s,width:where.canyonWidthM,...room,finger:[dx,dy],speed:slow?'slow':'at once',markAtOnce:d1,markAfter1s5:d2,errAtOnce:f(dist(d1,[dx,dy])),errAfter:f(dist(d2,[dx,dy]))}); } }
    for(const r of rows)console.log('#   F1 '+view+' '+JSON.stringify(r));
    for(const place of ['open ground','canyon, 12 s in','canyon, 18 s in']){const v=rows.filter(r=>r.place===place),bad=v.filter(r=>r.errAtOnce>5||r.errAfter>5);
      say('F1',view+', '+place+': the mark moves as far as the finger, at once and 1.5 s later (within 5 px)',!bad.length,{drags:v.length,worstPxAtOnce:Math.max(...v.map(r=>r.errAtOnce)),worstPxAfter:Math.max(...v.map(r=>r.errAfter)),first:bad.slice(0,3).map(r=>[r.finger,r.markAtOnce,r.markAfter1s5])});}
    const back=[];for(const [place,t] of [['open ground',null],['canyon, 12 s in',12]]) for(const [name,dx,dy,k,sg] of [['right',900,0,0,1],['left',-900,0,0,-1],['up',0,-900,1,-1],['down',0,900,1,1]]){await stage(t,0);await hand.down(1,190,600);await hand.drag(1,190+dx,600+dy,3);await q.adv(1.2);await q.frames();const m0=await px();await hand.move(1,190+dx-(k?0:sg*30),600+dy-(k?sg*30:0));await q.adv(.6);await q.frames();const m1=await px();await hand.up(1);back.push({place,pastThe:name,then30pxBackMovesMarkPx:f((m0[k]-m1[k])*sg)});}
    say('F1',view+': after a drag that ran past what the mark can reach, moving the finger back moves the mark back at once (30 px, within 5)',back.every(r=>Math.abs(r.then30pxBackMovesMarkPx-30)<=5),back);
    // the ship follows the mark and points its nose at it
    const follow=[];for(const [dx,dy] of [[80,-50],[-80,-50],[80,50],[-80,50]]){await stage(null);const h0=await p.evaluate(()=>({x:__game.hero.x,a:__game.hero.a})),s0=await p.evaluate(()=>__screen());await hand.down(1,190,600);await hand.drag(1,190+dx,600+dy,3);
      const v=await p.evaluate(()=>[.1,.15,.2].map(d=>{__adv(d);return __screen();}));await q.adv(2);await q.frames();const h=await p.evaluate(()=>({x:__game.hero.x,a:__game.hero.a,tx:__game.hero.tx,ta:__game.hero.ta})),m=await px(),s1=await p.evaluate(()=>__screen());await hand.up(1);
      follow.push({finger:[dx,dy],xMoved:f(h.x-h0.x),heightMoved:f(h.a-h0.a),offTargetM:[f(h.x-h.tx),f(h.a-h.ta)],noseLineMovedPxWhileTurning:v.map(r=>f(r.aimX-s0.aimX)),noseLineMissesMarkByPx:f(dist([s1.aimX,s1.aimY],m)),missDegSeenFromShip:f((Math.atan2(s1.aimX-s1.cx,s1.cy-s1.aimY)-Math.atan2(m[0]-s1.cx,s1.cy-m[1]))*180/Math.PI)});}
    say('F1',view+': the ship flies to the mark\'s side and height',follow.every(r=>Math.sign(r.xMoved)===Math.sign(r.finger[0])&&Math.sign(r.heightMoved)===-Math.sign(r.finger[1])&&Math.abs(r.offTargetM[0])<.5&&Math.abs(r.offTargetM[1])<.5),follow.map(r=>[r.finger,r.xMoved,r.heightMoved,r.offTargetM]));
    say('F1',view+': the nose swings to the mark\'s side while the ship turns, and at rest its line runs to the mark (within 25 degrees seen from the ship)',follow.every(r=>Math.max(...r.noseLineMovedPxWhileTurning.map(a=>a*Math.sign(r.finger[0])))>10&&Math.abs(r.missDegSeenFromShip)<25),follow.map(r=>[r.finger,r.noseLineMovedPxWhileTurning,r.noseLineMissesMarkByPx,r.missDegSeenFromShip]));
    // F2
    // a strike moves ship and ring, so 3 s in which hull, shield, a wing or speed changed is no judgment of stillness; no protection here, so that a strike shows
  const held=async(t)=>{await p.evaluate(()=>{const h0=__h0,hurt=__hurt;let slow=__game.spd;const v=window.__v=[];window.__struck=()=>{const h1=hurt();return h1.hull<h0.hull||h1.shield<h0.shield||h1.parts!==h0.parts||slow<h0.spd*.98||!__game.hero.alive;};__adv(3,()=>{const m=__aim.px(),s=__screen(),h=__game.hero;v.push([m[0],m[1],s.cx,s.cy,h.x-__terrain.canyonAt(__terrain.TS()).c,h.a,h.roll,h.tx,h.ta,__terrain.canyonAt(__terrain.TS()).w,__game.scroll-__game.s0,__terrain.canyonAt(__terrain.TS()).c]);slow=Math.min(slow,__game.spd);if(window.__qat==null){__game.encI=99;__game.fo.length=0;}});});
      return p.evaluate(()=>{const v=__v,rg=i=>+(Math.max(...v.map(r=>r[i]))-Math.min(...v.map(r=>r[i]))).toFixed(2);return {frames:v.length,markPx:[rg(0),rg(1)],shipPx:[rg(2),rg(3)],fromMiddleM:rg(4),heightM:rg(5),rollDeg:rg(6),targetM:[rg(7),rg(8)],canyonWidthRangeM:rg(9),canyonTurnM:rg(11),struck:__struck(),fromS:Math.round(v[0][10]),toS:Math.round(v[v.length-1][10]),alive:__game.hero.alive};});};
    const still=[];for(const [place,t,pinned] of [['open ground, held in place',null,true],['open ground, flying',null,false],['canyon, held 12 s in',12,true],['canyon, flying from 10 s',10,false],['canyon, flying from 12 s',12,false]]){
      // a flight that hits something is flown again from a little earlier or later
      let r,from;for(const d of pinned||!t?[0]:[0,-1,1,-2]){from=t&&t+d;await stage(from);if(!pinned)await p.evaluate(()=>{__quiet(false);__game.encI=99;__game.fo.length=0;});
        await p.evaluate(()=>{__game.inv=0;window.__hurt=()=>({hull:__game.hull,shield:__game.shield,parts:JSON.stringify(__game.parts)});window.__h0={...__hurt(),spd:__game.spd,s:__game.scroll-__game.s0};});await hand.down(1,150,600);await hand.drag(1,185,580,4);await q.adv(1.5);await q.frames();r=await held();await hand.up(1);
        // a flight must not come within 400 m before or 100 m after a narrow gap
        if(!pinned&&await p.evaluate(to=>__terrain.GATES.some(g=>to>g.s-400&&__h0.s<g.s+100),r.toS))r.struck=true;if(!r.struck)break;}
      still.push({place,flownFromS:from,...r});}
    const clean=still.filter(r=>!r.struck),skipped=still.filter(r=>r.struck).map(r=>r.place),straight=clean.filter(r=>r.canyonTurnM<1);
    say('F2',view+': finger held still 3 s: no roll where the canyon runs straight (in a bend the ship may bank)',straight.length>0&&straight.every(r=>r.frames>=170&&r.rollDeg<2),clean.map(r=>[r.place,r.canyonTurnM,r.rollDeg,r.fromMiddleM,r.heightM,r.canyonWidthRangeM]));
    say('F2',view+': and the mark and ship hold still on the screen (mark within 4 px, ship within 8 px)',clean.length>0&&clean.every(r=>Math.max(...r.markPx)<=4&&Math.max(...r.shipPx)<=8),{judged:clean.map(r=>[r.place,r.flownFromS,r.markPx,r.shipPx]),skippedBecauseStruckOrNearAGap:skipped});
    const lifts=[];for(const [place,t,midway] of [['open ground, lifted at once',null,true],['open ground, lifted after arriving',null,false],['canyon 12 s, lifted at once',12,true]]){
      await stage(t);await hand.down(1,190,600);await hand.move(1,250,560);if(!midway){await q.adv(2);await q.frames();}const m0=await px(),a=await q.S();await hand.up(1);const m1=await px();await wait(700);await q.adv(2);await q.frames();const m2=await px(),c=await q.S();await q.adv(2);await q.frames();const m3=await px(),d=await q.S();
      lifts.push({place,markOnLiftPx:f(dist(m0,m1)),markNext2sPx:f(dist(m1,m2)),markThenPx:f(dist(m2,m3)),targetMoved:[f(c.tx-a.tx),f(c.ta-a.ta)],shipToTargetM:[f(c.x-c.tx),f(c.a-c.ta)],shipLater2sM:[f(d.x-c.x),f(d.a-c.a)],shipMovedIfArrivedM:midway?null:[f(c.x-a.x),f(c.a-a.a)]});}
    say('F2',view+': lifting the finger leaves the mark where it is, and the ship goes to it and stays (mark within 4 px, ship within 0.5 m)',lifts.every(l=>l.markOnLiftPx<=4&&l.markNext2sPx<=4&&l.markThenPx<=4&&!l.targetMoved[0]&&!l.targetMoved[1]&&l.shipToTargetM.every(v=>Math.abs(v)<.5)&&l.shipLater2sM.every(v=>Math.abs(v)<.5)&&(!l.shipMovedIfArrivedM||l.shipMovedIfArrivedM.every(v=>Math.abs(v)<.5))),lifts);
  }
  // other sizes of picture
  const other=[];for(const [w,h] of [[375,667],[430,932],[844,390]]){const z=q;await q.load();await size(w,h);await q.tap('#start');for(const [dx,dy] of [[30,-20],[-40,15]]){await stage(null,90,z);const m0=await px(z);await z.hand.down(1,w/2,h*.7);await z.hand.move(1,w/2+dx,h*.7+dy);const m1=await px(z);await z.hand.up(1);other.push({size:w+'x'+h,finger:[dx,dy],mark:[f(m1[0]-m0[0]),f(m1[1]-m0[1])]});}}
  await size(390,844);await q.load();await q.tap('#start');
  say('F1','the same at 375x667, 430x932 and 844x390 (within 5 px)',other.every(r=>dist(r.mark,r.finger)<=5),other);
  await p.evaluate(()=>__quiet(false));await setView('LEVEL');
});
await section('F3',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  for(const view of ['LEVEL','HIGH']){ await setView(view);await stage(null);const at=async()=>({m:await px(),...await q.S()});let a=await at();await hand.down(1,195,600);
    const go=async(x,y)=>{await hand.drag(1,x,y,4);await q.adv(1.5);await q.frames();return at();};
    const r=await go(255,600),l=await go(135,600),mid=await go(195,600),u=await go(195,540),d=await go(195,640);await hand.up(1);
    say('F3',view+': right goes right, left goes left, up climbs, down dives, for mark and ship',r.m[0]>a.m[0]&&r.x>a.x&&l.m[0]<a.m[0]&&l.x<a.x&&u.m[1]<mid.m[1]&&u.a>mid.a&&d.m[1]>u.m[1]&&d.a<u.a,{markX:[a.m[0],r.m[0],l.m[0]].map(f),shipX:[a.x,r.x,l.x].map(f),markY:[mid.m[1],u.m[1],d.m[1]].map(f),height:[mid.a,u.a,d.a].map(f)}); }
  await p.evaluate(()=>__quiet(false));await setView('LEVEL');
  const rows=[];
  for(const [w,h] of SIZES){ const z=q;await q.load();await size(w,h);await q.tap('#start');const cx=w/2,cy=h*.65;
    for(const view of ['LEVEL','HIGH']){ await setView(view,z);
      const dirs={left:[-900,cy],right:[w+900,cy],up:[cx,-900],down:[cx,h+900],upright:[w+900,-900],upleft:[-900,-900],downleft:[-900,h+900],downright:[w+900,h+900]};
      for(const t0 of [0,14]) for(const [name,[x,y]] of Object.entries(dirs)){ await flight(t0,true,z);await z.hand.down(1,cx,cy);await z.hand.drag(1,x,y,4);
        const r=await z.p.evaluate(()=>{let off=0,rock=0,markOff=0,worst=null,n=0,mm=1e9,hull0=__game.hull;const c=document.getElementById('gl'),W=c.clientWidth,H=c.clientHeight;__adv(2.5,()=>{const h=__game.hero;if(!h.alive)return false;const bx=__shipBox(),m=__aim.px(),mg=Math.min(m[0],W-m[0],m[1],H-m[1])-23;n++;mm=Math.min(mm,mg);if(!(mg>=-.5))markOff++;if(!bx.on){off++;worst=bx;}rock=Math.max(rock,bx.rock);});return {frames:n,shipOff:off,markOff,markMarginPx:+mm.toFixed(1),worst,rockM:rock,alive:__game.hero.alive,hullLost:hull0-__game.hull};});
        await z.hand.up(1);rows.push({size:w+'x'+h,view,at:t0,name,...r});console.log('#   F3 '+JSON.stringify(rows.at(-1))); } }
  }
  await size(390,844);await q.load();await q.tap('#start');
  for(const size of ['375x667','393x852','430x932','844x390']){const v=rows.filter(r=>r.size===size),sum=k=>v.reduce((s,r)=>s+r[k],0);
    say('F3',size+': drags off every edge, both views: whole ship and whole ring on the screen in every frame',!sum('shipOff')&&!sum('markOff'),{drags:v.length,frames:sum('frames'),shipOffFrames:sum('shipOff'),ringOffFrames:sum('markOff'),leastRingMarginPx:Math.min(...v.map(r=>r.markMarginPx)),first:v.filter(r=>r.shipOff||r.markOff).slice(0,4).map(r=>[r.view,r.at,r.name,r.shipOff,r.markOff,r.worst])});
    say('F3',size+': and the ship stays inside the canyon (no point more than 0.5 m into rock)',v.every(r=>r.rockM<=.5),{maxIntoRockM:Math.max(...v.map(r=>r.rockM)),first:v.filter(r=>r.rockM>.5).slice(0,4).map(r=>[r.view,r.at,r.name,r.rockM,r.hullLost,r.alive])}); }
});
await section('F4',async()=>{const q=await shared(),{hand}=q;if((await q.S()).title)await q.tap('#start');const rows=[];
  for(const [x,y] of [[330,620],[40,620],[195,120],[370,830],[120,590]]){await quiet();await hand.down(1,150,600);await settle();await hand.down(2,x,y);await settle();const held=await q.adv(1.2),held2=await q.adv(1.5);await hand.up(2);await settle();
    const t=await q.p.evaluate(()=>{const t0=__game.t;let at=null;__adv(2,()=>{if(at===null&&Math.abs(__game.hero.roll)<10)at=__game.t-t0;});return at;});await hand.up(1);rows.push({second:[x,y],rollHeld:f(held.roll),after2s7:f(held2.roll),levelAfterS:t===null?null:f(t)});}
  const side=[];for(const [x,y] of [[300,620],[40,500]]){await flight(0);await q.p.evaluate(()=>{__game.encI=99;});await q.adv(1);await hand.down(1,150,600);await settle();
    const state=()=>q.p.evaluate(()=>({hull:__game.hull,shield:__game.shield,parts:{...__game.parts},tx:__game.hero.tx,x:__game.hero.x,a:__game.hero.a}));const before=await state();await hand.down(2,x,y);await settle();await q.adv(1.5);
    const v=await q.p.evaluate(()=>{const v=[];__adv(3,()=>{__game.encI=99;const h=__game.hero;v.push([h.x,h.tx,h.roll,h.a]);});const rg=i=>+(Math.max(...v.map(r=>r[i]))-Math.min(...v.map(r=>r[i]))).toFixed(3);return {frames:v.length,x:rg(0),tx:rg(1),roll:rg(2),heightChange:rg(3)};});
    const after=await state();await hand.all();side.push({second:[x,y],heightAtStartM:f(before.a),...v,sidewaysSinceSecondFingerM:f(after.tx-before.tx),hull:[before.hull,after.hull],shield:[before.shield,after.shield],parts:[before.parts,after.parts]});}
  say('F4','held on its side from cruise height with still fingers, 3 s: no sideways drift, no wobble, nothing hit, wings and hull unchanged',side.every(r=>r.frames>=170&&r.x<.3&&r.tx<.05&&Math.abs(r.sidewaysSinceSecondFingerM)<.3&&r.roll<2&&r.hull[0]===r.hull[1]&&r.shield[0]===r.shield[1]&&JSON.stringify(r.parts[0])===JSON.stringify(r.parts[1])),side);
  say('F4','a second finger anywhere rolls the ship onto its side for as long as it is held',rows.every(r=>Math.abs(r.rollHeld)>=75&&Math.abs(r.after2s7)>=75),rows.map(r=>[r.second,r.rollHeld,r.after2s7]));
  say('F4','lifting it levels the ship (under 10 degrees) within a second',rows.every(r=>r.levelAfterS!==null&&r.levelAfterS<=1),rows.map(r=>[r.second,r.levelAfterS]));
});
await section('F5',async()=>{const q=await shared(),{hand}=q;if((await q.S()).title)await q.tap('#start');
  const POS={1:[120,620],2:[300,640],3:[200,300]};const bad=[],rows=[];
  const orders=[];const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
  for(const ups of perm([1,2]))orders.push({downs:[1,2],ups});for(const ups of perm([1,2,3]))orders.push({downs:[1,2,3],ups});
  // The rule: the finger down longest steers; roll on while two or more are down; a third changes nothing while two others are down; nothing ever jumps.
  for(const o of orders){ await quiet();
    // climb first: on its side near the ground the lower wing strikes and the strike moves the ship, which is not a finger's doing
    await hand.down(1,150,800);await hand.drag(1,150,300,6);await hand.up(1);await q.adv(3);const tag=o.downs.join('')+' down, '+o.ups.join('')+' up',pos=Object.fromEntries(Object.entries(POS).map(([k,v])=>[k,[...v]])),on=[];
    const step=async(what,fn)=>{await q.frames();const a=await q.S();await fn();await q.frames();const c=await q.S(),jump=[f(c.tx-a.tx),f(c.ta-a.ta)];rows.push([tag,what,jump,c.edge,c.firing]);
      // a ship on its side is lifted a little to keep its wing off the ground and settles back: height changes while rolled are not counted
      if(Math.abs(c.tx-a.tx)>.05||(Math.abs(c.ta-a.ta)>.05&&!(a.edge||c.edge)))bad.push({k:'jump',tag,what,jump});return {a,c};};
    const roll=async what=>{const s=await q.S();if((on.length>=2)!==(s.edge!==0))bad.push({k:'roll',tag,what,fingers:on.length,edge:s.edge});};
    const moves=async label=>{for(const [i,id] of on.entries()){const a=await q.S(),dx=i?-30:30;pos[id]=[pos[id][0]+dx,pos[id][1]];await hand.move(id,...pos[id]);await q.frames();const c=await q.S(),d=f(c.tx-a.tx);
      if(i===0&&!(d>.5))bad.push({k:'steer',tag,what:label,finger:id,moved:d});if(i>0&&Math.abs(d)>.05)bad.push({k:'other',tag,what:label,finger:id,place:i+1,moved:d});}};
    for(const id of o.downs){const e0=(await q.S()).edge;on.push(id);await step(id+' down',()=>hand.down(id,...pos[id]));await roll(id+' down');if(on.length===3&&(await q.S()).edge!==e0)bad.push({k:'third',tag,what:id+' down'});await moves(id+' down');}
    for(const id of o.ups){const e0=(await q.S()).edge,place=on.indexOf(id);on.splice(place,1);await step(id+' up',()=>hand.up(id));await roll(id+' up');if(on.length===2&&place===2&&(await q.S()).edge!==e0)bad.push({k:'third',tag,what:id+' up'});await moves('after '+id+' up');}
  }
  const of=k=>bad.filter(x=>x.k===k).map(({k,...x})=>x),show=k=>({count:of(k).length,first:of(k).slice(0,5)});
  say('F5','every order of two and three fingers down and up: the ship never jumps when one goes down or comes up',!of('jump').length,{orders:orders.length,events:rows.length,...show('jump')});
  say('F5','the finger that has been down longest steers',!of('steer').length,show('steer'));
  say('F5','the other fingers do not steer',!of('other').length,show('other'));
  say('F5','roll is on exactly while two or more fingers are down',!of('roll').length,show('roll'));
  say('F5','a third finger coming or going changes nothing while two others are down',!of('third').length,show('third'));
});
await section('F9',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  const set=async g=>{await flight(0,false,q);await q.tap('#pause');await q.tap(`[data-guns=${g}]`);await q.tap('#resume');};
  const shots=async(sec=1.2)=>{await q.frames();const a=(await q.S()).fired;await p.evaluate(s=>__adv(s),sec);return (await q.S()).fired-a;};
  const cases={'one finger':async()=>{await hand.down(1,150,600);},
    'the second finger alone, after the first lifted':async()=>{await hand.down(1,150,600);await hand.down(2,300,600);await hand.up(1);},
    'the first finger alone, after the second lifted':async()=>{await hand.down(1,150,600);await hand.down(2,300,600);await hand.up(2);},
    'two fingers':async()=>{await hand.down(1,150,600);await hand.down(2,300,600);},
    'the third finger alone, after two lifted':async()=>{await hand.down(1,150,600);await hand.down(2,300,600);await hand.down(3,200,300);await hand.up(1);await hand.up(2);}};
  const res={};for(const g of ['always','lock']){await set(g);res[g]={};
    for(const [name,fn] of Object.entries(cases)){await quiet();await fn();res[g][name]=await shots();await hand.all();}
    await quiet();res[g]['no finger']=await shots();await hand.down(1,150,600);await hand.cancel();res[g]['after a cancel']=await shots();
    const pb=await q.centre('#pause');await quiet();await hand.down(1,pb[0],pb[1]);await hand.drag(1,200,500,3);res[g]['a finger that started on the pause button']=await shots();await hand.all();if((await q.S()).panel)await q.tap('#resume');}
  const armed=Object.keys(cases),silent=['no finger','after a cancel','a finger that started on the pause button'];
  say('F9','ALWAYS: whichever finger is on the picture, the guns fire',armed.every(k=>res.always[k]>0),res.always);
  say('F9','with no finger on the picture they are silent (both settings)',['always','lock'].every(g=>silent.every(k=>res[g][k]===0)),{always:silent.map(k=>[k,res.always[k]]),lock:silent.map(k=>[k,res.lock[k]])});
  // ON LOCK.  Nothing held means no scout and no rock: the flight is climbed high over the open ground first, with the finger itself.
  await set('lock');const high=[];for(const second of [false,true]){await quiet();await hand.down(1,150,800);if(second)await hand.down(2,300,800);await hand.drag(1,150,100,6);if(second)await hand.up(1);await p.evaluate(()=>__adv(3));const s=await q.S(),n=await shots(1.5),hunt=await p.evaluate(()=>!!(__game.lk&&(__game.lk.e||__game.lk.rock)));high.push({finger:second?'the second, alone':'the first',heightM:f(s.a),shots:n,bracketsHold:hunt});await hand.all();}
  say('F9','ON LOCK: silent while the brackets hold nothing and no rock is in the way (high over open ground)',high.every(h=>h.shots===0&&!h.bracketsHold),{high,lowOverTheSameGround:res.lock['one finger']});
  const held=[];for(const second of [false,true]){await flight(0,false,q);await hand.down(1,150,600);if(second){await hand.down(2,300,600);await hand.up(1);}
    held.push(await p.evaluate(()=>{const r={framesHeld:0,shotsHeld:0,framesNotHeld:0,shotsNotHeld:0};__game.auto=true;let last=__game.fired;__adv(45,()=>{__game.inv=9;const d=__game.fired-last;last=__game.fired;if(__game.lk&&(__game.lk.e||__game.lk.rock)){r.framesHeld++;r.shotsHeld+=d;}else{r.framesNotHeld++;r.shotsNotHeld+=d;}});__game.auto=false;return r;}));await hand.all();}
  say('F9','ON LOCK: fires while the brackets hold a target, with the first finger or the second alone',held.every(h=>h.framesHeld>0&&h.shotsHeld>0),{firstFinger:held[0],secondAlone:held[1]});
  await set('always');
});
await section('F5 F9 after buttons',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  // what the fingers still on the glass do now.  n of them; the oldest is finger 1.
  const look=async n=>{const a=await q.S();await p.evaluate(()=>__quiet(true));await q.frames();const s0=await q.S();await hand.move(1,hand.F.get(1)[0]+30,hand.F.get(1)[1]);await q.frames();const s1=await q.S();await p.evaluate(()=>__adv(1));const s2=await q.S();
    const r={oldestSteers:f(s1.tx-s0.tx),roll:s1.edge!==0,shots:s2.fired-s1.fired};r.ok=r.oldestSteers>.5&&r.roll===(n>=2)&&r.shots>0;
    if(n>=2){await hand.up(1);await q.frames();const c=await q.S();await hand.move(2,hand.F.get(2)[0]-30,hand.F.get(2)[1]);await q.frames();const d=await q.S();r.afterFirstLifts={roll:c.edge!==0,jump:f(c.tx-s2.tx),secondSteers:f(d.tx-c.tx)};r.ok=r.ok&&c.edge===0&&Math.abs(c.tx-s2.tx)<.05&&d.tx-c.tx<-.5;}
    await hand.all();return r;};
  for(const how of ['RESUME','START AGAIN','FLY AGAIN']){const res=[];for(const n of [1,2]){ let flew=true;
      if(how!=='FLY AGAIN'){await quiet();for(let i=1;i<=n;i++)await hand.down(i,i===1?150:300,700);await q.frames();await q.tap('#pause',21+n);if(how==='RESUME')await q.tap('#resume',31+n);else await q.tap('#restart',41+n);}
      else{await flight(19,true,q);for(let i=1;i<=n;i++)await hand.down(i,i===1?150:300,700);await p.evaluate(()=>{const G=__game;for(let i=0;i<900&&G.hero.alive;i++){G.hero.tx=300;__simSkip(1/60);__aimCam();}__adv(8);});await wait(900);await q.tap('#again',51+n);}
      const s=await q.S();flew=s.mode==='play'&&!s.paused&&!s.card&&!s.panel;res.push({fingers:n,flying:flew,...await look(n)});await p.evaluate(()=>__quiet(false));}
    say('F5','fingers still on the picture keep their places straight after '+how+' (steering and roll)',res.every(r=>r.flying&&r.oldestSteers>.5&&r.roll===(r.fingers>=2)&&(!r.afterFirstLifts||!r.afterFirstLifts.roll&&Math.abs(r.afterFirstLifts.jump)<.05&&r.afterFirstLifts.secondSteers<-.5)),res);
    say('F9','and they arm the guns straight after '+how,res.every(r=>r.flying&&r.shots>0),res.map(r=>[r.fingers,r.shots]));}
});
await section('F6',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  await quiet();await hand.down(1,150,600);await settle();await ev(q);let a=await q.S();await hand.cancel();await settle();let c=await q.S(),e=await ev(q);
  await hand.down(2,200,500);await settle();const n1=await q.S();await hand.drag(2,240,500);await settle();const n2=await q.S();await hand.up(2);
  say('F6','pointercancel of the only finger counts as a lift, and the next finger flies as usual',e.some(x=>x.t==='pointercancel')&&!c.firing&&c.edge===0&&c.tx===a.tx&&n1.edge===0&&n1.tx===c.tx&&n2.tx>n1.tx,{cancelSeen:e.filter(x=>x.t==='pointercancel').length,after:{firing:c.firing,edge:c.edge},next:{edge:n1.edge,moved:f(n2.tx-n1.tx)}});
  await quiet();await hand.down(1,150,600);await hand.down(2,300,600);await settle();await ev(q);a=await q.S();await hand.cancel();await settle();c=await q.S();e=await ev(q);await hand.down(3,200,500);await settle();const n3=await q.S();await hand.up(3);
  say('F6','pointercancel of two fingers ends roll and fire, no jump, and nothing is left held',!c.firing&&c.edge===0&&c.tx===a.tx&&c.ta===a.ta&&n3.edge===0,{cancels:e.filter(x=>x.t==='pointercancel').length,after:{firing:c.firing,edge:c.edge},newFingerEdge:n3.edge});
  const res=[];for(const which of [0,1]){await quiet();await ev(q);await hand.down(1,150,600);await settle();await hand.down(2,300,600);await settle();const ids=(await ev(q)).filter(x=>x.t==='pointerdown').map(x=>x.id);
    await p.evaluate(id=>document.getElementById('gl').dispatchEvent(new PointerEvent('pointercancel',{pointerId:id,pointerType:'touch',bubbles:true})),ids[which]);await settle();const c=await q.S(),left=which?1:2;const x0=hand.F.get(left);await hand.drag(left,x0[0]+30,x0[1]);await settle();const d=await q.S();await hand.cancel();res.push({cancelled:which?'second':'first',edge:c.edge,firing:c.firing,leftSteers:f(d.tx-c.tx)});}
  say('F6','one of two fingers cancelled (a made-up pointercancel: Chrome cannot cancel one real finger): roll ends, the other steers',res.every(r=>r.edge===0&&r.leftSteers>.5&&r.firing),res);
});
await section('F7',async()=>{const q=await shared(),{hand,p}=q;if((await q.S()).title)await q.tap('#start');
  await quiet();const pb=await q.centre('#pause');let a=await q.S();await hand.down(1,pb[0],pb[1]);await hand.drag(1,120,600,8);await settle();let c=await q.S();await hand.up(1);await settle();const d=await q.S();
  say('F7','a touch that starts on the pause button and is dragged away never steers',c.tx===a.tx&&c.ta===a.ta&&!c.firing&&c.edge===0,{dtx:f(c.tx-a.tx),dta:f(c.ta-a.ta),firing:c.firing,pausedAfterLift:d.paused});
  await quiet();await hand.down(9,300,500);await hand.drag(9,-600,500,3);await hand.up(9);await q.adv(1.5);await settle();a=await q.S();await hand.down(1,120,120);await hand.drag(1,pb[0],pb[1],8);await settle();const over=await q.S();await hand.drag(1,380,10,4);await settle();const past=await q.S();await hand.drag(1,pb[0],pb[1],4);await hand.up(1);await settle();c=await q.S();
  say('F7','a steering drag over (and ending on) the pause button does not pause, and keeps steering',!over.paused&&!c.paused&&!c.panel&&over.tx>a.tx&&past.tx>over.tx,{paused:c.paused,tx:[f(a.tx),f(over.tx),f(past.tx)]});
  await quiet();await hand.down(1,120,600);await hand.down(2,pb[0],pb[1]);await settle();const two=await q.S();await hand.drag(2,pb[0]-200,pb[1]+300,6);await settle();const two2=await q.S();await hand.all();
  const lifts=[];for(const id of ['#restart','#resume','#sound','[data-guns=lock]']){await flight(5,false,q);const at=await (async()=>{await q.tap('#pause');const c=await q.centre(id);await q.tap('#resume');return c;})();
    await hand.down(1,at[0],at[1]);await q.frames();await q.hide();await q.show();const a=await q.S(),label=await q.p.evaluate(()=>__shown('paused')&&[document.getElementById('sound').textContent,__game.guns].join());await hand.up(1);await wait(500);const c=await q.S(),l2=await q.p.evaluate(()=>[document.getElementById('sound').textContent,__game.guns].join());
    lifts.push({over:id,pausedFirst:a.panel,pressed:id==='#resume'?!c.panel:id==='#restart'?c.t<a.t-1:l2!==label,then:{panel:c.panel,t:[f(a.t),f(c.t)],settings:l2}});await q.p.evaluate(()=>localStorage.clear());await q.load();await q.tap('#start');}
  say('F7','a steering finger still down when the pause panel comes up, lifted over one of its buttons, presses nothing',lifts.every(l=>l.pausedFirst&&!l.pressed),lifts);
  say('F7','a second finger that starts on the pause button does not roll the ship',two.edge===0&&two2.edge===0,{edgeOnButton:two.edge,edgeAfterDrag:two2.edge,paused:two2.paused});
});
await section('F8',async()=>{const z=await open(b);const {p,c,hand}=z;
  // what can a gesture do at all in this browser?  Tried on a plain page first, so that a check without teeth is not counted.
  await p.goto('data:text/html,<meta name=viewport content="width=device-width,initial-scale=1"><body style="height:3000px;font-size:40px">'+'control words '.repeat(300));await wait(600);
  await hand.down(1,195,700);await hand.drag(1,195,300,10);await hand.up(1);await wait(900);const scrolled=await p.evaluate(()=>scrollY);await p.evaluate(()=>scrollTo(0,0));
  await c.send('Input.synthesizePinchGesture',{x:195,y:400,scaleFactor:2,gestureSourceType:'touch'});await wait(600);const zoomed=await p.evaluate(()=>visualViewport.scale);
  await hand.down(1,100,300);await wait(1500);await hand.up(1);await wait(300);const pressed=await p.evaluate(()=>String(getSelection()).length);
  await z.ctx.close();
  const q=await open(b);allErrs.push(q.errs);await q.load();{const {p,c,hand}=q;
  const look=()=>p.evaluate(()=>({scale:visualViewport.scale,sx:scrollX,sy:scrollY,ox:visualViewport.offsetLeft,oy:visualViewport.offsetTop,sel:String(getSelection()),menus:__ev.filter(e=>e.t==='contextmenu'&&!e.e.defaultPrevented).length,iw:innerWidth}));
  const rows=[];const gest=async(screen)=>{await c.send('Input.synthesizePinchGesture',{x:195,y:400,scaleFactor:2.5,gestureSourceType:'touch'});await c.send('Input.synthesizeTapGesture',{x:195,y:420,tapCount:screen==='flight'?2:1,gestureSourceType:'touch'});
    await hand.down(1,120,300);await hand.down(2,260,500);await hand.drag(1,40,150);await hand.drag(2,370,700);await hand.all();
    for(const [x,y] of [[195,300],[195,230],[40,40]]){await hand.down(3,x,y);await wait(1100);await hand.up(3);}
    for(const [x0,y0,x1,y1] of [[1,400,300,400],[389,400,90,400],[195,2,195,600],[195,842,195,200]]){await hand.down(4,x0,y0);await hand.drag(4,x1,y1,4);await hand.up(4);}
    await hand.tap(60,300);await hand.tap(60,300);await wait(600);rows.push({screen,...await look()});};
  const styles=()=>p.evaluate(()=>{const bad=[];for(const e of document.querySelectorAll('#wrap, #wrap *')){if(!__shown(e))continue;let ta=false;for(let a=e;a;a=a.parentElement)if(getComputedStyle(a).touchAction==='none')ta=true;const us=getComputedStyle(e).userSelect;if(!ta||us!=='none')bad.push([e.id||e.tagName,ta,us]);}
    for(const [x,y] of [[1,1],[innerWidth-2,innerHeight-2],[innerWidth/2,innerHeight/2]]){let e=document.elementFromPoint(x,y),ta=false;for(let a=e;a;a=a.parentElement)if(getComputedStyle(a).touchAction==='none')ta=true;if(!ta)bad.push(['at '+x+','+y,e&&e.tagName]);}return bad;});
  const st=[];st.push(['title',await styles()]);await gest('title');if((await q.S()).title)await q.tap('#start');await flight(0,false,q);st.push(['flight',await styles()]);await gest('flight');if(!(await q.S()).panel){await flight(0,false,q);await q.tap('#pause');}st.push(['pause',await styles()]);await gest('pause');
  if((await q.S()).panel)await q.tap('#resume');await p.evaluate(()=>{__go(0,true);__game.auto=true;__adv(120);});await wait(400);st.push(['card',await styles()]);await gest('card');
  say('F8','computed styles: every shown element has touch-action none above it and user-select none, on all four screens',st.every(s=>!s[1].length),st);
  say('F8','after drags across and in from the edges: no scroll (a drag does scroll a plain page here)',scrolled>100&&rows.every(r=>r.sx===0&&r.sy===0&&r.ox===0&&r.oy===0),{plainPageScrolledPx:scrolled,rows:rows.map(r=>[r.screen,r.sx,r.sy,r.scale,r.sel,r.menus])});
  const bad=rows.some(r=>r.scale!==1||r.sel||r.menus);
  if(zoomed>1.2&&pressed>0)say('F8','after pinch, double tap and long presses: no zoom, selection or menu',!bad,rows);
  else say('F8','pinch zoom, long press selection and the menu by gesture: the gestures do nothing even on a plain page here, so only the styles above count',bad?false:null,{plainPagePinchScale:zoomed,plainPageSelectedByLongPress:pressed});
  say('F8','the same on iPhone Safari (edge swipe back, callout, pinch despite the page)',null,'only headless Chrome on Linux is available here');}await q.ctx.close();
});

// ------------------------------------------------------------------ start, pause, switches
await section('P1',async()=>{const q=await open(b);allErrs.push(q.errs);const {p,hand}=q;await q.load(undefined,false);
  const at=await p.evaluate(()=>{const r=document.getElementById('start').getBoundingClientRect();return {label:document.getElementById('start').textContent,c:[r.x+r.width/2,r.y+r.height/2],ready:!!window.__ready};});
  const sent=[];for(const [x,y] of [at.c,[100,700],[360,36],at.c]){sent.push(hand.raw(x,y));await wait(150);}
  await p.waitForFunction('window.__ready===true',{timeout:300000,polling:200});await Promise.all(sent);await wait(1500);
  const r=await p.evaluate(()=>({mode:__game.mode,start:document.getElementById('start').textContent,fired:__game.fired,score:__game.score,taps:__ev.filter(e=>e.t==='pointerdown').map(e=>({madeBeforeReady:__readyAt===null||e.at<__readyAt,on:e.on,label:e.label}))}));
  say('P1','the start screen says LOADING, then a start button',at.label==='LOADING'&&!at.ready&&r.start!=='LOADING',{first:at.label,then:r.start});
  const early=r.taps.filter(x=>x.label==='LOADING'),late=r.taps.length-early.length;
  // a tap on a button that already says TAP TO LAUNCH may start the flight, so the flight must be unstarted only if no tap landed on it then
  const liveStart=r.taps.some(x=>x.label!=='LOADING'&&x.on==='start');
  say('P1','taps made while it says LOADING start, pause and hit nothing',early.length===0?null:r.fired===0&&r.score===0&&(r.mode==='title'||liveStart),{mode:r.mode,fired:r.fired,whileLoading:early.length,afterTheButtonWentLive:late,taps:r.taps});
  await q.load();await hand.tap(100,200);await hand.tap(360,36);await hand.down(1,100,700);await hand.drag(1,300,400);await hand.up(1);await wait(800);let s=await q.S();
  say('P1','taps and drags on the title, off the button, start nothing',s.mode==='title'&&s.fired===0&&!s.paused,{mode:s.mode,fired:s.fired,paused:s.paused});
  await q.tap('#start');await wait(1000);const a=await q.S();await wait(1000);s=await q.S();
  say('P1','one tap starts the flight',a.mode==='play'&&!a.title&&!a.paused&&s.t>a.t,{mode:a.mode,t:[f(a.t),f(s.t)]});
  for(const id of ['#raised','#toBoss']){const n0=q.errs.length;await q.load();if(!await q.centre(id)){say('A1','old view button '+id+' throws no error',null,'not shown on the title screen (only with #dev)');continue;}await q.tap(id);await wait(2500);say('A1','old view button '+id+' throws no error',q.errs.length===n0,{errors:q.errs.slice(n0,n0+3),mode:(await q.S()).mode});}
  await q.ctx.close();
});
const fightState=()=>g.p.evaluate(()=>{for(let at=4;at<70;at+=1){__go(at,true);const G=__game;for(let i=0;i<120;i++){__simSkip(1/60);__aimCam();if(G.mode!=='play')break;if(G.fo.length&&G.sh.length&&(G.fs.length||G.es.length)){G.firing=true;return {at,foes:G.fo.length,mine:G.sh.length,theirs:G.fs.length+G.es.length};}}}return null;});
await section('P2',async()=>{const q=await shared(),{p,hand,c}=q;if((await q.S()).title)await q.tap('#start');await flight(0);
  const fight=await fightState();await p.evaluate(()=>{const G=__game;window.__at={};addEventListener('pointerup',e=>{if(e.target.closest&&e.target.closest('#pause'))__at.down=G.t;},true);addEventListener('pointerdown',e=>{if(e.target.closest('#resume'))__at.resume=__dump();},true);addEventListener('click',e=>{if(e.target.closest('#pause'))__at.paused={t:G.t,p:G.paused};},false);});
  await q.tap('#pause');await wait(600);const d0=await p.evaluate(()=>__dump()),pic0=await p.screenshot({encoding:'base64'}),at=await p.evaluate(()=>__at);await wait(2000);const d1=await p.evaluate(()=>__dump()),pic1=await p.screenshot({encoding:'base64'});
  const s=await q.S();const diff=(x,y)=>{const A=JSON.parse(x),B=JSON.parse(y);return Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k]));};
  if(OUT){fs.writeFileSync(OUT+'/paused0.png',Buffer.from(pic0,'base64'));fs.writeFileSync(OUT+'/paused1.png',Buffer.from(pic1,'base64'));}
  say('P2','the pause button stops everything within a frame and shows the panel',s.paused&&s.panel&&at.down!==undefined&&JSON.parse(d0).t-at.down<=.11,{fight,gameSecondsFromReleaseToStop:f(JSON.parse(d0).t-at.down),panel:s.panel});
  say('P2','2 s paused in mid-fight: no field of the game state changes (ship, enemies, shots, clock, score)',!!fight&&diff(d0,d1).length===0,{fight,changed:diff(d0,d1)});
  say('P2','2 s paused: the picture on screen does not change',pic0===pic1,{bytes:[pic0.length,pic1.length]});
  await hand.down(1,100,600);await hand.drag(1,300,300);await hand.up(1);await hand.tap(195,800);await wait(400);say('P2','dragging on the pause screen moves nothing',diff(d1,await p.evaluate(()=>__dump())).filter(k=>k!=='edge').length===0,{changed:diff(d1,await p.evaluate(()=>__dump()))});
  const before=await p.evaluate(()=>__dump());await q.tap('#resume');const at2=await p.evaluate(()=>__at.resume);await wait(900);const s2=await q.S();
  say('P2','RESUME carries on from exactly there',diff(before,at2).length===0&&!s2.paused&&!s2.panel&&s2.t>JSON.parse(before).t&&s2.t-JSON.parse(before).t<1.5,{changedAtTheTapOfResume:diff(before,at2),t:[f(JSON.parse(before).t),f(s2.t)]});
  // a finger held over a pause and moved while paused
  await quiet();await hand.down(1,120,600);await settle();await q.hide();await q.show();await hand.drag(1,300,450);await settle();const a=await q.S();await q.tap('#resume',91);await wait(500);const r=await q.S();await hand.drag(1,330,450);await settle();const r2=await q.S();await hand.all();
  say('P2','a finger held through a pause and moved while paused: the ship does not jump on RESUME',r.tx===a.tx&&r.ta===a.ta,{tx:[f(a.tx),f(r.tx),f(r2.tx)],ta:[f(a.ta),f(r.ta)],resumedBySecondFinger:!r.paused});
  await quiet();await hand.down(1,120,600);await hand.down(2,300,600);await settle();await q.hide();await q.show();await hand.all();await q.tap('#resume');await settle();const k=await q.S();
  say('P2','two fingers lifted while paused: no roll and no fire left stuck after RESUME',k.edge===0&&!k.firing,{edge:k.edge,firing:k.firing});
});
await section('P3',async()=>{const q=await shared(),{p,hand}=q;const dbl=async(sel)=>{const [x,y]=await q.centre(sel);await hand.tap(x,y);await wait(70);await hand.tap(x,y);await wait(600);};
  const sound=()=>p.$eval('#sound',e=>e.textContent),guns=()=>p.evaluate(()=>[__game.guns,document.querySelector('[data-guns][aria-checked=true]').dataset.guns]);
  await q.load();await p.evaluate(()=>localStorage.clear());await q.load();
  // P3 is about taps: the ship is held on the open ground at the start, so that nothing can end the flight between them (holds through restarts)
  await p.evaluate(()=>{const G=__game;window.__near=()=>{if(G.mode==='play'&&G.scroll-G.s0>5){G.scroll=G.s0+5;G.fo.length=0;}};const f=()=>{__near();requestAnimationFrame(f);};f();});
  await dbl('#start');let s=await q.S();say('P3','START double tapped: one flight, running',s.mode==='play'&&!s.paused&&!s.title,{mode:s.mode,paused:s.paused,t:f(s.t)});
  await flight(0);await q.tap('#pause');s=await q.S();say('P3','pause: one tap',s.paused&&s.panel,{paused:s.paused});await q.tap('#resume');s=await q.S();say('P3','RESUME: one tap',!s.paused&&!s.panel,{paused:s.paused});
  await dbl('#pause');s=await q.S();say('P3','pause double tapped: paused once, panel shown',s.paused&&s.panel,{paused:s.paused,panel:s.panel});
  const r=[await sound()];await q.tap('#sound');r.push(await sound());await q.tap('#sound');r.push(await sound());await dbl('#sound');r.push(await sound());
  say('P3','SOUND: one tap flips it, a double tap leaves it unchanged',r[0]!==r[1]&&r[0]===r[2]&&r[2]===r[3],r);
  await q.tap('[data-guns=lock]');const g1=await guns();await q.tap('[data-guns=always]');const g2=await guns();await dbl('[data-guns=lock]');const g3=await guns();
  say('P3','GUNS: one tap chooses, a double tap ends the same',g1.join()==='lock,lock'&&g2.join()==='always,always'&&g3.join()==='lock,lock',[g1,g2,g3]);await q.tap('[data-guns=always]');
  await dbl('#resume');s=await q.S();say('P3','RESUME double tapped: flying',!s.paused&&s.mode==='play',{paused:s.paused,mode:s.mode});
  await p.evaluate(()=>__adv(8,()=>__near()));await q.tap('#pause');await dbl('#restart');s=await q.S();say('P3','START AGAIN double tapped: one clean start, running',s.mode==='play'&&!s.paused&&!s.panel&&s.t<2&&s.score===0&&s.hull===4,{t:f(s.t),score:s.score,paused:s.paused});
  await flight(0);await q.tap('#pause');await q.tap('#restart');s=await q.S();say('P3','START AGAIN: one tap',s.mode==='play'&&!s.paused&&s.t<2,{t:f(s.t)});
  const toCard=async()=>{await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(300);};
  await toCard();await q.tap('#again');s=await q.S();say('P3','FLY AGAIN: one tap',s.mode==='play'&&!s.card&&s.t<2,{mode:s.mode,t:f(s.t)});
  await toCard();await dbl('#again');s=await q.S();say('P3','FLY AGAIN double tapped: one flight, running, not paused',s.mode==='play'&&!s.card&&!s.paused&&s.t<2,{mode:s.mode,paused:s.paused,t:f(s.t)});
  // the other thumb: a finger is steering, the second one taps pause
  await flight(0);const [x,y]=await q.centre('#pause');await hand.down(1,120,600);await settle();await hand.tap(x,y,2);await wait(600);s=await q.S();await hand.all();await settle();
  say('P3','pause answers one tap from a second finger while the first is still steering',s.paused&&s.panel,{paused:s.paused,panel:s.panel,edgeAtTap:s.edge,pausedAfterLifting:(await q.S()).paused});
  // and on the pause screen and the card with another finger resting on the glass
  await flight(0);await q.tap('#pause');await hand.down(1,30,800);await settle();await q.tap('#resume',2);await wait(500);s=await q.S();await hand.all();
  say('P3','RESUME answers a tap while another finger rests on the screen',!s.paused,{paused:s.paused});
  await toCard();await hand.down(1,30,800);await settle();await q.tap('#again',2);await wait(500);s=await q.S();await hand.all();
  say('P3','FLY AGAIN answers a tap while another finger rests on the screen',s.mode==='play'&&!s.card,{mode:s.mode});
});
await section('P4',async()=>{const q=await shared(),{p,hand}=q;await q.load();await p.evaluate(()=>localStorage.clear());await q.load();
  const G=()=>p.evaluate(()=>({g:__game.guns,shown:document.querySelector('[data-guns][aria-checked=true]').dataset.guns,n:document.querySelectorAll('[data-guns][aria-checked=true]').length,stored:localStorage.getItem('peregrine.guns')}));
  const is=(r,v)=>r.g===v&&r.shown===v&&r.n===1;await q.tap('#start');
  const shots=async()=>{await quiet();await hand.down(1,195,600);await wait(300);const n0=(await q.S()).fired;await p.evaluate(()=>__adv(1.5));const n1=(await q.S()).fired;await hand.up(1);return n1-n0;};
  const a=await shots();await q.tap('#pause');await q.tap('[data-guns=lock]');const l=await G();await q.tap('#resume');await quiet();await hand.down(1,195,800);await hand.drag(1,195,100,6);await p.evaluate(()=>__adv(3));const height=f((await q.S()).a),n0=(await q.S()).fired;await p.evaluate(()=>__adv(.8));const n1=(await q.S()).fired;await hand.up(1);
  await p.evaluate(()=>__quiet(false));say('P4','mid-flight ON LOCK takes hold at once and is shown as chosen (high over open ground, nothing in sight or in the way: no shots)',is(l,'lock')&&a>0&&n1===n0,{firedAlwaysIn1s5:a,firedOnLockNoTarget:n1-n0,heightM:height,state:l});
  await q.tap('#pause');await q.tap('#restart');const r=await G();say('P4','the choice survives START AGAIN',is(r,'lock'),r);
  await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(300);await q.tap('#again');const r2=await G();say('P4','the choice survives FLY AGAIN',is(r2,'lock'),r2);
  await q.load();const r3=await G();say('P4','the choice survives a reload',is(r3,'lock'),r3);
  await q.tap('#start');await q.tap('#pause');await q.tap('[data-guns=always]');await q.load();const r4=await G();say('P4','and back to ALWAYS survives a reload',is(r4,'always'),r4);
});
await section('P5',async()=>{const q=await shared(),{p,hand}=q;await q.load();await q.tap('#start');
  const loud=async(ms=1500)=>{let m=0,st=null;const end=Date.now()+ms;do{const a=await p.evaluate(()=>__audio());m=Math.max(m,...a.map(x=>x.rms),0);st=a.map(x=>x.state);await wait(60);}while(Date.now()<end);return {peakRms:m,contexts:st};};
  await flight(0);await hand.down(1,195,600);const on=await loud(2500);await hand.up(1);
  await q.tap('#pause');await q.tap('#sound');const label=await p.$eval('#sound',e=>e.textContent);await q.tap('#resume');await hand.down(1,195,600);const off=await loud(2500);await hand.up(1);
  say('P5','SOUND: ON makes sound, SOUND: OFF silences music and effects (measured at the audio output)',on.peakRms>.005&&off.peakRms<.0005&&/OFF/.test(label),{on,off,label});
  await q.tap('#pause');await q.tap('#restart');await hand.down(1,195,600);const after=await loud(2000);await hand.up(1);const l2=await p.$eval('#sound',e=>e.textContent);
  say('P5','it stays off through START AGAIN',after.peakRms<.0005&&/OFF/.test(l2),{after,label:l2});
  await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(300);const card=await loud(1200);await q.tap('#again');await hand.down(1,195,600);const ag=await loud(1500);await hand.up(1);
  say('P5','and through the end card and FLY AGAIN',card.peakRms<.0005&&ag.peakRms<.0005,{card,again:ag});
  await q.tap('#pause');await q.tap('#sound');await q.tap('#resume');const back=await loud(2500);say('P5','SOUND back on is heard again',back.peakRms>.005,back);
  say('P5','what a person hears from a real phone speaker',null,'headless: only the signal at the audio output was measured');
});
// ---- P7: the VIEW switch
await section('P7',async()=>{const q=await shared(),{p,hand}=q;await q.load();await p.evaluate(()=>localStorage.clear());await q.load();await q.tap('#start');
  const s0=await viewState();say('P7','with nothing stored: one choice shown, and it is the one in force',isView(s0,'LEVEL'),s0);
  const camOf={};
  for(const v of ['HIGH','LEVEL']){ await flight(0);await q.tap('#pause');const before=await viewState(),pic0=await p.screenshot({encoding:'base64'});await q.tap(`[data-look=${v}]`);const now=await viewState(),pic1=await p.screenshot({encoding:'base64'});camOf[v]=now.cam;
    say('P7',v+': one tap, shown as chosen and in force at once, behind the panel too',isView(now,v)&&now.stored===v&&pic0!==pic1&&now.cam.pitch+','+now.cam.up!==before.cam.pitch+','+before.cam.up&&(await q.S()).panel,{before,after:now,pictureChanged:pic0!==pic1});
    const same=r=>isView(r,v)&&Math.abs(r.cam.pitch-camOf[v].pitch)<1.5&&Math.abs(r.cam.fov-camOf[v].fov)<1;
    await q.tap('#resume');await wait(500);let r=await viewState();say('P7',v+' survives RESUME',same(r),r);
    await q.tap('#pause');await q.tap('#restart');await wait(500);r=await viewState();say('P7',v+' survives START AGAIN',same(r),r);
    const lost=await toLoss(q);await hand.all();await p.evaluate(()=>__adv(8));await wait(600);const card=await q.S();if(card.card)await q.tap('#again');await wait(500);r=await viewState();
    say('P7',v+' survives FLY AGAIN after losing the ship',lost.dead&&card.card&&same(r),{lost:lost.dead,why:lost.why,card:card.card,...r});
    await q.load();r=await viewState();await q.tap('#start');await wait(500);const r2=await viewState();say('P7',v+' survives a reload',r.look===v&&r.shown.join()===v&&same(r2),{title:r,flying:r2}); }
  // double taps
  const dbl=async sel=>{const [x,y]=await q.centre(sel);await hand.tap(x,y);await wait(70);await hand.tap(x,y);await wait(500);};
  await flight(0);await q.tap('#pause');const d=[];for(const v of ['HIGH','HIGH','LEVEL','LEVEL','HIGH','LEVEL']){await dbl(`[data-look=${v}]`);const r=await viewState();d.push({doubleTapped:v,look:r.look,view:r.view,shown:r.shown,ok:isView(r,v),panel:(await q.S()).panel});}
  say('P7','a fast double tap on one button ends as chosen',d.every(r=>r.ok&&r.panel),d);await q.tap('#resume');
  // another finger on the picture: steering when pause and VIEW are tapped, or put down on the panel
  const two=[];for(const v of ['HIGH','LEVEL']){await flight(0);await hand.down(1,120,600);await settle();await q.tap('#pause',2);await q.tap(`[data-look=${v}]`,3);const r=await viewState(),s=await q.S();await q.tap('#resume',4);const s2=await q.S();await hand.all();two.push({finger:'steering all along',to:v,ok:isView(r,v)&&s.panel&&!s2.paused,state:[r.look,r.view,r.shown]});
    await flight(0);await q.tap('#pause');await q.tap(`[data-look=${v==='HIGH'?'LEVEL':'HIGH'}]`);await hand.down(1,30,800);await settle();await q.tap(`[data-look=${v}]`,2);const r3=await viewState();await hand.all();two.push({finger:'resting on the panel',to:v,ok:isView(r3,v),state:[r3.look,r3.view,r3.shown]});await q.tap('#resume');}
  say('P7','a tap with another finger held on the screen works',two.every(r=>r.ok),two);
  // F7 on the new buttons
  const f7=[];await setView('LEVEL');await q.tap('#pause');let h=await q.centre('[data-look=HIGH]');await hand.down(1,h[0],h[1]);await hand.drag(1,h[0],h[1]+200,4);await hand.up(1);await wait(300);f7.push({how:'starts on HIGH, ends off it',look:(await viewState()).look});
  await hand.down(1,h[0],h[1]+200);await hand.drag(1,h[0],h[1],4);await hand.up(1);await wait(300);f7.push({how:'starts off, ends on HIGH',look:(await viewState()).look});await q.tap('#resume');
  await flight(0);await hand.down(1,h[0],h[1]);await q.frames();await q.hide();await q.show();const pnl=(await q.S()).panel;await hand.up(1);await wait(400);f7.push({how:'a steering finger lifted over HIGH after the panel came up under it',panelCameUp:pnl,look:(await viewState()).look});await q.tap('#resume');
  say('P7','the VIEW buttons answer only a tap that starts and ends on them',f7.every(r=>r.look==='LEVEL')&&pnl,f7);
  // the ship is where it was: pause, change the view, RESUME, against the same with no change
  const rec=()=>p.evaluate(()=>{const G=__game,v=window.__p7trace=[];const f=()=>{if(v.length>200)return;v.push({paused:G.paused,t:G.t,s:G.scroll-G.s0,x:G.hero.x,a:G.hero.a,tx:G.hero.tx,ta:G.hero.ta});requestAnimationFrame(f);};requestAnimationFrame(f);});
  const state=()=>p.evaluate(()=>{const G=__game,h=G.hero,c=__terrain.canyonAt(__terrain.TS()).c;return {s:G.scroll-G.s0,x:h.x,fromMiddle:h.x-c,a:h.a,tx:h.tx,ta:h.ta,t:G.t,alive:h.alive,hull:G.hull};});
  const run=async(from,t,where,change)=>{await setView(from);await flight(t,!!t);await p.evaluate(()=>{const G=__game;G.auto=false;G.encI=99;G.fo.length=0;G.inv=99;});
    const to={middle:[195,600],'far right':[1300,600],'far left':[-900,600],top:[195,-900],bottom:t?[195,690]:[195,1800]}[where];await hand.down(1,195,600);await hand.drag(1,...to,4);await hand.up(1);await p.evaluate(()=>__adv(1.2,()=>{__game.encI=99;__game.fo.length=0;}));
    if((await q.S()).mode!=='play'||!(await state()).alive){return {dead:true};}await q.tap('#pause');const P0=await state();if(change)await q.tap(`[data-look=${from==='LEVEL'?'HIGH':'LEVEL'}]`);const P1=await state(),mark=await px(),size=await p.evaluate(()=>[document.getElementById('gl').clientWidth,document.getElementById('gl').clientHeight]);
    await rec();await q.tap('#resume');await wait(250);const r=await p.evaluate(()=>{const v=__p7trace,i=v.findIndex((x,i)=>!x.paused&&i>0&&x.t>v[0].t);return {first:v[i],second:v[i+1]};});
    await p.evaluate(()=>__adv(1,()=>{__game.encI=99;__game.fo.length=0;__game.inv=99;}));await q.frames();const S=await state();return {P0,P1,first:r.first,second:r.second,S,markWhilePaused:mark,size};};
  const lostCases=[];const cont=[];for(const from of ['LEVEL','HIGH']) for(const [place,t,wheres] of [['open ground',0,['middle','far right','far left','top','bottom']],['canyon 12 s',12,['middle','far right','far left','top','bottom']],['canyon 10 s',10,['middle','far left']]]) for(const where of wheres){
    console.log('#   P7 case '+[from,place,where].join(', '));const ch=await run(from,t,where,true),no=await run(from,t,where,false);if(ch.dead||no.dead){lostCases.push([from,place,where]);continue;}const {P0,P1,first,S}=ch,dv=k=>f(first[k]-P0[k]);
    cont.push({from,place,where,pausedChange:['s','x','a','tx','ta'].map(k=>f(P1[k]-P0[k])),firstFrame:{ds:dv('s'),dx:dv('x'),da:dv('a'),dtx:dv('tx'),dta:dv('ta')},after1s:{x:f(S.x-P0.x),a:f(S.a-P0.a),tx:f(S.tx-P0.tx),ta:f(S.ta-P0.ta),flewOnM:f(S.s-P0.s)},sameWithNoChange:{x:f(no.S.x-no.P0.x),a:f(no.S.a-no.P0.a),tx:f(no.S.tx-no.P0.tx),ta:f(no.S.ta-no.P0.ta)},ringWhilePausedPx:ch.markWhilePaused.map(f),picture:ch.size,alive:S.alive}); }
  for(const r of cont)console.log('#   P7 '+JSON.stringify(r));
  if(lostCases.length)say('P7','continuity cases not judged: the ship flew into something while the case was being set up',null,lostCases);
  const brief=v=>v.slice(0,6).map(r=>[r.from,r.place,r.where,r.pausedChange,r.firstFrame,r.after1s,r.sameWithNoChange,r.ringWhilePausedPx]);
  let bad=cont.filter(r=>r.pausedChange.some(v=>Math.abs(v)>.01));say('P7','changing the view while paused moves neither ship nor target',!bad.length,{cases:cont.length,failed:bad.length,first:brief(bad)});
  bad=cont.filter(r=>!(r.firstFrame.ds>0&&r.firstFrame.ds<=14&&Math.abs(r.firstFrame.dx)<=.8&&Math.abs(r.firstFrame.da)<=.8));say('P7','after RESUME the first frame finds the ship where it was (along: one frame, at most 14 m; across and height: 0.8 m)',!bad.length,{cases:cont.length,failed:bad.length,worstM:[Math.max(...cont.map(r=>Math.abs(r.firstFrame.dx))),Math.max(...cont.map(r=>Math.abs(r.firstFrame.da)))],first:brief(bad)});
  // how far it is from a run with no change is printed, not judged: two runs on real frames differ by metres by themselves (P7p holds the ship in one place for that)
  bad=cont.filter(r=>!(r.alive&&r.after1s.flewOnM>100));say('P7','and it flies on: a second later it is alive and more than 100 m further on',!bad.length,{cases:cont.length,failed:bad.length,first:brief(bad)});
  bad=cont.filter(r=>{const [x,y]=r.ringWhilePausedPx,[W,H]=r.picture;return !(x>=18&&x<=W-18&&y>=18&&y<=H-18);});say('A3','the ring is on the screen behind the pause panel right after the view is changed there',!bad.length,{cases:cont.length,failed:bad.length,first:brief(bad)});
  // a finger held down through pause, VIEW and RESUME
  const thru=[];for(const [v,t,moved] of [['HIGH',0,false],['LEVEL',0,false],['HIGH',12,false],['LEVEL',12,false],['HIGH',0,true]]){ await setView(v==='HIGH'?'LEVEL':'HIGH');await stage(t||null);await hand.down(1,150,650);await hand.drag(1,190,620,4);await q.adv(1.5);await q.frames();const a=await q.S(),m0=await px();
    await q.tap('#pause',2);await q.tap(`[data-look=${v}]`,3);if(moved)await hand.drag(1,290,560,4);await q.tap('#resume',4);await q.adv(1);await q.frames();const c=await q.S(),m1=await px();await hand.drag(1,hand.F.get(1)[0]+25,hand.F.get(1)[1],3);await q.frames();const d=await q.S(),m2=await px();await hand.all();
    thru.push({to:v,at:t,fingerMovedWhilePaused:moved,targetJumpM:[f(c.tx-a.tx),f(c.ta-a.ta)],shipJumpM:[f(c.x-a.x),f(c.a-a.a)],ringOnScreenPx:[m0.map(f),m1.map(f)],next25pxMovesRing:[f(m2[0]-m1[0]),f(m2[1]-m1[1])],inForce:isView(await viewState(),v)}); }
  await p.evaluate(()=>__quiet(false));
  say('P7','a finger held down through pause, VIEW and RESUME makes neither ship nor mark jump (0.5 m), and then moves the ring as far as itself',thru.every(r=>r.inForce&&r.targetJumpM.every(v=>Math.abs(v)<.5)&&r.shipJumpM.every(v=>Math.abs(v)<.8)&&Math.abs(r.next25pxMovesRing[0]-25)<=5&&Math.abs(r.next25pxMovesRing[1])<=5),thru);
  await setView('LEVEL');
});
// the same question with the ship held at one place along the level, so that nothing but the change of view can move it
await section('P7p pinned',async()=>{const q=await shared(),{p,hand}=q;await q.load();await p.evaluate(()=>localStorage.clear());await q.load();await q.tap('#start');const rows=[];
  const st=()=>p.evaluate(()=>{const h=__game.hero,c=document.getElementById('gl'),m=__aim.px();return {tx:h.tx,ta:h.ta,x:h.x,a:h.a,ring:[Math.round(m[0]),Math.round(m[1])],W:c.clientWidth,H:c.clientHeight,box:__shipBox(),alive:h.alive};});
  // every frame and every stepped frame from RESUME on: the largest single move shows a jump
  const watchOn=()=>p.evaluate(()=>{const h=__game.hero;let x=h.x,a=h.a;window.__step=0;window.__see=()=>{__step=Math.max(__step,Math.hypot(h.x-x,h.a-a));x=h.x;a=h.a;};const f=()=>{if(window.__see){__see();requestAnimationFrame(f);}};requestAnimationFrame(f);});
  for(const from of ['LEVEL','HIGH']) for(const [place,t] of [['open ground',null],['canyon 12 s in',12]]) for(const [where,dx,dy] of [['middle',0,0],['right limit',900,0],['left limit',-900,0],['top limit',0,-900],['bottom limit',0,900]]){
    await setView(from);await stage(t,0);await hand.down(1,195,600);await hand.drag(1,195+dx,600+dy,3);await hand.up(1);await q.adv(2);await q.frames();const a=await st();
    const to=from==='LEVEL'?'HIGH':'LEVEL';await q.tap('#pause');await q.tap(`[data-look=${to}]`);await watchOn();await q.tap('#resume');await q.frames();await p.evaluate(()=>__adv(2,()=>__see()));await q.frames();const c=await st(),step=await p.evaluate(()=>{const v=__step;window.__see=null;return v;});
    rows.push({from,to,place,where,moved:{x:f(c.x-a.x),height:f(c.a-a.a)},targetMoved:{x:f(c.tx-a.tx),height:f(c.ta-a.ta)},maxStepM:f(step),ringBefore:a.ring,shipAfter:[c.box.l,c.box.t,c.box.r,c.box.b],ringAfter:c.ring,picture:[c.W,c.H],alive:c.alive});console.log('#   P7p '+JSON.stringify(rows.at(-1)));}
  await p.evaluate(()=>__quiet(false));await setView('LEVEL');
  const brief=v=>v.map(r=>[r.from+' to '+r.to,r.place,r.where,r.moved.x,r.moved.height,r.ringAfter]);
  // allowed: at a limit, a few metres inwards, no more than brings ring and ship wholly on (one of them ends near that edge), and without a jump
  const eased=r=>{const [x,y]=r.ringAfter,[W,H]=r.picture,[l,top,rt,bt]=r.shipAfter,m=r.moved;
    const k={'right limit':{in:-m.x,across:m.height,edge:Math.min(W-x-23,W-rt)},'left limit':{in:m.x,across:m.height,edge:Math.min(x-23,l)},'top limit':{in:-m.height,across:m.x,edge:Math.min(y-23,top)},'bottom limit':{in:m.height,across:m.x,edge:Math.min(H-y-23,H-bt)}}[r.where];
    return !!k&&k.in>=-.5&&k.in<=8&&Math.abs(k.across)<=1&&k.edge<=20&&r.maxStepM<=1.5;};
  let bad=rows.filter(r=>!(Math.abs(r.moved.x)<=.5&&Math.abs(r.moved.height)<=.5)&&!eased(r));say('P7','ship held at one place: after the change of view and RESUME it is where it was (0.5 m), or at a limit has eased in by the least needed, without a jump',!bad.length,{cases:rows.length,failed:bad.length,list:brief(bad),eased:brief(rows.filter(eased).filter(r=>Math.abs(r.moved.x)>.5||Math.abs(r.moved.height)>.5))});
  bad=rows.filter(r=>{const [x,y]=r.ringAfter,[W,H]=r.picture;return !(x>=18&&x<=W-18&&y>=18&&y<=H-18);});say('A3','after a change of view and RESUME the ring is wholly on the screen, from every limit',!bad.length,{cases:rows.length,failed:bad.length,list:brief(bad),picture:rows[0].picture});
});
const LISTS=['en','sh','es','sp','fl','sc','pk','pops','hits','ch','ev','orb','fo','fs','hist','du'];
await section('P6',async()=>{const q=await shared(),{p}=q;await q.load();
  await p.evaluate(()=>{window.__snap=null;addEventListener('click',e=>{const id=e.target.id;if(id==='start'||id==='restart'||id==='again')__snap=JSON.parse(__dump());},false);});
  await q.tap('#start');const fresh=await p.evaluate(()=>__snap);
  const firstFoe=()=>p.evaluate(()=>{const G=__game;G.paused=false;let at=null;const keep=G.inv;__adv(30,()=>{G.inv=9;if(G.fo.length){at={t:+G.t.toFixed(2),s:Math.round(G.scroll-G.s0),encI:G.encI};return false;}});return at;});
  const f0=await firstFoe();
  const moments={
    'early (2 s)':()=>{__go(2,true);},
    'mid-fight, enemies and shots in the air':()=>{for(let at=4;at<70;at++){__go(at,true);__adv(2);const G=__game;if(G.fo.length&&G.sh.length&&G.fs.length+G.es.length)return;}},
    'late (60 s), after kills':()=>{__go(60,true);},
    'damaged: hull and shield down':()=>{__go(30,true);const G=__game,h=G.hero;G.auto=false;for(let i=0;i<600&&G.hull===4&&h.alive;i++){h.ta=-5;__simSkip(1/60);__aimCam();}},
    'on its side with two fingers held, late':()=>{__go(45,true);__game.auto=false;__game.edge=1;__adv(1);}};
  const results=[];
  for(const [name,fn] of Object.entries(moments)){ await q.hand.all();let s=await q.S();if(s.panel)await q.tap('#resume');await p.evaluate(fn);await wait(250);
    const before=await p.evaluate(L=>({...__S(),lists:Object.fromEntries(L.map(k=>[k,__game[k].length]).filter(x=>x[1])),cap:!!__game.cap,toast:!!__game.toast,ban:!!__game.ban,hunt:!!__game.hunt}),LISTS);
    if(!before.pauseBtn){results.push({name,pauseButtonShown:false,before});continue;}
    await q.tap('#pause');await p.evaluate(()=>__snap=null);await q.tap('#restart');const snap=await p.evaluate(()=>__snap);const after=await q.S();
    const diff={};for(const k of Object.keys(fresh)){if(['best','t','scroll','hero','told','hist','du'].includes(k))continue;const A=JSON.stringify(fresh[k]),B=JSON.stringify(snap[k]);if(A!==B)diff[k]=[A&&A.slice(0,60),B&&B.slice(0,60)];}
    if(diff.toastT&&!snap.toast&&!fresh.toast)delete diff.toastT;
    for(const k of Object.keys(fresh.hero)){if(JSON.stringify(fresh.hero[k])!==JSON.stringify(snap.hero[k])&&Math.abs((fresh.hero[k]||0)-(snap.hero[k]||0))>.6)diff['hero.'+k]=[fresh.hero[k],snap.hero[k]];}
    const hud=await p.evaluate(()=>{__adv(.3);window.__hud=[];__draw();const t=__hud.filter(h=>h.text).map(h=>h.text);window.__hud=null;return t;});
    const foe=await firstFoe();results.push({name,before:{mode:before.mode,alive:before.alive,hull:before.hull,shield:before.shield,score:before.score,lists:before.lists,cap:before.cap,toast:before.toast,ban:before.ban},after:{mode:after.mode,paused:after.paused,panel:after.panel,card:after.card,t:f(after.t)},diff,foe,hud});
  }
  for(const r of results){console.log('#   P6 '+JSON.stringify(r));
    say('P6','START AGAIN from '+r.name+': flying, not paused, score 0, full shield and hull, nothing left over',!!r.after&&r.after.mode==='play'&&!r.after.paused&&!r.after.panel&&!r.after.card&&r.after.t<2&&Object.keys(r.diff).length===0,r.after?{from:r.before,after:r.after,differsFromAFirstStart:r.diff}:r);
    if(r.after)say('P6','after '+r.name+': the first enemies come at their usual time',!!r.foe&&!!f0&&Math.abs(r.foe.t-f0.t)<=.3,{first:f0,after:r.foe});}
});
await section('V1',async()=>{const q=await shared(),{p,hand}=q;await q.load();await q.tap('#start');const rows=[];
  const audio=async()=>{let m=0;for(let i=0;i<8;i++){const a=await p.evaluate(()=>__audio());m=Math.max(m,...a.map(x=>x.rms),0);await wait(60);}return m;};
  for(const when of ['flying with a finger down','in a fight','already paused','breaking up']){ await flight(0);
    if(when==='flying with a finger down'){await hand.down(1,195,600);await wait(1200);}
    if(when==='in a fight'){await fightState();await wait(300);}
    if(when==='already paused')await q.tap('#pause');
    if(when==='breaking up')await p.evaluate(()=>{__go(19,true);const G=__game;G.auto=false;for(let i=0;i<900&&G.hero.alive;i++){G.hero.tx=300;__simSkip(1/60);}});
    const loud=await audio();await q.hide();const vis=await p.evaluate(()=>document.visibilityState),h=await p.evaluate(()=>__dump()),quiet=await audio();await wait(2000);const h2=await p.evaluate(()=>__dump());await q.show();await wait(800);const s=await q.S(),h3=await p.evaluate(()=>__dump()),after=await audio();if(hand.F.size)await hand.drag(1,20,820,2);await hand.all();
    rows.push({when,vis,paused:s.paused,panel:s.panel,soundBefore:loud,soundHidden:quiet,soundBackPaused:after,changedWhileAway:h!==h2,changedOnReturn:h2!==h3});
    if(s.panel)await q.tap('#resume');else await wait(300);}
  say('V1','hidden by opening another tab (a real visibilitychange): the game pauses and the sound stops',rows.every(r=>r.vis==='hidden'&&r.soundHidden<.0005),rows.map(r=>[r.when,r.vis,r.soundBefore,r.soundHidden]));
  say('V1','coming back shows the pause panel, silent, with no game time passed and nothing moved',rows.every(r=>r.paused&&r.panel&&!r.changedWhileAway&&!r.changedOnReturn&&r.soundBackPaused<.0005),rows);
  await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(300);await q.hide();await q.show();const s=await q.S();await q.tap('#again');const s2=await q.S();
  say('V1','hidden on the end card and back: the card is still there and FLY AGAIN works',s.card&&!s.panel&&s2.mode==='play'&&!s2.paused,{card:s.card,panel:s.panel,then:s2.mode});
  await q.load();await q.hide();await q.show();const t=await q.S();await q.tap('#start');await wait(600);const t2=await q.S();say('V1','hidden on the title and back: nothing starts, and one tap still launches',t.mode==='title'&&!t.panel&&t2.mode==='play'&&!t2.paused,{back:t.mode,panel:t.panel,then:[t2.mode,t2.paused]});
  say('V1','a phone screen lock, or a call over the app',null,'only tab switching could be made here');
});
// ------------------------------------------------------------------ sizes
const boxes=()=>g.p.evaluate(()=>{const W=innerWidth,H=innerHeight,out=[];const shown=[...document.querySelectorAll('#wrap *')].filter(e=>__shown(e)&&!['bar','hurt'].includes(e.id));
  for(const e of shown){const r=e.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>W+.5||r.bottom>H+.5)out.push([e.id||e.tagName,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]);}
  const gl=document.getElementById('gl').getBoundingClientRect();return {W,H,out,gl:[Math.round(gl.left),Math.round(gl.top),Math.round(gl.width),Math.round(gl.height)],n:shown.length};});
const bright=async()=>{const u=await g.p.screenshot({encoding:'base64'});return g.p.evaluate(u=>new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=60;c.height=60;const x=c.getContext('2d');x.drawImage(i,0,0,60,60);const d=x.getImageData(0,0,60,60).data;let n=0;for(let k=0;k<d.length;k+=4)if(d[k]+d[k+1]+d[k+2]>90)n++;res(+(n/3600).toFixed(2));};i.src='data:image/png;base64,'+u;}),u);};
await section('A3 V2',async()=>{const q=await shared(),{p,hand}=q;await q.load();
  const screens={},pics={};
  for(const [w,h] of SIZES){ await q.load();await size(w,h);const tag=w+'x'+h;screens[tag]={title:await boxes()};
    await q.tap('#start');await flight(0,false,q);screens[tag].flight=await boxes();
    const hud=await p.evaluate(()=>{const G=__game,gl=document.getElementById('gl'),out={},seen={mirror:0,banner:0,caption:0,toast:0,hunt:0,samples:0},cover=[];
      const sample=()=>{window.__hud=[];__draw();const W=gl.clientWidth,H=gl.clientHeight,gr=gl.getBoundingClientRect(),pb=document.getElementById('pause').getBoundingClientRect();seen.samples++;
        if(__rear.on&&__rear.show>.3)seen.mirror++;if(G.ban)seen.banner++;if(G.cap)seen.caption++;if(G.toast)seen.toast++;
        for(const e of __hud){if((e.r-e.l<.5||e.b-e.t<.5))continue;if(e.l<-1||e.t<-1||e.r>W+1||e.b>H+1)out[e.text||e.n]=[Math.round(e.l),Math.round(e.t),Math.round(e.r),Math.round(e.b),'of',W,H,'at s',Math.round(G.scroll-G.s0)];
          if(e.text&&e.l+gr.left<pb.right&&e.r+gr.left>pb.left&&e.t+gr.top<pb.bottom&&e.b+gr.top>pb.top)cover.push(e.text);}
        window.__hud=null;
        if(__shown('pause'))for(const [dx,dy] of [[.5,.5],[.2,.5],[.8,.5],[.5,.2],[.5,.8]]){const e=document.elementFromPoint(pb.left+pb.width*dx,pb.top+pb.height*dy);if(!e||!e.closest('#pause'))cover.push('element '+(e&&(e.id||e.tagName)));}};
      for(const hurt of [false,true])for(let at=hurt?20:1;at<76;at+=hurt?18:2.5){__go(at,true);__adv(.5);if(hurt){G.parts.L=G.parts.R=2;G.shield=0;G.hull=1;__adv(.1);}sample();__adv(.7);sample();}
      return {out,seen,cover:[...new Set(cover)],pause:(()=>{const r=document.getElementById('pause').getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];})(),W:gl.clientWidth,H:gl.clientHeight};});
    screens[tag].hud=hud;if(OUT){await p.evaluate(()=>{__go(22,true);for(let i=0;i<60;i++){__simSkip(1/30);__aimCam();}__draw();});await p.screenshot({path:`${OUT}/flight_${tag}.png`});}
    await flight(0,false,q);await q.tap('#pause');screens[tag].pause=await boxes();await q.tap('#resume');await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(400);screens[tag].card=await boxes();await q.tap('#again');await wait(200);
  }
  for(const [tag,s] of Object.entries(screens)){const dom=['title','flight','pause','card'].map(k=>[k,s[k].out]).filter(x=>x[1].length);
    say('A3',tag+': pause button, shield and hull, height bar, mirror, captions and banners inside the screen',!Object.keys(s.hud.out).length&&!s.flight.out.length,{drawnOutside:s.hud.out,pauseButton:s.hud.pause,picture:[s.hud.W,s.hud.H],moments:s.hud.seen});
    say('A3',tag+': nothing covers the pause button in flight',!s.hud.cover.length,s.hud.cover);
    say('V2',tag+': every panel and button of title, flight, pause and card is inside the screen',!dom.length,{outside:dom,elements:['title','flight','pause','card'].map(k=>s[k].n)});}
  // turning the phone in mid-flight and while paused
  await q.load();await size(390,844);await q.tap('#start');await flight(30,true,q);await p.evaluate(()=>__game.auto=true);const turns=[];const n0=q.errs.length;
  for(const [w,h,state] of [[844,390,'flying'],[390,844,'flying'],[844,390,'finger down'],[390,844,'finger down'],[844,390,'paused'],[390,844,'paused'],[375,667,'card'],[844,390,'card']]){
    if(state!=='finger down')await p.evaluate(()=>__quiet(false));
    if(state==='flying'||state==='finger down'){const s=await q.S();if(s.mode!=='play'){await q.tap('#again');}if(s.panel)await q.tap('#resume');await p.evaluate(()=>{__go(30,true);for(let i=0;i<30;i++)__aimCam();});}
    if(state==='finger down'){await quiet();await hand.down(1,150,300);await hand.drag(1,180,300,3);}if(state==='paused'&&!(await q.S()).panel)await q.tap('#pause');
    if(state==='card'&&!(await q.S()).card){if((await q.S()).panel)await q.tap('#resume');await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(300);}
    const a=await q.S();await size(w,h);await q.frames();const b1=await boxes(),c=await q.S(),box=c.mode==='play'?await p.evaluate(()=>{__adv(.05);return __shipBox();}):null,lit=await bright(),nan=await p.evaluate(()=>__nan());
    if(state==='finger down'){await hand.all();await p.evaluate(()=>__quiet(false));}
    const [gx,gy,gw,gh]=b1.gl,fits=gx>=0&&gy>=0&&gx+gw<=w+1&&gy+gh<=h+1&&Math.abs(gh-h)<=2;
    turns.push({to:w+'x'+h,state,picture:b1.gl,fits,outside:b1.out,shipOn:box&&box.on,litShare:lit,jump:[f(c.tx-a.tx),f(c.ta-a.ta)],stateKept:a.mode===c.mode&&a.paused===c.paused,nan});
    if(OUT)await p.screenshot({path:`${OUT}/turn_${turns.length}_${w}x${h}.png`});}
  for(const t of turns)console.log('#   V2 '+JSON.stringify(t));
  say('V2','turning and resizing while flying, with a finger down, paused and on the card: picture and panels follow within two frames, all on screen, no error',turns.every(t=>t.fits&&!t.outside.length&&t.shipOn!==false&&t.stateKept&&t.litShare>.02&&!t.nan.length)&&q.errs.length===n0,{turns:turns.map(t=>[t.to,t.state,t.fits,t.shipOn,t.litShare,t.jump]),errors:q.errs.slice(n0,n0+3)});
  say('V2','turning with a finger down does not move the ship',turns.filter(t=>t.state==='finger down').every(t=>t.jump[0]===0&&t.jump[1]===0),turns.filter(t=>t.state==='finger down').map(t=>t.jump));
  await size(390,844);
});
// ---- A3, the aim marks: both as drawn on the screen
await section('A3m marks',async()=>{const rows=[],flown=[];
  const q=await shared();for(const [w,h] of SIZES){ const z=q;await q.load();await size(w,h);await q.tap('#start');const cx=w/2,cy=h*.65;
    for(const view of ['LEVEL','HIGH']){ await setView(view,z);
      const dirs={left:[-900,cy],right:[w+900,cy],up:[cx,-900],down:[cx,h+900],upright:[w+900,-900],upleft:[-900,-900],downleft:[-900,h+900],downright:[w+900,h+900]};
      for(const [place,t] of [['open ground',null],['canyon',12]]) for(const [name,[x,y]] of Object.entries(dirs)){ await stage(t,0,z);await z.hand.down(1,cx,cy);await z.hand.drag(1,x,y,4);
        const seen=await z.p.evaluate(()=>[0,.1,.2,.4,1.2].map(d=>{if(d)__adv(d);return {...__marks(),flying:__game.mode==='play'&&__game.hero.alive};}));await z.hand.up(1);rows.push({size:w+'x'+h,view,place,name,seen}); }
      console.log('#   A3m '+w+'x'+h+' '+view+' limits done');
      await z.p.evaluate(()=>__quiet(false));
      // and left there while the level goes by, bends and all
      for(const name of ['left','right','up','down']){const [x,y]=dirs[name];await flight(0,false,z);await z.hand.down(1,cx,cy);await z.hand.drag(1,x,y,4);await z.hand.up(1);
        const seen=await z.p.evaluate(()=>{const v=[];let i=0;__adv(75,()=>{__game.inv=9;__game.encI=99;__game.fo.length=0;if(i++%30===0)v.push({...__marks(),flying:__game.mode==='play'&&__game.hero.alive,s:Math.round(__game.scroll-__game.s0)});});return v;});flown.push({size:w+'x'+h,view,name,seen});console.log('#   A3m '+w+'x'+h+' '+view+' '+name+' flown');} }
  }
  await size(390,844);
  const margin=(m,W,H)=>m?Math.min(m.l,m.t,W-m.r,H-m.b):null;
  const sum=list=>{const all=list.flatMap(r=>r.seen.map(s=>({r,s,far:margin(s.far,s.W,s.H),near:margin(s.near,s.W,s.H)})));const out=all.filter(a=>a.far<-.5||a.near<-.5);
    const inPic=m=>a=>a.s[m]?Math.min(a.s[m].l-a.s.picture[0],a.s[m].t-a.s.picture[1],a.s.picture[2]-a.s[m].r,a.s.picture[3]-a.s[m].b):null,least=v=>Math.min(...v.filter(x=>x!==null));
    return {frames:all.length,farMissing:all.filter(a=>a.s.flying&&a.far===null).length,nearMissing:all.filter(a=>a.s.flying&&a.near===null).length,missingAtS:all.filter(a=>a.s.flying&&(a.far===null||a.near===null)).slice(0,6).map(a=>[a.r.view,a.r.name,a.s.s]),notFlyingSamples:all.filter(a=>!a.s.flying).length,offScreen:out.length,leastFarPx:least(all.map(a=>a.far)),leastNearPx:least(all.map(a=>a.near)),leastInPicturePx:[least(all.map(inPic('far'))),least(all.map(inPic('near')))],first:out.slice(0,4).map(a=>[a.r.view,a.r.place,a.r.name,a.s.far,a.s.near,a.s.s])};};
  for(const [w,h] of SIZES){const tag=w+'x'+h,v=sum(rows.filter(r=>r.size===tag)),u=sum(flown.filter(r=>r.size===tag));
    say('A3',tag+': both aim marks inside the screen with the mark dragged to each limit, both views',!v.offScreen&&!v.farMissing&&!v.nearMissing,v);
    say('A3',tag+': and stay inside while the level is flown with the mark left at a limit',!u.offScreen&&!u.farMissing&&!u.nearMissing,u);}
});
// ------------------------------------------------------------------ losing and finishing
await section('E1 E3',async()=>{const q=await shared(),{p,hand}=q;await q.load();await size(390,844);await q.tap('#start');
  const end=()=>p.evaluate(()=>({kick:document.getElementById('endKick').textContent,head:document.getElementById('endTitle').textContent,note:document.getElementById('endNote').textContent,button:document.getElementById('again').textContent,score:document.getElementById('endScore').textContent}));
  const toCard=async()=>{await p.evaluate(()=>__adv(8));await wait(600);return q.S();};
  const restart=async()=>{await hand.all();let s=await q.S();if(s.card)await q.tap('#again');else if(s.panel)await q.tap('#resume');};
  // the breaking-up beat lasts under two seconds of game time: it is held open while fingers do things, then let go
  const hold=on=>p.evaluate(on=>{cancelAnimationFrame(window.__hb);if(!on)return;const left=__game.endT-__game.t,f=()=>{if(__game.mode==='play')__game.endT=__game.t+left;window.__hb=requestAnimationFrame(f);};f();},on);
  const loseHeld=async()=>{await flight(19,true,q);await p.evaluate(()=>{const G=__game;for(let i=0;i<900&&G.hero.alive;i++){G.hero.tx=300;__simSkip(1/60);__aimCam();}});await hold(true);return q.S();};
  // E1: a clean loss, by a real finger, nothing else on the glass
  let lost=await toLoss(q);await hand.all();
  say('E1','dragging into the wall with a real finger loses the ship',lost.dead,{alive:lost.alive,why:lost.why,mode:lost.mode,s:Math.round(lost.s)});
  let card=await toCard();const text=await end(),again=await q.centre('#again');
  say('E1','the card says what happened and has a FLY AGAIN button',card.card&&card.mode==='end'&&text.note.length>10&&text.button==='FLY AGAIN'&&!!again,{card:card.card,...text});
  if(card.card){await q.tap('#again');const a=await q.S();await wait(700);const c=await q.S();
    say('E1','one tap on FLY AGAIN flies again as after START AGAIN',a.mode==='play'&&!a.card&&!a.paused&&a.t<2&&a.score===0&&a.hull===4&&a.shield===3&&a.alive&&a.edge===0&&!a.firing&&c.t>a.t,{t:[f(a.t),f(c.t)],score:a.score,hull:a.hull,shield:a.shield,edge:a.edge,firing:a.firing});}
  // E3: taps and two-finger drags during the beat
  await restart();let beat=await loseHeld();
  for(let i=0;i<3;i++){await hand.tap(195,500);await hand.down(1,100,600);await hand.down(2,300,600);await hand.drag(1,300,200,3);await hand.all();}
  const mid=await q.S();await hold(false);card=await toCard();await wait(500);const later=await q.S();
  say('E3','taps and two-finger drags during the breaking-up beat: the beat ends in one card, which stays',beat.mode==='play'&&!beat.alive&&mid.mode==='play'&&card.card&&later.card&&later.mode==='end',{beat:beat.mode,stillBeatAfterTouches:mid.mode,pauseButtonDuringBeat:mid.pauseBtn,card:card.card,later:later.mode});
  say('P2','the pause button is not offered while the ship is breaking up',mid.mode==='play'&&!mid.pauseBtn,{pauseButtonShown:mid.pauseBtn,mode:mid.mode});
  // E3: a finger that is on the glass before the card shows, lifted over FLY AGAIN
  const lifts={};
  for(const which of ['put down during the beat','the finger that was steering when the ship was lost']){ await restart();
    if(which==='put down during the beat'){beat=await loseHeld();await hand.down(5,60,700);}
    else{await flight(19,true,q);await hand.down(5,195,600);await hand.drag(5,1400,600,4);await p.evaluate(()=>__adv(15,()=>__game.hero.alive));await hold(true);beat=await q.S();}
    const before={mode:beat.mode,alive:beat.alive,cardShown:(await q.S()).card};await hold(false);card=await toCard();const at=await q.centre('#again');if(at)await hand.move(5,...at);await hand.up(5);await wait(600);const s=await q.S();
    lifts[which]={before,cardBeforeLift:card.card,afterLift:{mode:s.mode,card:s.card,t:f(s.t)}};
    say('E3','a finger '+which+', lifted on FLY AGAIN, does not restart',!before.cardShown&&before.mode==='play'&&card.card&&s.card&&s.mode==='end',lifts[which]); }
  // E3: the card outside its buttons
  await restart();beat=await loseHeld();await hold(false);card=await toCard();
  // first, what moves on the card with nobody touching it
  const keys=(x,y)=>{const A=JSON.parse(x),B=JSON.parse(y);return Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k]));};
  await wait(2500);const u0=await p.evaluate(()=>__dump());await wait(3000);const u1=await p.evaluate(()=>__dump()),untouched=keys(u0,u1);
  const d0=await p.evaluate(()=>__dump()),pauseShown=card.pauseBtn;
  const spots=[[60,100],[195,780],[20,438],[370,438],[195,250],[354,36]],hits=[];
  for(const [x,y] of spots){await hand.tap(x,y);await hand.tap(x,y);const s=await q.S();if(!s.card||s.panel||s.mode!=='end'){hits.push({tapAt:[x,y],mode:s.mode,card:s.card,panel:s.panel});break;}}
  if(!hits.length){await hand.down(1,40,200);await hand.drag(1,350,800);await hand.down(2,300,100);await hand.drag(2,60,700);await hand.all();await wait(1200);}
  const d1=await p.evaluate(()=>__dump()),s=await q.S();
  const done=x=>{const g=JSON.parse(x);return {steer:[g.hero.tx,g.hero.ta],shots:[g.fired,g.landed],hits:[g.hull,g.shield,g.took],score:[g.score,g.kills]};};
  say('P2','the pause button is not offered while the card shows',card.card&&!pauseShown,{card:card.card,pauseButtonShown:pauseShown});
  say('E3','on the card, taps and drags outside its buttons (also where the pause button was): no restart, no panel, no steering, shot, hit or score',card.card&&!hits.length&&s.card&&s.mode==='end'&&!s.panel&&JSON.stringify(done(d0))===JSON.stringify(done(d1)),{cardFirst:card.card,brokeAt:hits,mode:s.mode,panel:s.panel,before:done(d0),after:done(d1),pictureDriftedOnM:f(JSON.parse(u1).scroll-JSON.parse(u0).scroll)});
  const at=await q.centre('#again');await hand.down(7,...at);await hand.drag(7,40,780,4);await hand.up(7);await wait(600);const s2=await q.S();
  say('E3','a touch that starts on FLY AGAIN and ends off it does not restart',s2.card&&s2.mode==='end',{mode:s2.mode,card:s2.card});
});
await section('E2',async()=>{const q=await shared(),{p}=q;await q.load();await q.tap('#start');
  await p.evaluate(()=>{window.__snap=null;addEventListener('click',e=>{if(e.target.id==='again')__snap=JSON.parse(__dump());},false);__go(0,true);__game.auto=true;});
  const r=await p.evaluate(()=>{__adv(120);return {...__S()};});await wait(600);const s=await q.S(),text=await p.evaluate(()=>({head:document.getElementById('endTitle').textContent,score:document.getElementById('endScore').textContent,button:document.getElementById('again').textContent}));
  say('E2','the end of the level shows the card with the score',s.card&&s.mode==='end'&&+text.score.replace(/\D/g,'')===s.score&&s.score>0,{mode:s.mode,at:f(r.t),metres:Math.round(r.s),game:s.score,card:text});
  await q.tap('#again');const a=await p.evaluate(()=>__snap),c=await q.S();
  const lists=a&&Object.fromEntries(LISTS.filter(k=>a[k].length).map(k=>[k,a[k].length]));
  say('E2','FLY AGAIN as after START AGAIN: from the first second, clean',c.mode==='play'&&!c.paused&&c.t<2&&c.score===0&&c.hull===4&&c.shield===3&&!!a&&!a.cap&&!a.toast&&!a.ban&&!a.hunt&&!a.kills&&Object.keys(lists).filter(k=>!['du','hist'].includes(k)).length===0,{t:f(c.t),score:c.score,hull:c.hull,shield:c.shield,leftOver:lists});
});
// ------------------------------------------------------------------ whatever the player does
await section('A2 A4',async()=>{const q=await shared(),{p}=q;await q.load();await q.tap('#start');
  const count=()=>p.evaluate(L=>{const G=__game;return {lists:L.filter(k=>k!=='hist'&&k!=='du').reduce((s,k)=>s+G[k].length,0),trails:[G.hist.length,G.du.length],each:Object.fromEntries(L.map(k=>[k,G[k].length]).filter(x=>x[1])),sounds:__au.started-__au.ended,contexts:__au.an.length,gl:{...__glN},nodes:document.querySelectorAll('*').length};},LISTS);
  const cost=()=>p.evaluate(()=>{__go(30,true);for(let i=0;i<30;i++){__simSkip(1/30);__aimCam();}const px=new Uint8Array(4),c=document.getElementById('gl').getContext('webgl2'),v=[];for(let i=0;i<12;i++){const t=performance.now();__draw();c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,px);v.push(performance.now()-t);}v.sort((a,b)=>a-b);return +((v[5]+v[6])/2).toFixed(1);});
  const stepCost=()=>p.evaluate(()=>{const v=[];for(let k=0;k<5;k++){__go(30,true);const t=performance.now();__adv(5);v.push(performance.now()-t);}v.sort((a,b)=>a-b);return +v[2].toFixed(1);});
  // the level lasts about 63 s: no step here goes past about 45 s, and a flight that has ended (or a ship that is breaking up) is started afresh before anything needs a flying ship
  const fresh=async()=>{const s=await q.S();if(s.mode==='play'&&!s.alive){await p.evaluate(()=>__adv(8));await wait(600);}if((await q.S()).card)await q.tap('#again');};
  const d0=await cost(),s0=await stepCost();const c00=await count();for(const at of [15,30,42]){await fresh();await p.evaluate(at=>{__go(at,true);__game.firing=true;__adv(3);__draw();},at);await wait(400);}await fresh();await flight(0);await q.tap('#pause');await q.tap('#restart');await wait(800);const c0=await count();const counts=[];
  for(let i=0;i<20;i++){await fresh();await p.evaluate(i=>{__go(3+i*2,true);__game.firing=true;__adv(1.5);},i);await fresh();await q.tap('#pause');await q.tap('#restart');await wait(150);const k=await count();counts.push([k.lists,k.sounds,k.nodes,Object.values(k.gl).reduce((a,b)=>a+b,0)]);}
  await wait(800);const c1=await count(),d1=await cost(),s1=await stepCost();
  say('A4','twenty restarts: no list, sound, GL object or page element piles up',c1.lists<=c0.lists+3&&c1.trails[0]<=Math.max(60,c0.trails[0]+6)&&c1.trails[1]<=Math.max(100,c0.trails[1]+12)&&c1.sounds<=2&&c1.nodes===c0.nodes&&c1.contexts===c0.contexts&&JSON.stringify(c1.gl)===JSON.stringify(c0.gl),{beforeAnyFlight:c00,afterWarmUp:c0,after20:c1,everyRestart_lists_sounds_nodes_glObjects:counts});
  say('A4','and a frame costs no more than before (median ms, software drawing; allowed 1.5 times)',d1<=d0*1.5&&s1<=s0*1.5,{drawMs:[d0,d1],simulate5sMs:[s0,s1]});
  say('A4','frame cost on a real phone chip',null,'software rendering only');
  const clock=[];for(const t of [0,20,40]){await fresh();await flight(t,true);await p.evaluate(()=>__game.auto=true);const a=await q.S();await wait(1200);const c=await q.S();clock.push([f(a.t),f(c.t),c.panel,c.card]);}
  say('A2','while flying and not paused the clock runs, on real frames',clock.every(r=>r[1]>r[0]&&!r[2]&&!r[3]),clock);
  const inv=[];const look=async(w)=>{const s=await q.S();const okk=(s.mode!=='play'||s.paused===s.panel)&&(s.mode!=='title'||!s.panel&&!s.paused&&!s.card)&&s.card===(s.mode==='end')&&!(s.panel&&s.mode!=='play');inv.push([w,s.mode,s.paused,s.panel,s.card,okk]);};
  await fresh();await flight(0);await look('flying');await q.tap('#pause');await look('paused');await q.tap('#resume');await look('resumed');await p.evaluate(()=>{__go(0,true);__adv(120);});await wait(400);await look('end');await q.tap('#again');await look('again');
  say('A2','paused if and only if the panel shows (flight and title); card if and only if the flight is over',inv.every(r=>r[5]),inv.map(r=>r.slice(0,5)));
});
await section('A1',async()=>{const bad=allErrs.flat();say('A1','no page error or console error in any of the sections above',bad.length===0,{count:bad.length,first:[...new Set(bad)].slice(0,5)});
  if(g){const lost=await g.p.evaluate(()=>({nan:__nan(),lost:document.getElementById('gl').getContext('webgl2').isContextLost()}));say('A1','no lost picture and no number that is not a number at the end',!lost.lost&&!lost.nan.length,lost);}
});
console.log(`# ${n.PASS} passed, ${n.FAIL} failed, ${n.SKIP} skipped`);await b.close();process.exit(ok?0:1);
