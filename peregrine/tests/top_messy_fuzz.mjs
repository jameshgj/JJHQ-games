// Random careless play of the version seen from above (../game/TOPDOWN.md), seeded, on top_messy_lib.mjs.  Real touches (CDP) into the page's own frame loop.
// A session is ACTIONS random actions: fingers put down, jumped, dragged, scrubbed to and fro, lifted, lost (touchcancel) or lifted off the picture; second and third fingers;
// taps anywhere and on whatever button shows (pause, RESUME, START AGAIN, SOUND, FLY AGAIN), double taps, a finger that slides off a button; restarts; size changes
// (393x852 and 375x667, each also turned on its side); real waits; and stretches of game time stepped with the page's own __simSkip, the fingers held as they are,
// so that flights get somewhere, are lost and end.  Each seed is played with the enemies off (__peace) and with them on.
//
// What must hold after every action:
//   no page error; no number that is not a number in the ship's place; the ship's centre inside its box (TF3: 38% of the picture's height to 112 px above the bottom, scaled
//   with the width) and inside the box the page itself reports (__top().box); the whole ship 4% of the width inside each side and wholly on the picture; no point of the
//   true outline in rock (TF5); nothing moves while paused (TF7); paused exactly while the pause panel shows; and a button that leads back to play is on the screen, in
//   reach and uncovered.  That the buttons really bring the game back is tried whenever six actions in a row have left it out of play, and at the end of every session.
// The same is looked at in every frame the page draws between actions (those kinds say "in a frame"), and in every stepped frame.
// A ship out of its place after the picture was turned or resized is told apart (kinds of their own): the page keeps the ship's place in the canyon through a turn, holds
// it there while paused and brings it to its place on the new picture only when RESUME takes hold, in one jump sideways (PROBE=turn and PROBE=turnside in
// top_messy_probe.mjs show it).  TF3 as written does not allow for that.
// "With a still finger the ship never moves more than 12 px in one frame" is judged in frames before which no finger has moved for two frames.  12 px is the allowance
// for a frame of 1/60 s; a longer frame (this machine draws about 18 a second, and some stretches are stepped at 1/30 and 1/20 s) is allowed in proportion, since a wall
// that sweeps across a still ship pushes it as fast as the level runs.  The most seen is printed with every session, in px for a 1/60 s frame.
//
// usage: node peregrine/tests/top_messy_fuzz.mjs
//   SESSIONS=12  ACTIONS=400  BASE=3000 (the first seed)      SEED=3004 or SEED=3004,3007 plays those seeds      ENEMIES=off, on or off,on (default: each seed both ways)
//   AT=<seconds> starts every flight there (#at=), to play the handover to the skull: the ship's place and rock are judged in the canyon only
//   PAGE=<index.html>  CHROME=<chrome>  (ANGLE, NOSANDBOX, FULL as in messy_lib)      OUT=<folder> keeps every session's list of actions, and a picture at its first failure
//   IMPOSSIBLE=1 swaps every limit for an impossible one: every kind of check must then fail (SESSIONS=1 ACTIONS=200 is enough)
//   TRACE=<n> (with SEED and ENEMIES) prints every frame drawn during action n: clock, metre, paused, the ship's place as the page reports it and as its outline
//   projects on the picture, the bottom of the box as the page reports it and by the spec, the ship's share of the height, hits so far
// Exit code 1 if a session failed.  A failure prints the seed, how to play it again and the last ten actions before it.  The same seed gives the same actions, but frames
// come at the machine's pace, so a replay does not always land on the same frame.
import {launch,open,wait,SMALL} from './top_messy_lib.mjs';import fs from 'fs';
const E=process.env,IMP=E.IMPOSSIBLE==='1',OUT=E.OUT,TRACE=E.TRACE===undefined?-1:+E.TRACE,SESSIONS=+(E.SESSIONS||12),ACTIONS=+(E.ACTIONS||400),BASE=+(E.BASE||3000);
const seeds=E.SEED?E.SEED.split(',').map(Number):Array.from({length:SESSIONS},(_,i)=>BASE+i),MODES=(E.ENEMIES||'off,on').split(',');
if(OUT)fs.mkdirSync(OUT,{recursive:true});
// ---- every limit goes through lim: the real one, or one that cannot be met
const lim=(real,imp)=>IMP?imp:real;
const LIM={px12:lim(12,-1),tolBox:lim(.6,-1e9),side:lim(4-.2,1e9),tolPic:lim(.5,-1e9),over:lim(0,-1),pausedPx:lim(.5,-1),errs:lim(0,-1),yes:lim(true,'impossible')};
const K={err:'page error or console error',nan:"not a number in the ship's place",box:'TF3 the centre outside its box',side:'TF3 the whole ship less than 4% of the width inside a side',pic:'the ship not wholly on the picture',
  boxTurn:'TF3 the centre outside its box after the picture was turned or resized',sideTurn:'TF3 the whole ship less than 4% of the width inside a side after the picture was turned or resized',picTurn:'the ship not wholly on the picture after the picture was turned or resized',
  own:'the ship outside the box the page reports',rock:'TF5 a point of the ship in rock',still:'still fingers and the ship moved more than 12 px in one frame',stillTurn:'still fingers and the ship moved more than 12 px in one frame, the first flown after the picture was turned or resized',paused:'TF7 something moved while paused',
  panel:'paused without the pause panel, or the panel without pause',offer:'no button on the screen leads back to play',back:'the buttons on the screen do not bring the game back to play',
  slide:'a finger that slid off a button pressed it',clock:'the clock does not run while flying'};
const SIZES=[[393,852],[375,667],[852,393],[667,375]];

// runs in the page once it is up: one look a frame after the page's own frame, the stepped stretches, and the state after an action
function inPage(L,K){
  const G=__game,bad=[],w={frames:0,judged:0,px:0,per60:0};let p1=null,p2=null,turned=false,sinceTurn=false,skipLooks=0,shape='';
  // turned: the picture has changed shape and the ship has not been seen in its place on the new one since (centre in the box, 4% inside the sides, wholly on the picture).
  // The page keeps the ship's place through a turn and brings it in only after RESUME (PROBE=turn and PROBE=turnside), so until then these findings are told apart
  // from the same ones at any other time.
  // sinceTurn: the picture has changed shape and no frame has been flown on the new one yet (the page pauses when the phone is turned).
  const reshaped=()=>{const k=innerWidth+'x'+innerHeight;if(k!==shape){if(shape)turned=sinceTurn=true;shape=k;}};
  const fingers=()=>{let s='';for(const [k,v] of __tm_f)s+=k+':'+Math.round(v[0])+','+Math.round(v[1])+';';return s;},r1=v=>+(+v).toFixed(1);
  const note=(kind,x)=>{if(bad.length<30)bad.push([kind+' (in a frame)',x]);};
  const place=(s,r,at,say)=>{const yc=s.y-r.t,side=Math.min(s.l-r.l,r.l+r.w-s.r)/r.w*100,y0=.38*r.h,y1=r.h-112*r.w/390;
    const inBox=yc>=y0-L.tolBox&&yc<=y1+L.tolBox,inSides=side>=L.side,onPic=s.l>=r.l-L.tolPic&&s.r<=r.l+r.w+L.tolPic&&s.t>=r.t-L.tolPic&&s.b<=r.t+r.h+L.tolPic;
    if(!inBox)say(turned?K.boxTurn:K.box,{...at,y:r1(yc),box:[r1(y0),r1(y1)]});
    if(!inSides)say(turned?K.sideTurn:K.side,{...at,sidePct:+side.toFixed(2),x:r1(s.x-r.l),y:r1(yc)});
    if(!onPic)say(turned?K.picTurn:K.pic,{...at,ship:[s.l-r.l,s.t-r.t,s.r-r.l,s.b-r.t].map(Math.round),picture:[Math.round(r.w),Math.round(r.h)]});
    if(inBox&&inSides&&onPic)turned=false;};
  // skipLooks: a look that falls between a stepped stretch and the page's next drawn frame would project the ship through the camera of the frame before (seen with
  // TRACE: the page's own place at its limit, the projected one 7 px off for that one look), so the two looks after a stepped stretch are left out.
  const look=()=>{reshaped();if(skipLooks>0){skipLooks--;p1=p2=null;return;}const h=G.hero,o={t:G.t,paused:!!G.paused,f:fingers(),W:innerWidth,H:innerHeight,ok:G.mode==='play'&&!!h.alive&&!!G.top};w.frames++;
    if(o.ok){const s=__tm_ship(),r=__tm_rect(),at={t:+G.t.toFixed(2),m:Math.round(__terrain.TS()),size:o.W+'x'+o.H,paused:o.paused};o.x=s.x;o.y=s.y;
      const same=!!p1&&p1.W===o.W&&p1.H===o.H;                                   // the first frame at a new size is the page's to follow in (TOUCH.md V2)
      if((isFinite(s.x+s.y+s.l+s.r+s.t+s.b))!==L.yes)note(K.nan,at);
      if(same)place(s,r,at,note);
      const ov=__tm_over();if(!(ov<=L.over))note(K.rock,{...at,points:ov,x:r1(s.x-r.l),y:r1(s.y-r.t)});
      if(same&&p1.ok&&o.t>=p1.t){const d=Math.hypot(o.x-p1.x,o.y-p1.y),dt=o.t-p1.t;
        if(o.paused&&p1.paused){if(dt===0&&p2&&p2.W===o.W&&p2.H===o.H&&!(d<=L.pausedPx))note(K.paused,{...at,px:+d.toFixed(2)});}   // p2: the first look at a new size can fall before the page has heard of it
        else if(!o.paused&&dt>0&&dt<=.25&&p2&&p2.ok&&p2.W===o.W&&p2.H===o.H&&p2.f===p1.f&&p1.f===o.f){const k=Math.max(1,dt*60);w.judged++;      // the frame in which RESUME takes hold is judged too
          if(!sinceTurn){if(d>w.px)w.px=+d.toFixed(2);if(d/k>w.per60)w.per60=+(d/k).toFixed(2);}
          if(!(d<=L.px12*k))note(sinceTurn?K.stillTurn:K.still,{...at,px:r1(d),frameSeconds:+dt.toFixed(4),allowedPx:r1(12*k),from:[r1(p1.x),r1(p1.y)],to:[r1(o.x),r1(o.y)],fingers:o.f||'none',resumedInThisFrame:p1.paused});}
        if(!o.paused&&!p1.paused)sinceTurn=false; } }
    p2=p1;p1=o;};
  const tick=()=>{__tm_raf(tick);setTimeout(look,0);};__tm_raf(tick);
  // game time stepped without drawing, the fingers held as they are: the ship's place is the page's own (__top), rock is judged with the true shapes
  window.__tf_skip=(sec,dt)=>{const h=G.hero,out={frames:0,per60:0,bad:[]},say=(kind,x)=>{if(out.bad.length<6)out.bad.push([kind+' (stepped frame)',x]);};if(G.mode!=='play'||G.paused||!h.alive||!G.top)return out;          // !G.top: past the cut, in the skull fight, which has no box of this version's
    G.paused=true;let a=__top();const k=Math.max(1,dt*60);
    for(let i=0,n=Math.round(sec/dt);i<n;i++){__simSkip(dt-1e-9,dt);if(G.mode!=='play'||!h.alive||!G.top)break;const q=__top(),d=Math.hypot(q.x-a.x,q.y-a.y),at={t:+G.t.toFixed(2),m:Math.round(__terrain.TS()),framesASecond:Math.round(1/dt)};out.frames++;
      if(d/k>out.per60)out.per60=+(d/k).toFixed(2);
      if((isFinite(q.x+q.y))!==L.yes)say(K.nan,at);
      if(!(d<=L.px12*k))say(K.still,{...at,px:r1(d),allowedPx:r1(12*k),from:[r1(a.x),r1(a.y)],to:[r1(q.x),r1(q.y)]});
      if(!(q.x>=q.box.x0-L.tolBox&&q.x<=q.box.x1+L.tolBox&&q.y>=q.box.y0-L.tolBox&&q.y<=q.box.y1+L.tolBox))say(K.own,{...at,x:r1(q.x),y:r1(q.y),box:Object.values(q.box).map(r1)});
      const ov=__tm_over();if(!(ov<=L.over))say(K.rock,{...at,points:ov,x:r1(q.x),y:r1(q.y)});a=q;}
    G.paused=false;skipLooks=2;return out;};
  window.__tf_state=()=>{reshaped();const h=G.hero,r=__tm_rect(),o={mode:G.mode,skull:!G.top,paused:!!G.paused,alive:!!h.alive,t:G.t,m:Math.round(__terrain.TS()),peace:!!G.peace,hull:G.hull,hits:G.nHits,script:G.ti|0,downed:(G.stat&&G.stat.downed)|0,W:innerWidth,H:innerHeight,pic:r,
      panel:__tm_shown('#paused'),card:__tm_shown('#end'),title:__tm_shown('#title'),sound:(document.getElementById('sound')||{}).textContent||'',btn:{},bad:[]};
    if(G.mode==='play'&&h.alive&&G.top){const q=__top(),s=__tm_ship(),at={t:+G.t.toFixed(2),m:o.m,size:o.W+'x'+o.H,paused:o.paused},say=(kind,x)=>o.bad.push([kind,x]);o.x=s.x;o.y=s.y;
      if(([q.x,q.y,h.x,h.y,h.z,G.tp.u,G.tp.v,q.box.x0,q.box.x1,q.box.y0,q.box.y1,s.x,s.y,s.l,s.r,s.t,s.b].every(v=>typeof v==='number'&&isFinite(v)))!==L.yes)say(K.nan,at);
      place(s,r,at,say);
      if(!(q.x>=q.box.x0-L.tolBox&&q.x<=q.box.x1+L.tolBox&&q.y>=q.box.y0-L.tolBox&&q.y<=q.box.y1+L.tolBox))say(K.own,{...at,x:r1(q.x),y:r1(q.y),box:Object.values(q.box).map(r1)});
      const ov=__tm_over();if(!(ov<=L.over))say(K.rock,{...at,points:ov,x:r1(s.x-r.l),y:r1(s.y-r.t)});}
    // a button counts when it shows, its middle is on the screen and nothing lies over it
    for(const id of ['pause','resume','restart','sound','again','start']){const e=document.getElementById(id);if(!e||!__tm_shown(e))continue;const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,top=document.elementFromPoint(x,y);
      o.btn[id]=[Math.round(x),Math.round(y),x>=0&&y>=0&&x<=innerWidth&&y<=innerHeight&&!!top&&(top===e||e.contains(top))?1:0];}
    o.fr={bad:bad.splice(0),w:{...w}};return o;};
}

let b=await launch(),failed=0,done=0,total=0;const kinds={},fired=new Set();
for(const seed of seeds)for(const mode of MODES){
  let a=seed|0;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},ri=n=>rnd()*n|0,pick=v=>v[ri(v.length)];
  const t0=Date.now(),log=[],bad={},tally={},most={skull:0,realPx:0,real60:0,stepped60:0,frames:0,judged:0,script:0,downed:0,hits:0,lost:0,ended:0};let q,n=0,shot=null,peaceAgain=0,[W,H]=seed%2?[375,667]:[393,852];const size0=W+'x'+H;
  const note=(kind,x)=>{fired.add(kind.replace(/ \((in a frame|stepped frame)\)$/,''));if(!bad[kind]){bad[kind]={n:0,first:{action:n,x},last10:log.slice(-10)};if(!shot)shot='at';}bad[kind].n++;};
  try{
    if(!b.connected)b=await launch();
    q=await open(b,{size:[W,H]});const {p,hand}=q;await q.load(SMALL+(E.AT?'&at='+E.AT:''),mode==='off');await p.evaluate(inPage,LIM,K);
    // every read of the state hands on what the frames since the last read, and the state itself, found
    const st=async()=>{const s=await p.evaluate(()=>__tf_state());for(const [kind,x] of s.fr.bad)note(kind,x);for(const [kind,x] of s.bad)note(kind,x);
      most.realPx=Math.max(most.realPx,s.fr.w.px);most.real60=Math.max(most.real60,s.fr.w.per60);most.frames=s.fr.w.frames;most.judged=s.fr.w.judged;most.script=Math.max(most.script,s.script);most.downed=Math.max(most.downed,s.downed);most.hits=Math.max(most.hits,s.hits);if(s.skull&&s.mode==='play')most.skull=1;return s;};
    await q.tap('#start');await p.waitForFunction('__game.mode==="play"',{timeout:120000,polling:50});await q.frames(2);
    let next=1,errN=0,prev=null,out=0;
    const xy=()=>[rnd()<.1?pick([0,1,W-2,W-1]):ri(W),rnd()<.1?pick([0,1,H-2,H-1]):ri(H)];
    const live=s=>Object.keys(s.btn).filter(id=>s.btn[id][2]),tapBtn=async(s,id,twice)=>{const c=s.btn[id];await hand.tap(c[0],c[1],next++);if(twice)await hand.tap(c[0],c[1],next++);};
    // the buttons on the screen, tapped until the game is in play again.  The beat in which the ship breaks up and the card coming up take real time.
    // A card's buttons are dead for its first 0.4 s (game.js `early`; STATUS.md), so a button is given half a second after it is first seen, and only taps count towards
    // lifting the fingers: three taps that did nothing with fingers held, and the fingers are lifted (which is then a finding)
    const back=async()=>{let lifted=false,taps=0,seen=null;for(let i=0;i<60;i++){const s=await st();if(s.mode==='play'&&!s.paused&&s.alive)return lifted?'only with every finger lifted':'yes';
        const id=['resume','again','start'].find(k=>s.btn[k]&&s.btn[k][2]);if(!id){seen=null;await wait(300);continue;}
        if(id!==seen){seen=id;await wait(500);continue;}
        if(taps>=3&&!lifted&&hand.F.size){await hand.all();lifted=true;}await tapBtn(s,id);taps++;await wait(300);}
      return 'no';};
    for(n=0;n<ACTIONS;n++){
      if(n===TRACE)await p.evaluate(()=>__tm_record(o=>{const q=__top(),rr=__tm_rect();o.row=[+__game.t.toFixed(2),Math.round(__terrain.TS()),o.paused?1:0,+q.x.toFixed(1),+(o.x-rr.l).toFixed(1),+q.y.toFixed(1),+(o.y-rr.t).toFixed(1),+q.box.y1.toFixed(1),+(rr.h-112*rr.w/390).toFixed(1),+__game.tp.v.toFixed(4),o.hits];}));
      const s0=prev||await st(),flying=s0.mode==='play'&&!s0.paused&&s0.alive,ids=[...hand.F.keys()],k=rnd();let act,slid=null;
      if(k<(flying?.52:.22)){ const c=rnd();                                                                              // fingers
        if(!ids.length||(c<.2&&ids.length<3)){const [x,y]=xy();act=['down',next,x,y];await hand.down(next++,x,y);}
        else if(c<.40){const id=pick(ids),[x,y]=rnd()<.12?[pick([-300,W+300]),pick([-300,H+300,ri(H)])]:xy();act=['jump',id,x,y];await hand.move(id,x,y);}
        else if(c<.58){const id=pick(ids),[x,y]=xy(),[x0,y0]=hand.F.get(id),step=Math.max(pick([6,14,40,120]),Math.hypot(x-x0,y-y0)/10);act=['drag',id,x,y,'by',Math.round(step)];await hand.drag(id,x,y,step,1);}
        else if(c<.66){const id=pick(ids),[x,y]=xy(),[x0,y0]=hand.F.get(id),step=Math.max(30,Math.hypot(x-x0,y-y0)/5);act=['scrub',id,x,y];for(const [u,v] of [[x,y],[x0,y0],[x,y]])await hand.drag(id,u,v,step,1);}
        else if(c<.86){const id=pick(ids);act=['up',id];await hand.up(id);}
        else if(c<.93){act=['lost'];await hand.cancel();}
        else{const id=pick(ids),[x,y]=pick([[-40,ri(H)],[W+40,ri(H)],[ri(W),-40],[ri(W),H+60]]);act=['off the picture and up',id,x,y];await hand.move(id,x,y);await hand.up(id);} }
      else if(k<(flying?.66:.62)){ const s=await st(),B=live(s);                                                           // taps
        if(B.length&&rnd()<(flying?.5:.8)){const id=pick(B),twice=rnd()<.2;act=['tap',id,twice?'twice':'once'];await tapBtn(s,id,twice);}
        else{const [x,y]=xy();act=['tap',x,y];await hand.tap(x,y,next++);} }
      else if(k<(flying?.69:.66)){ const s=await st(),B=live(s);                                                           // down on a button, off it, up
        if(B.length){const id=pick(B),c=s.btn[id],id2=next++;act=['slide off',id];await hand.down(id2,c[0],c[1]);await hand.drag(id2,c[0]<W/2?c[0]+90:c[0]-90,c[1]>H/2?c[1]-90:c[1]+90,30,1);await hand.up(id2);slid=[id,s];}
        else{act=['wait',100];await wait(100);} }
      else if(k<(flying?.73:.72)){const m=pick(SIZES.filter(v=>v[0]!==W||v[1]!==H));[W,H]=m;act=['size',W,H];await q.view(W,H);await q.frames(3);}
      else if(k<(flying?.80:.86)){const ms=100+ri(600);act=['wait',ms];await wait(ms);}
      else if(flying&&k<.83){act=['pause, START AGAIN'];let s=await st();if(s.btn.pause&&s.btn.pause[2]){await tapBtn(s,'pause');s=await st();if(s.btn.restart&&s.btn.restart[2]){const twice=rnd()<.3;if(twice)act.push('twice');await tapBtn(s,'restart',twice);}}}
      else if(flying){const sec=+(.5+rnd()*6).toFixed(2),fps=pick([60,60,60,30,20]);act=['step',sec,'s at',fps];const r=await p.evaluate((sec,dt)=>__tf_skip(sec,dt),sec,1/fps);for(const [kind,x] of r.bad)note(kind,x);most.stepped60=Math.max(most.stepped60,r.per60);await q.frames(2);}
      else{const s=await st(),id=['resume','again','start','restart'].find(k=>s.btn[k]&&s.btn[k][2]);if(id){act=['tap',id,'once'];await tapBtn(s,id);}else{act=['wait',200];await wait(200);}}
      log.push(n+':'+act.join(' '));tally[act[0]]=(tally[act[0]]||0)+1;
      if(n===TRACE){await q.frames(3);const rec=await p.evaluate(()=>__tm_stop());console.log(`# frames drawn during action ${log[log.length-1]} [clock, metre, paused, x by __top, x projected, y by __top, y projected, box bottom by the page, by the spec, share of the height, hits]`);for(const r of rec)console.log('#   '+JSON.stringify(r.row));}
      // ---- what must hold after every action
      const s=await st(),size=s.W+'x'+s.H,inPlay=s.mode==='play'&&!s.paused&&s.alive,brief=v=>({mode:v.mode,paused:v.paused,alive:v.alive,panel:v.panel,card:v.card,title:v.title,t:+v.t.toFixed(2)});
      if(!(q.errs.length-errN<=LIM.errs))note(K.err,q.errs.slice(errN).map(e=>e.slice(0,160)));errN=q.errs.length;
      if(prev&&act[0]!=='size'&&prev.mode==='play'&&s.mode==='play'&&prev.paused&&s.paused&&prev.alive&&s.alive&&prev.W===s.W&&prev.H===s.H&&prev.x!==undefined&&s.x!==undefined){const d=Math.hypot(s.x-prev.x,s.y-prev.y);
        if(!(s.t===prev.t&&d<=LIM.pausedPx))note(K.paused,{after:act.join(' '),clock:[prev.t,s.t],px:+d.toFixed(2),size});}
      if(s.mode==='play'?s.alive&&(s.paused===s.panel)!==LIM.yes:(!s.panel)!==LIM.yes)note(K.panel,{...brief(s),size});
      if(slid){const [id,v]=slid,same=v.paused===s.paused&&v.panel===s.panel&&v.title===s.title&&v.sound===s.sound&&(v.mode!=='play'?v.mode===s.mode&&v.card===s.card:s.t>=v.t-.01);
        if(same!==LIM.yes)note(K.slide,{button:id,before:{...brief(v),sound:v.sound},after:{...brief(s),sound:s.sound}});}
      const way=inPlay||(s.mode==='play'&&s.paused&&!!s.btn.resume&&s.btn.resume[2]===1)||(s.mode==='end'&&!!s.btn.again&&s.btn.again[2]===1)||(s.mode==='title'&&!!s.btn.start&&s.btn.start[2]===1);
      const coming=!way&&((s.mode==='play'&&!s.alive)||s.mode==='end');                                    // the ship is breaking up, or the card is still coming: no button is due yet
      if(!coming&&way!==LIM.yes)note(K.offer,{...brief(s),buttons:s.btn,size});
      if(inPlay&&n%25===0){await wait(500);const z=await st();prev=null;if(z.mode==='play'&&!z.paused&&z.alive&&(z.t>s.t)!==LIM.yes)note(K.clock,{clock:[s.t,z.t]});}
      if(s.mode==='end'&&(!prev||prev.mode!=='end'))most.ended++;if(s.mode==='play'&&!s.alive&&(!prev||prev.alive))most.lost++;
      out=inPlay?0:out+1;prev=s;
      if(out>=6||n===ACTIONS-1){const r=await back();tally['brought back']=(tally['brought back']||0)+1;out=0;prev=null;
        if(r!=='yes'&&r!=='no')note('the buttons brought the game back only with every finger lifted',{from:brief(s),size});
        else if((r==='yes')!==LIM.yes)note(K.back,{from:brief(s),buttons:s.btn,size,fingersDown:hand.F.size,got:r});}
      if(mode==='off'&&!s.peace){peaceAgain++;await p.evaluate(()=>__peace(true));}
      if(shot==='at'){shot='done';if(OUT)await p.screenshot({path:`${OUT}/fuzz_${mode}_${seed}_action${n}.png`}).catch(()=>{});}
      total++;
    }
    await hand.all();
  }catch(e){note('the session broke off: '+String(e&&e.message||e).split('\n')[0].slice(0,200),null);}
  done++;const names=Object.keys(bad);if(names.length)failed++;
  console.log(`${names.length?'FAIL':'PASS'} fuzz enemies ${mode} seed ${seed} ${JSON.stringify({actions:n,seconds:Math.round((Date.now()-t0)/1000),startSize:size0,did:tally,frames:{looked:most.frames,judgedWithStillFingers:most.judged,mostPxInOneRealFrame:most.realPx,mostPxPer60thReal:most.real60,mostPxPer60thStepped:most.stepped60},enemies:{scriptStepsRun:most.script,downed:most.downed,hitsTaken:most.hits},flightsEnded:most.ended,reachedTheSkullFight:!!most.skull,peaceSetAgain:peaceAgain,failures:Object.fromEntries(names.map(k=>[k,bad[k].n]))})}`);
  for(const k of names){(kinds[k]=kinds[k]||[]).push(mode+':'+seed);console.log(`#   ${k} (${bad[k].n} times; first at action ${bad[k].first.action} ${JSON.stringify(bad[k].first.x)})\n#   play it again: SEED=${seed} ENEMIES=${mode} node peregrine/tests/top_messy_fuzz.mjs\n#   last ten actions: ${bad[k].last10.join(' | ')}`);}
  if(OUT)fs.writeFileSync(`${OUT}/fuzz_${mode}_${seed}.txt`,log.join('\n')+'\n');
  try{await q.ctx.close();}catch(e){}
}
console.log(`# ${done} sessions, ${total} actions, ${failed} sessions with failures`);console.log('# by kind '+JSON.stringify(kinds));
if(IMP){const miss=Object.values(K).filter(k=>!fired.has(k));console.log(`# impossible numbers: ${Object.values(K).length-miss.length} kinds of check failed as they should, ${miss.length} still passed${miss.length?': '+miss.join('; '):''}`);await b.close();process.exit(miss.length?1:0);}
await b.close();process.exit(failed?1:0);
