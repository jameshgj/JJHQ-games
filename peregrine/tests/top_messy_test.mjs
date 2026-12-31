// The careless thumb against ../game/TOPDOWN.md: one section per rule id (TM TV TF TO TH), then the messy cases (M...).  Written from the spec's words, with real touches (puppeteer / CDP).
// Long stretches of flight are stepped with the page's own __simSkip; the line says so ("stepped").  Enemies are off (__peace).  The TB rules are not tested.
// usage: node peregrine/tests/top_messy_test.mjs
//   PAGE=<index.html>  CHROME=<chrome>  (ANGLE, NOSANDBOX, FULL as in messy_lib)  ONLY=TF,M (a section runs if its name starts with one)
//   OUT=<folder> keeps pictures  SEED=<n> for the random moves (default 7)  SIZES=393x852,375x667  IMPOSSIBLE=1 swaps every limit for an impossible one: every line must FAIL
import {launch,open,wait} from './top_messy_lib.mjs';import fs from 'fs';
const IMP=process.env.IMPOSSIBLE==='1',OUT=process.env.OUT,SEED=+(process.env.SEED||7),ONLY=process.env.ONLY&&process.env.ONLY.split(',');
const SIZES=(process.env.SIZES||'393x852,375x667').split(',').map(s=>s.split('x').map(Number));if(OUT)fs.mkdirSync(OUT,{recursive:true});
// ---- every limit and expected value goes through lim
const lim=(key,real,imp)=>IMP?imp:real;
const le=(v,m)=>v<=lim('max',m,-1e18),ge=(v,m)=>v>=lim('min',m,1e18),is=(v,e)=>JSON.stringify(v)===JSON.stringify(lim('exp',e,'-impossible-')),near=(v,e,tol)=>Math.abs(v-e)<=lim('tol',tol,-1);
let n={PASS:0,FAIL:0,SKIP:0},size='-',cur='',tag='';const passedImp=[];
const say=(id,what,ok,x)=>{const v=ok===null?'SKIP':[ok].flat().every(Boolean)?'PASS':'FAIL';n[v]++;const line=`${v} ${id} ${size} ${tag}${what} ${JSON.stringify(x===undefined?null:x)}`;if(IMP&&v==='PASS')passedImp.push(line.slice(0,160));console.log(line);};
const f=v=>+(+v).toFixed(2),f1=v=>+(+v).toFixed(1);
let seed=SEED;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
let b=await launch();const allErrs=[];let g=null,FPS=0;          // FPS: 0 = the page as it is; 30 or 20 = the slow-frame sections
const page=async(w,h)=>{if(g&&(g.p.isClosed()||g.size[0]!==w||g.size[1]!==h)){await g.ctx.close().catch(()=>{});g=null;}if(!g){g=await open(b,{size:[w,h]});allErrs.push([cur,g.errs]);}return g;};
const fresh=async()=>{if(g){await g.ctx.close().catch(()=>{});g=null;}};
// a new flight by a real tap on START, the run put at s metres; still: the level stands (spd 0) so a place on the picture can be measured
const flight=async(s,still)=>{await g.start(FPS);if(s!=null)await g.at(s,still);};
const shot=async name=>{if(OUT)await g.p.screenshot({path:`${OUT}/${name}_${size}.png`});};
// finger moves. W,H are the picture's; the ship is taken to (x,y) with one or two honest drags, 1 px for 1 px, and the finger lifted
const place=async(x,y)=>{for(let i=0;i<3;i++){const s=await g.S(),dx=x-s.x,dy=y-s.y;if(Math.hypot(dx,dy)<1)break;const [W,H]=g.size,a=Math.max(8,Math.min(W-8,W/2-dx/2)),c=Math.max(70,Math.min(H-8,H/2-dy/2));await g.hand.down(1,a,c);await g.hand.drag(1,a+dx,c+dy,60,1);await g.hand.up(1);if(s.mode!=='play')break;}return g.S();};
const record=()=>g.p.evaluate(()=>__tm_record()),stop=()=>g.p.evaluate(()=>__tm_stop());
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const boxY=(W,H)=>[.38*H,H-112*W/390];

const S={};
S.TM1=async(W,H)=>{ await g.load();await g.p.evaluate(()=>0);await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"&&__game.t>.3',{timeout:120000});const a=await g.S();await g.tap('#pause');const pa=await g.p.evaluate(()=>[...document.querySelectorAll('#paused .seg')].filter(e=>__tm_shown(e)).length);
  say('TM1','a tap on START of the plain page starts the version seen from above',[is(a.top,true),is(pa,0)],{top:a.top,switchRows:pa});
  await g.load('#q=low&mp=.01&chase',false);await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"&&__game.t>.3',{timeout:120000});const c=await g.p.evaluate(()=>({top:!!__game.top}));await g.tap('#pause');
  const t=await g.p.evaluate(()=>document.querySelector('#paused').innerText.replace(/\s+/g,' '));say('TM1','with #chase START starts the chase game, with its VIEW and GUNS switches',[is(c.top,false),is(/VIEW/.test(t),true),is(/GUNS/.test(t),true)],{top:c.top,panel:t.slice(0,90)});
  say('TM1','#raised and #dev stay as they are',null,'the spec gives nothing about them to compare with'); await fresh(); };

S.TV3=async()=>{ for(const [w,h] of [[375,667],[393,852],[430,932],[844,390]]){ size=w+'x'+h;await page(w,h);await g.load('#q=high&mp=.1');
    await g.p.evaluate(()=>{__flyTop(0,'still');});let worst={bare:0,missing:0},n2=0,minSeen=1e9,last=0;const bad=[];
    for(let t=0;t<=64;t+=2){const r=await g.p.evaluate(t=>{const G=__game,E=__engine,T=__terrain;if(t>0){G.paused=false;__simSkip(2-1e-9);}G.paused=true;__layout();E.dbg.off(['rib','glow','mesh','sprite']);__draw();const q=E.dbg.scene();E.dbg.off([]);__draw();let bare=0,n=0;
          for(let j=0;j<=60;j++)for(let i=0;i<=36;i++){const X=Math.min(q.w-1,Math.round(i/36*(q.w-1))),Y=Math.min(q.h-1,Math.round(j/60*(q.h-1)));n++;if(!(q.a[((q.h-1-Y)*q.w+X)*4+3]>0))bare++;}
          const cs=T.TS(),C=__scene.cam,W=E.cam.W,H=E.cam.H,px=H/2/Math.tan(C.fov*Math.PI/360),set=new Set(E.rocks.picked||[]);let seen=0,missing=0;
          for(const o of E.rocks.list){const y=o.s-cs;if(y<-200||y>1500)continue;const v=E.project(o.x,y,o.z);if(!(v[2]>0&&v[0]>=0&&v[0]<=W&&v[1]>=0&&v[1]<=H))continue;if(o.size*px<Math.max(1,Math.hypot(o.x-C.x,y-C.y,o.z-C.h))*4)continue;seen++;if(!set.has(o))missing++;}
          return {bare,n,seen,missing,m:Math.round(cs),mode:G.mode};},t);
      n2++;minSeen=Math.min(minSeen,r.seen);last=r.m;if(r.bare>worst.bare)worst.bare=r.bare;if(r.missing>worst.missing)worst.missing=r.missing;if((r.bare||r.missing)&&bad.length<4){bad.push({t,...r});await shot('TV3_bare_t'+t);}else if(t===2||t===40)await shot('TV3_t'+t);if(r.mode!=='play')break;}
    say('TV3','no bare pixel and no rock block left out, every 2 s from the first second of the level to the last (stepped)',[le(worst.bare,0),le(worst.missing,0),ge(n2,31),ge(minSeen,1),ge(last,7700)],{moments:n2,worstBarePoints:worst.bare,worstBlocksMissing:worst.missing,fewestBlocksSeen:minSeen,lastMetre:last,bad}); }
  await fresh(); };

S.TV4=async()=>{ await page(390,844);size='390x844';await flight(null);await g.play(1.5);
  const meas=()=>g.p.evaluate(()=>{const s=__tm_ship(),r=__tm_rect();return {widthPct:+((s.r-s.l)/r.w*100).toFixed(2),downPct:+((s.y-r.t)/r.h*100).toFixed(2),picture:[r.w,r.h]};});
  const a=await meas(),other={};for(const [w,h] of SIZES){await g.view(w,h);await wait(200);await g.load();await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"&&__game.t>1.5',{timeout:120000});other[w+'x'+h]=await meas();}
  say('TV4','the rule names a 390x844 picture: ship at home is 18% of the width (16 to 20) and its centre 77% down (75 to 79); other sizes printed only',[is(a.picture,[390,844]),ge(a.widthPct,16),le(a.widthPct,20),ge(a.downPct,75),le(a.downPct,79)],{at390x844:a,printedOnly:other});await fresh(); };

S.TF1=async(W,H)=>{ for(const still of [true,false]){ await flight(220,still);await place(W*.5,H*.6);const rows=[];let lag=0,end=0;
    // [name, dx in W, dy in H, px a step]
    for(const [name,dx,dy,step] of [['slow right',.1,0,3],['fast left',-.3,0,45],['one huge jump up and right',.3,-.14,999],['down',0,.18,20],['diagonal, moderate',-.2,-.1,12]]){
      if(!still)await g.at(220,false);
      const x0=W*.5,y0=H*.65;await g.hand.down(1,x0,y0);const a=await g.S();await record();await g.hand.drag(1,x0+dx*W,y0+dy*H,step,1);await g.frames(1);const rec=await stop();
      await wait(100);await g.frames(2);const z=await g.S(),e=Math.hypot(z.x-a.x-dx*W,z.y-a.y-dy*H);
      let l=0;for(const r of rec)if(r.stepped&&r.fx!=null)l=Math.max(l,Math.hypot((r.x-a.x)-(r.fx-x0),(r.y-a.y)-(r.fy-y0)));
      lag=Math.max(lag,l);end=Math.max(end,e);rows.push([name,f1(l),f(e)]);await g.hand.up(1); }
    say('TF1',`five drags from slow to one huge jump, ${still?'level standing':'level flying'}: 1 px for 1 px (within 0.5 px 0.1 s after), never more than 12 px behind`,[le(end,.5),le(lag,12)],{worstAfter:f(end),worstWhileMoving:f(lag),'rows[name,behind,after]':rows}); }
  // the other two ways of reading 1 for 1: a finger put down on the far side of the glass moves the ship the same
  await flight(220,true);await place(W*.5,H*.6);const out=[];for(const [x,y] of [[12,H-12],[W-12,H*.15],[W*.5,H*.3]]){const a=await g.S();await g.hand.down(1,x,y);await g.hand.drag(1,x+(x>W/2?-30:30),y-6,10,1);await wait(100);await g.frames(2);const z=await g.S();await g.hand.up(1);out.push(f(Math.hypot(z.x-a.x-(x>W/2?-30:30),z.y-a.y+6)));await place(W*.5,H*.6);}
  say('TF1','one finger anywhere on the glass (two corners, the middle) drags the ship 1 px for 1 px',[le(Math.max(...out),.5)],{offAfter:out}); };

S.TF2=async(W,H)=>{ const rows=[];let worst=0,turned=0;
  for(const [s,u,v] of [[700,.5,.77],[700,.4,.5],[2900,.5,.77],[2900,.6,.55],[4500,.5,.7],[5750,.5,.6]]){ await flight(s,true);await place(W*u,H*v);await g.hand.down(1,W*.2,H*.6);await g.p.evaluate(()=>{__game.spd=1;});await g.frames(1);
    const y0=(await g.top()).cam.yaw;await record();await g.play(3.05);const rec=await stop();const a=rec[0];let m=0;for(const r of rec)m=Math.max(m,Math.hypot(r.x-a.x,r.y-a.y));const t=await g.top();await g.hand.up(1);
    worst=Math.max(worst,m);turned=Math.max(turned,Math.abs(t.cam.yaw-y0));rows.push({s,u,v,moved:f(m),gameSec:f1(rec.at(-1).t-a.t),yawChange:f1(t.cam.yaw-y0),frames:rec.length,alive:rec.at(-1).alive,hits:rec.at(-1).hits}); }
  say('TF2','a finger held still for 3 s of flight at six places, bends included: the ship keeps its place (0.5 px at most)',[le(worst,.5),ge(turned,3),is(rows.every(r=>r.alive),true)],{worst:f(worst),most_camera_turn:f1(turned),rows}); };

// drag from the middle far past a limit: dir [-1|0|1,-1|0|1]
const push=async(W,H,dir)=>{const x=W*.5,y=H*.55;await g.hand.down(1,x,y);const to=[dir[0]?x+dir[0]*W*1.1:x,dir[1]?y+dir[1]*H*.9:y];await g.hand.drag(1,to[0],to[1],90,1);await wait(150);await g.frames(2);return to;};
S.TF3=async(W,H)=>{ const [y0,y1]=boxY(W,H),dirs={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1],'top left':[-1,-1],'top right':[1,-1],'bottom left':[-1,1],'bottom right':[1,1]};
  await flight(220,true);const rows=[];for(const [name,d] of Object.entries(dirs)){await place(W*.5,H*.6);await push(W,H,d);const s=await g.S();await g.hand.up(1);const x=s.x-s.pic.l,y=s.y-s.pic.t;rows.push({name,d,x:f1(x),y:f1(y),sideL:f1((s.l-s.pic.l)/W*100),sideR:f1((s.pic.l+W-s.r)/W*100)});}
  const R=rows,yLo=Math.min(...R.map(r=>r.y)),yHi=Math.max(...R.map(r=>r.y)),side=Math.min(...R.map(r=>Math.min(r.sideL,r.sideR)));
  say('TF3','dragged far past every side and corner: centre between 38% of the height and 112 px above the bottom (scaled), whole ship 4% of the width inside each side',[ge(yLo,y0-.6),le(yHi,y1+.6),ge(side,4-.2)],{limitsY:[f1(y0),f1(y1)],y:[yLo,yHi],leastSidePct:side,rows:R.map(r=>[r.name,r.x,r.y,r.sideL,r.sideR])});
  say('TF3','the ship does reach the top and the bottom of its box',[le(Math.max(...R.filter(r=>r.d[1]<0).map(r=>r.y)),y0+1.5),ge(Math.min(...R.filter(r=>r.d[1]>0).map(r=>r.y)),y1-1.5)],{limitsY:[f1(y0),f1(y1)],reached:[yLo,yHi]});
  // while the level flies, a thumb scrubbing round the whole glass, at five places (the finger is up while the run is moved, and the picture settles first)
  await flight(100,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});const all=[];for(let k=0;k<5;k++){await g.at(100+k*750,false);await g.frames(8);await g.hand.down(1,W*.5,H*.6);await record();for(let i=0;i<9;i++){await g.hand.move(1,(rnd()*1.6-.3)*W,(rnd()*1.4-.2)*H,1);if(i%3===0)await g.frames(3);}all.push(...await stop());await g.hand.up(1);}
  const P=(await g.S()).pic,a=all.filter(r=>r.alive&&r.mode==='play');const lo=Math.min(...a.map(r=>r.y-P.t)),hi=Math.max(...a.map(r=>r.y-P.t)),sd=Math.min(...a.map(r=>Math.min(r.l-P.l,P.l+W-r.r)/W*100));
  say('TF3','the same while the level flies and the thumb scrubs wildly (every frame judged)',[ge(a.length,60),ge(lo,y0-.6),le(hi,y1+.6),ge(sd,4-.2)],{frames:a.length,y:[f1(lo),f1(hi)],limitsY:[f1(y0),f1(y1)],leastSidePct:f1(sd),seed:SEED}); };

S.TF4=async(W,H)=>{ const back=async(d,to)=>{const a=await g.S();const bx=d[0]?-d[0]:0,by=d[1]?-d[1]:0;await g.hand.move(1,to[0]+bx,to[1]+by,2);await wait(80);await g.frames(1);const one=await g.S();await g.hand.move(1,to[0]+10*bx,to[1]+10*by,2);await wait(120);await g.frames(2);const ten=await g.S();await g.hand.up(1);return {one:f(dist(a,one)),ten:f(dist(a,ten))};};
  await flight(220,true);for(const [name,d] of [['left',[-1,0]],['right',[1,0]],['top',[0,-1]],['bottom',[0,1]]]){await place(W*.5,H*.6);const to=await push(W,H,d),r=await back(d,to);
    say('TF4',`${name} limit of the box, after dragging far past: the first pixel back moves the ship (1 px, then 10 for 10)`,[ge(r.one,.5),near(r.ten,10,.6)],r);}
  for(const [name,d] of [['left wall',[-1,0]],['right wall',[1,0]]]){await flight(1545,true);await g.p.evaluate(()=>__game.hero.fire=1e9);await place(W*.5,H*.62);const to=await push(W,H,d),a=await g.S();const rockAt=d[0]<0?(a.l-a.pic.l)/W*100:(a.pic.l+W-a.r)/W*100,over=await g.p.evaluate(()=>__tm_over()),r=await back(d,to);
    say('TF4',`${name}: the ship stops at the rock, and the first pixel back moves it`,[ge(rockAt,4.8),le(over,0),ge(r.one,.5),near(r.ten,10,1.5)],{stoppedShortOfTheSideBy_pct:f1(rockAt),pointsInRock:over,...r});} };

S.TF5=async(W,H)=>{ seed=SEED;await flight(0,false);let frames=0,bad=0,worst=0,counted=0,lost=[];
  for(let s=0;s<=7200;s+=480){ const st=await g.S();if(st.mode!=='play'||!st.alive)await flight(0,false);
    await g.p.evaluate(s=>{const G=__game;G.hullMax=G.hull=999;G.hero.fire=s%960?1e9:0;},s);await g.at(s,false);await g.frames(8);const o0=await g.p.evaluate(()=>__game.overlaps);await g.hand.down(1,W*.5,H*.7);await record();
    for(let i=0;i<9;i++){const k=rnd();await g.hand.move(1,k<.3?-W*.6:k<.6?W*1.6:rnd()*W,(rnd()*1.5-.3)*H,1);if(rnd()<.3)await g.frames(3);}
    const rec=await stop();counted+=await g.p.evaluate(()=>__game.overlaps)-o0;await g.hand.up(1);for(const r of rec){frames++;if(r.over){bad++;worst=Math.max(worst,r.over);}}if(rec.length&&!rec.at(-1).alive)lost.push(s); }
  say('TF5','wild drags at sixteen places along the level while it flies, guns on and off: never a point of the true outline in rock (every frame judged)',[le(bad,0),le(counted,0),ge(frames,200),le(lost.length,0)],{frames,framesInRock:bad,mostPoints:worst,gameCounted:counted,lostNoseFirstAt:lost,seed:SEED}); };

S.TF6=async(W,H)=>{ const x=W*.4,y=H*.72;await flight(220,true);await place(W*.5,H*.6);
  await g.hand.down(1,x,y);await g.hand.drag(1,x+30,y-25,10);const a=await g.S();await g.hand.up(1);await wait(300);await g.frames(3);const lifted=await g.S();
  say('TF6','lifting the finger leaves the ship where it is',[le(dist(a,lifted),.5)],{moved:f(dist(a,lifted))});
  await g.hand.down(1,W*.8,H*.3);await wait(200);await g.frames(3);const t=await g.S();say('TF6','a new touch far from the ship moves nothing until it moves',[le(dist(lifted,t),.5)],{moved:f(dist(lifted,t))});
  await g.hand.down(2,W*.2,H*.8);await g.frames(2);const d2=await g.S();await g.hand.drag(2,W*.6,H*.5,25);await wait(150);const m2=await g.S();
  say('TF6','a second finger put down and dragged about does nothing',[le(dist(t,d2),.5),le(dist(t,m2),.5)],{onDown:f(dist(t,d2)),afterItsDrag:f(dist(t,m2))});
  await g.hand.drag(1,W*.8-30,H*.3+20,10);await wait(100);await g.frames(2);const first=await g.S();say('TF6','the first finger still steers 1 for 1 with the second held down',[near(first.x-m2.x,-30,.6),near(first.y-m2.y,20,.6)],{moved:[f(first.x-m2.x),f(first.y-m2.y)],asked:[-30,20]});
  await g.hand.up(1);await wait(200);await g.frames(3);const over=await g.S();await g.hand.drag(2,W*.6+25,H*.5+15,10);await wait(100);await g.frames(2);const z=await g.S();await g.hand.up(2);
  say('TF6','the first lifts while the second is down: no jump, and the second takes over',[le(dist(first,over),.5),near(z.x-over.x,25,.6),near(z.y-over.y,15,.6)],{jump:f(dist(first,over)),moved:[f(z.x-over.x),f(z.y-over.y)],asked:[25,15]});
  await g.hand.down(1,x,y);await g.hand.drag(1,x-30,y-10,10);await g.frames(2);const c0=await g.S();await g.hand.cancel();await wait(200);await g.frames(2);const c1=await g.S();await g.hand.down(1,W*.75,H*.35);await g.frames(2);const c2=await g.S();await g.hand.drag(1,W*.75-20,H*.35+20,10);await wait(100);await g.frames(2);const c3=await g.S();await g.hand.up(1);
  say('TF6','a touch the phone takes away (pointercancel) counts as a lift: no jump, and the next finger steers from there',[le(dist(c0,c1),.5),le(dist(c1,c2),.5),near(c3.x-c2.x,-20,.6),near(c3.y-c2.y,20,.6)],{jumpOnCancel:f(dist(c0,c1)),jumpOnNextTouch:f(dist(c1,c2)),moved:[f(c3.x-c2.x),f(c3.y-c2.y)]}); };

const snap=()=>g.p.evaluate(()=>{const G=__game,h=G.hero,b=G.sh[0];return {t:+G.t.toFixed(3),scroll:+G.scroll.toFixed(2),u:+G.tp.u.toFixed(4),v:+G.tp.v.toFixed(4),score:G.score,hull:G.hull,shield:G.shield,bolts:G.sh.length,bolt:b?+b.y.toFixed(2):0,x:+h.x.toFixed(2)};});
const startedFresh=(st,full)=>[is(st.mode,'play'),is(st.paused,false),le(st.t,1.2),le(st.score,200*Math.ceil(st.t)),is(st.hull,full.hull),is(st.shield,full.shield),is(st.hits,0),is(st.broken,0),is(st.panel,false),is(st.card,false)];
const brief=st=>({mode:st.mode,paused:st.paused,t:st.t,score:st.score,hull:st.hull,shield:st.shield,hits:st.hits,rocksBroken:st.broken,x:st.x,y:st.y});
S.TF7=async(W,H)=>{ // P1: the start screen
  await g.load('#q=low&mp=.01',false);await g.p.evaluate(()=>__peace(true));const t0=await g.S();await g.hand.down(1,W*.5,H*.85);await g.hand.drag(1,W*.2,H*.5,30);await g.hand.up(1);await g.hand.tap(W-30,36);await wait(400);const t1=await g.S();
  say('TF7','P1: on the start screen nothing is flown, paused or hit, and there is no pause button',[is(t1.mode,'title'),is(t1.paused,false),le(t1.score,0),le(t1.hits,0),le(dist(t0,t1),.5),is(t1.pauseBtn,false),is(t1.title,true)],{mode:t1.mode,score:t1.score,hits:t1.hits,titleClock:t1.t,moved:f(dist(t0,t1)),pauseButton:t1.pauseBtn});
  await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"&&__game.t>1',{timeout:120000});await g.peace();const full=await g.S();
  say('TF7','P1: one tap on START starts the flight',[is(full.mode,'play'),is(full.title,false),is(full.pauseBtn,true)],{mode:full.mode,t:full.t});
  // P2
  await g.tap('#pause');const a=await snap(),pa=await g.S();await wait(1000);const z=await snap();say('TF7','P2: the pause button stops the ship, shots, clock and score, and shows the panel',[is(z,a),is(pa.paused,true),is(pa.panel,true)],{atPause:a,aSecondLater:z});
  await g.hand.down(1,W*.5,H*.85);await g.hand.drag(1,W*.2,H*.5,40);await g.hand.up(1);const m=await snap(),ms=await g.S();
  say('TF7','a finger dragged over the pause panel, outside its buttons, moves nothing and changes nothing',[is(ms.paused,true),is([m.u,m.v,m.t],[a.u,a.v,a.t])],{before:[a.u,a.v,a.t],after:[m.u,m.v,m.t]});
  const r0=await g.S();await g.tap('#resume');const r1=await snap(),rs=await g.S();say('TF7','P2: one tap on RESUME carries on from there',[is(rs.paused,false),is(rs.panel,false),le(Math.abs(r1.u-a.u)+Math.abs(r1.v-a.v),0),ge(r1.t,a.t),le(r1.t-a.t,.6)],{pausedAt:a.t,then:r1.t,ship:[a.u,a.v,r1.u,r1.v],r0:r0.mode});
  // the finger that moves while paused: a second finger presses pause while the first steers
  await g.at(220,true);await place(W*.5,H*.6);await g.hand.down(1,W*.5,H*.75);await g.hand.drag(1,W*.5+20,H*.75,10);const q=await g.centre('#pause');await g.hand.down(2,q[0],q[1]);await g.hand.up(2);const h0=await g.S();await g.hand.drag(1,W*.2,H*.55,30);const h0b=await g.S();
  const q2=await g.centre('#resume');await g.hand.down(2,q2[0],q2[1]);await g.hand.up(2);await wait(200);await g.frames(2);const h1=await g.S();await g.hand.drag(1,W*.2+25,H*.55,9);await wait(100);await g.frames(2);const h2=await g.S();await g.hand.up(1);
  say('TF7','a finger that moves while paused moves nothing, then or later (a second finger taps pause and RESUME)',[is(h0.paused,true),le(dist(h0,h0b),.5),is(h1.paused,false),le(dist(h0,h1),.5),near(h2.x-h1.x,25,.6),near(h2.y-h1.y,0,.6)],{paused:h0.paused,resumed:!h1.paused,movedWhilePaused:f(dist(h0,h0b)),atResume:f(dist(h0,h1)),then:[f(h2.x-h1.x),f(h2.y-h1.y)]});
  // P3 double taps
  const pc=await g.centre('#pause');await g.hand.tap(...pc);await g.hand.tap(...pc);const d1=await g.S();
  say('TF7','P3: a fast double tap on the pause button ends paused (where two taps would)',[is(d1.paused,true),is(d1.panel,true),is(d1.mode,'play')],{paused:d1.paused,panel:d1.panel});
  if(!d1.paused)await g.tap('#pause');const rc=await g.centre('#resume');await g.hand.tap(...rc);await g.hand.tap(...rc);const d2=await g.S();say('TF7','P3: a double tap on RESUME ends flying, nothing else pressed',[is(d2.paused,false),is(d2.panel,false),is(d2.mode,'play')],{paused:d2.paused,mode:d2.mode});
  // P5 sound
  const label=()=>g.p.evaluate(()=>document.querySelector('#sound').textContent),rms=async()=>{let m=0;for(let i=0;i<8;i++){await wait(120);m=Math.max(m,...await g.p.evaluate(()=>__tm_rms()),0);}return m;};
  const loud=await rms();await g.tap('#pause');const l0=await label(),sc=await g.centre('#sound');await g.hand.tap(...sc);const l1=await label();await g.hand.tap(...sc);await g.hand.tap(...sc);const l2=await label();await g.tap('#resume');const off1=await rms();await g.tap('#pause');await g.tap('#restart');const off2=await rms();await g.tap('#pause');const l3=await label();await g.tap('#sound');await g.tap('#resume');const on=await rms();
  say('TF7','P5: SOUND answers one tap, a double tap leaves it, and OFF silences the output, through a restart too',[is(/ON/.test(l0),true),is(/OFF/.test(l1),true),is(/OFF/.test(l2),true),is(/OFF/.test(l3),true),ge(loud,.001),le(off1,.0001),le(off2,.0001),ge(on,.001)],{labels:[l0,l1,l2,l3],outputRms:{before:loud,off:off1,offAfterRestart:off2,onAgain:on}});
  // P6 START AGAIN
  await g.at(900,false);await place(W*.5,H*.6);await g.p.evaluate(()=>{const G=__game;G.paused=true;G.scroll=G.s0+700;__simSkip(2.5);G.paused=false;G.score=999;G.hull=2;G.shield=1;});const before=await g.S();await g.tap('#pause');const sa=await g.centre('#restart');await g.hand.tap(...sa);await g.hand.tap(...sa);const nw=await g.S();await g.peace();const sn=await snap();
  say('TF7','P6, P3: a double tap on START AGAIN is one clean start: score 0, hull and shield full, rocks standing, nothing left over',[...startedFresh(nw,full),ge(before.broken,1),le(sn.bolts,20),near(sn.u,.5,.001)],{before:brief(before),after:brief(nw),bolts:sn.bolts,u:sn.u});
  // E1, E3: lose the ship against the standing rock (guns held off by the hook hero.fire)
  await g.at(880,false);await g.p.evaluate(()=>{__game.hero.fire=1e9;});await g.p.waitForFunction('!__game.hero.alive',{timeout:240000,polling:50});const beat=await g.S(),bs=await snap();
  await g.hand.tap(W-30,36);await g.hand.down(1,W*.5,H*.8);await g.hand.drag(1,W*.2,H*.5,40);await g.hand.up(1);const beat2=await g.S();
  say('TF7','E3, P2: during the breaking-up beat no pause button is offered and touches do nothing',[is(beat.pauseBtn,false),is(beat2.paused,false),is(beat2.panel,false),is([(await snap()).u,(await snap()).v],[bs.u,bs.v])],{button:beat.pauseBtn,paused:beat2.paused,mode:beat2.mode});
  await g.p.waitForFunction('__game.mode==="end"&&__tm_shown("#again")',{timeout:240000,polling:100});await wait(900);const card=await g.p.evaluate(()=>document.querySelector('#end').innerText.replace(/\s+/g,' ')),c0=await snap(),ag=await g.centre('#again');
  say('TF7','E1: the card says what happened and offers FLY AGAIN; no pause button',[is(/rock|hull|nose/i.test(card),true),is(/FLY AGAIN/.test(card),true),is((await g.S()).pauseBtn,false)],{card:card.slice(0,150)});
  await g.hand.tap(W*.1,H*.9);await g.hand.down(1,W*.1,H*.92);await g.hand.drag(1,ag[0],ag[1],60);await g.hand.up(1);const e1=await g.S();const c1=await snap();
  say('TF7','E3: a tap outside the buttons, and a finger that slides onto FLY AGAIN, do nothing',[is(e1.mode,'end'),is([c1.u,c1.v,c1.score],[c0.u,c0.v,c0.score]),is(e1.paused,false)],{mode:e1.mode});
  if(e1.mode==='end'){await g.hand.down(1,ag[0],ag[1]);await g.hand.drag(1,W*.1,H*.92,60);await g.hand.up(1);await wait(200);}const e2=await g.S();say('TF7','E3: a finger that goes down on FLY AGAIN and slides off does nothing',[is(e2.mode,'end'),is(e2.card,true)],{mode:e2.mode});
  if(e2.mode==='end'){await g.tap('#again');}const e3=await g.S();await g.peace();say('TF7','E1, P6: one tap on FLY AGAIN starts fresh',startedFresh(e3,full),brief(e3));
  // E2: the end of the level
  await g.p.evaluate(()=>{const G=__game;G.paused=true;__flyTop(70,'still');});await g.p.waitForFunction('__tm_shown("#again")',{timeout:240000,polling:100});await wait(900);const c2=await g.p.evaluate(()=>({card:document.querySelector('#end').innerText.replace(/\s+/g,' '),score:__game.score,mode:__game.mode}));
  say('TF7','E2: the end of the level (stepped) shows the card with the score',[is(c2.mode,'end'),is(c2.card.includes(c2.score.toLocaleString('en-US')),true),ge(c2.score,1)],{score:c2.score,card:c2.card.slice(0,120)});
  const ag2=await g.centre('#again');await g.hand.tap(...ag2);await g.hand.tap(...ag2);await wait(200);await g.peace();const e4=await g.S();say('TF7','E2, P3: a double tap on FLY AGAIN is one clean start',startedFresh(e4,full),brief(e4)); };

// how far the plumes reach below the ship's tail, as a share of the ship's width (read from the picture itself, in the frame just drawn)
const PLUME=()=>{__draw();const gl=document.getElementById('gl'),r=__tm_rect(),s=__tm_ship(),w=s.r-s.l,c=document.createElement('canvas');c.width=r.w;c.height=r.h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(gl,0,0,r.w,r.h);const X0=Math.round(s.x-w*.2),Wd=Math.round(w*.4),Y0=Math.round(s.b+2),H=Math.min(Math.round(w*2),Math.round(r.h-Y0)),d=x.getImageData(X0,Y0,Wd,H).data;let low=0,count=0;for(let j=0;j<H;j++)for(let i=0;i<Wd;i++){const k=(j*Wd+i)*4;if(d[k+2]>190&&d[k+2]>d[k]+25){count++;low=Math.max(low,j+2);}}return {length:+(low/w).toFixed(2),lit:+(count/(w*w)).toFixed(3),y:Math.round(s.y)};};
S.TF8=async(W,H)=>{ await g.load('#q=high&mp=.25');await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"',{timeout:120000});await g.peace();await g.at(220,true);await place(W*.5,H*.6);
  const glide=async(x0,y0,x1,y1,step)=>{await g.hand.down(1,x0,y0);await record();await g.hand.stream(1,x1,y1,step);const tStop=await g.p.evaluate(()=>__game.t);await g.play(.6);const rec=await stop();await g.hand.up(1);const late=rec.find(r=>r.t>=tStop+.4)||rec.at(-1);const m=rec.filter(r=>r.stepped&&r.fx!=null),mv=m.filter((r,i)=>i&&(r.fx!==m[i-1].fx||r.fy!==m[i-1].fy));const sp=mv.length>1?Math.hypot(mv.at(-1).fx-mv[0].fx,mv.at(-1).fy-mv[0].fy)/(mv.at(-1).t-mv[0].t):0;return {rec,late,speed:Math.round(sp)};};
  const R=await glide(W*.2,H*.7,W*.85,H*.7,28),L=await glide(W*.85,H*.7,W*.2,H*.7,28);
  const rm=Math.max(...R.rec.map(r=>r.roll)),lm=Math.min(...L.rec.map(r=>r.roll));
  say('TF8','a fast real drag sideways banks the ship to about 30 degrees, each way',[ge(rm,24),le(rm,34),le(lm,-24),ge(lm,-34)],{right:f1(rm),left:f1(lm)});
  say('TF8','level again within 0.4 s of the finger stopping',[le(Math.abs(R.late.roll),2),le(Math.abs(L.late.roll),2)],{rollAt04s:[f1(R.late.roll),f1(L.late.roll)]});
  await place(W*.5,H*.75);const U=await glide(W*.5,H*.9,W*.5,H*.55,24);const pm=Math.min(...U.rec.map(r=>r.pitch));
  say('TF8','moving up the picture dips the nose a little, and it comes back',[le(pm,-2),ge(pm,-15),le(Math.abs(U.late.pitch),1.5)],{dip:f1(pm),after04s:f1(U.late.pitch)});
  // plumes: measured on the picture, at one place: first at rest there, then passing it on the way up (the game held for each reading)
  await place(W*.5,H*.6);await g.play(.6);await g.p.evaluate(()=>__game.paused=true);const rest=await g.p.evaluate(PLUME);await shot('TF8_rest');await g.p.evaluate(()=>__game.paused=false);
  await place(W*.5,H*.75);await g.hand.down(1,W*.5,H*.9);await g.hand.stream(1,W*.5,H*.9-H*.15,22);await g.frames(1);await g.p.evaluate(()=>__game.paused=true);const moving=await g.p.evaluate(PLUME),vy=await g.p.evaluate(()=>+__game.hero.vy.toFixed(1));await shot('TF8_up');await g.p.evaluate(()=>__game.paused=false);await g.hand.up(1);
  say('TF8','the plumes are longer while moving up than at rest at the same place (length in ship widths, read from the picture at #q=high&mp=.25)',rest.length?[ge(moving.length,rest.length*1.1),near(moving.y,rest.y,25)]:null,{atRest:rest,movingUp:moving,pushDrivingThem:vy});
  // the hitting shape stays level: the box's sides while banked and once level, ship on the same spot
  await g.at(1545,true);await g.p.evaluate(()=>__game.hero.fire=1e9);await place(W*.45,H*.65);await g.hand.down(1,W*.3,H*.8);await g.hand.drag(1,W*.3+50,H*.8,25,1);await g.p.evaluate(()=>__game.paused=true);const bk=await g.p.evaluate(()=>({roll:__game.hero.roll,box:__top().box}));await g.p.evaluate(()=>__game.paused=false);await g.play(.7);const lv=await g.p.evaluate(()=>({roll:__game.hero.roll,box:__top().box}));await g.hand.up(1);
  say('TF8','for the eye only: the limits against rock are the same while banked as when level again',[ge(Math.abs(bk.roll),10),le(Math.abs(lv.roll),1),near(bk.box.x0,lv.box.x0,1),near(bk.box.x1,lv.box.x1,1)],{rollBanked:f1(bk.roll),banked:[f1(bk.box.x0),f1(bk.box.x1)],level:[f1(lv.box.x0),f1(lv.box.x1)]}); };

// follow every bolt from the frame it appears to the frame it is gone
const BOLTS=()=>{const G=__game,E=__engine,T=__terrain,seen=new Map(),born=[],gone=[];window.__tm_b={born,gone};window.__tm_record(o=>{const live=new Set(G.sh),r=__tm_rect();for(const q of G.sh){let k=seen.get(q);if(!k){k={};seen.set(q,k);const yaw=__aimCam().yaw;born.push({t:G.t,dx:q.x-G.hero.x,y:q.y,off:Math.atan2(q.ux,q.uy)*180/Math.PI-yaw,uz:q.uz});}k.q={x:q.x,y:q.y,z:q.z,ux:q.ux,uy:q.uy,s:T.TS()+q.y};}
    for(const [b,k] of seen)if(!live.has(b)&&!k.done){k.done=1;const q=k.q,v=E.project(q.x,q.y,q.z),down=v[1]/E.cam.H*100;let rock=false;for(let d=0;d<=60;d+=2)if(T.floorH(q.x+q.ux*d,q.s+q.uy*d)>q.z-1){rock=true;break;}const ys=q.s-T.TS();if(!rock&&G.fl.some(f=>Math.abs(f.x-q.x)<8&&f.y-ys>-20&&f.y-ys<90))rock=true;gone.push({down:+down.toFixed(1),rock,on:v[0]>=0&&v[0]<=E.cam.W});}});};
S.TF9=async(W,H)=>{ const run=async(s,drag)=>{await flight(s,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});await g.p.evaluate(BOLTS);await g.play(.3);const t0=await g.p.evaluate(()=>__game.t);if(drag){await g.hand.down(1,W*.5,H*.7);let i=0;while(await g.p.evaluate(()=>__game.t)<t0+3){await g.hand.move(1,W*(.5+.12*Math.sin(i++/3)),H*.7,1);}await g.hand.up(1);}else await g.play(3);await stop();
      return g.p.evaluate(t0=>{const {born,gone}=__tm_b,t1=__game.t,B=born.filter(q=>q.t>t0),dur=t1-t0;const times={};for(const q of B){const k=q.t.toFixed(4);(times[k]=times[k]||[]).push(q);}const P=Object.values(times);
        const early=gone.filter(q=>!q.rock&&q.on&&q.down>4);return {gameSec:+dur.toFixed(2),pairsASecond:+(B.length/2/dur).toFixed(2),inPairs:P.every(a=>a.length%2===0),sides:P[0]&&P[0].map(q=>+q.dx.toFixed(2)),worstAngle:+Math.max(...B.map(q=>Math.abs(q.off))).toFixed(1),climb:B.some(q=>q.uz),gone:gone.length,vanishedOnPictureWithNoRock:early.length,early:early.slice(0,4)};},t0);};
  const a=await run(700,false),c=await run(700,true),d=await run(2900,false);
  for(const [name,r] of [['no finger down',a],['a thumb wagging',c],['in a bend',d]])say('TF9',`${name}: the guns fire by themselves, in pairs from two wing guns, about 8 pairs a second (7 to 9)`,[ge(r.pairsASecond,7),le(r.pairsASecond,9),is(r.inPairs,true),ge(r.sides?Math.abs(r.sides[1]-r.sides[0]):0,4),le(r.sides?Math.abs(r.sides[1]-r.sides[0]):99,7)],{gameSec:r.gameSec,pairsASecond:r.pairsASecond,gunOffsets_m:r.sides});
  say('TF9','the bolts go straight down the canyon (within 10 degrees of the camera\'s heading)',[le(a.worstAngle,10),le(c.worstAngle,10),le(d.worstAngle,10),is(a.climb||c.climb||d.climb,false)],{worstDegrees:[a.worstAngle,c.worstAngle,d.worstAngle]});
  say('TF9','every bolt stays until it hits rock or leaves the top of the picture',[ge(a.gone+c.gone+d.gone,60),le(a.vanishedOnPictureWithNoRock+c.vanishedOnPictureWithNoRock+d.vanishedOnPictureWithNoRock,0)],{gone:[a.gone,c.gone,d.gone],vanished:[a.vanishedOnPictureWithNoRock,c.vanishedOnPictureWithNoRock,d.vanishedOnPictureWithNoRock],examples:a.early.concat(c.early,d.early).slice(0,4)});
  // the aim line
  const rows=[];await flight(500,true);for(const u of [.3,.7]){await place(W*u,H*.7);await g.play(.3);rows.push(await g.p.evaluate(()=>{const L=__tm_hud(),s=__tm_ship(),r=__tm_rect();const line=L.filter(o=>o.op==='stroke'&&o.pts.length>1&&Math.abs(o.pts[0][0]-s.x)<25&&o.pts[0][1]<s.y&&o.pts.at(-1)[1]<r.h*.3);const a=line[0];return {n:line.length,style:a&&a.style,from:a&&a.pts[0].map(Math.round),to:a&&a.pts.at(-1).map(Math.round),ship:[Math.round(s.x),Math.round(s.y)],mid:Math.round(r.w/2)};}));}
  say('TF9','a faint line ahead of the ship, leaning toward the middle as it goes up (ship left, then right)',rows.map(q=>[ge(q.n,1),is(q.from?Math.abs(q.to[0]-q.mid)<Math.abs(q.from[0]-q.mid)*.7:false,true)]).flat(),rows); };

// free width at the ship's height, metre by metre, and what stands free in the channel (flood from the two edges)
const GAPS=()=>{const T=__terrain,h=__game.hero;const r=h.roll,p=h.pitch;h.roll=h.pitch=0;__ship.pose&&__ship.pose();const pts=__ship.points(),low=Math.min(...pts.map(q=>q[3]-h.z))-.3,xs=pts.map(q=>q[1]-h.x),span=Math.max(...xs)-Math.min(...xs),rel=h.z-T.baseAt(T.TS()+h.y);h.roll=r;h.pitch=p;
  const L=7800,X=141,g=new Uint8Array(X*L);for(let s=0;s<L;s++){const q=T.canyonAt(s),z=T.baseAt(s)+rel+low;for(let i=0;i<X;i++)if(T.floorH(q.c+i-70,s)>z)g[s*X+i]=1;}
  const widest=s=>{let best=0,run=0;for(let i=0;i<=X;i++){if(i<X&&!g[s*X+i])run++;else{best=Math.max(best,run);run=0;}}return best;};let narrow=1e9,at=0;for(let s=0;s<L;s++){const w=widest(s);if(w<narrow){narrow=w;at=s;}}
  const seen=new Uint8Array(X*L),st=[],nb=k=>{const s=k/X|0,i=k%X,o=[];if(i>0)o.push(k-1);if(i<X-1)o.push(k+1);if(s>0)o.push(k-X);if(s<L-1)o.push(k+X);return o;};
  for(let s=0;s<L;s++)for(const i of [0,X-1])if(g[s*X+i]&&!seen[s*X+i]){seen[s*X+i]=1;st.push(s*X+i);}while(st.length)for(const m of nb(st.pop()))if(g[m]&&!seen[m]){seen[m]=1;st.push(m);}
  const isl=[];for(let k=0;k<X*L;k++)if(g[k]&&!seen[k]){let n=0,sx=0,s0=1e9,s1=-1,x0=99,x1=-99;seen[k]=1;st.push(k);while(st.length){const q=st.pop(),s=q/X|0,x=q%X-70;n++;sx+=x;x0=Math.min(x0,x);x1=Math.max(x1,x);s0=Math.min(s0,s);s1=Math.max(s1,s);for(const m of nb(q))if(g[m]&&!seen[m]){seen[m]=1;st.push(m);}}
    if(n<4)continue;let gap=1e9;for(let s=s0;s<=s1;s++)gap=Math.min(gap,widest(s));const x=sx/n,w=T.canyonAt(Math.round((s0+s1)/2)).w;isl.push({s0,s1,x:+x.toFixed(1),xSpan:[x0,x1],floorHalf:+w.toFixed(1),centreThird:Math.abs(x)<=w/3,gapLeft:gap,shoot:T.STACKS.some(q=>q[11]&&q[0]>=s0-8&&q[0]<=s1+8)});}
  return {narrow,at,span:+span.toFixed(1),shipAboveFloor:+rel.toFixed(1),ceilingLeast:Math.min(...[0,900,1300,3000,5000,7000].map(s=>T.ceilAt?T.ceilAt(s):999)),isl};};
S.TO1=async()=>{ await flight(0,true);const r=await g.p.evaluate(GAPS);
  say('TO1','no gap narrower than 33 m (and 2.5 ships) at the ship\'s height, every metre of the 7,800 (from the true shapes)',[ge(r.narrow,33),ge(r.narrow,2.5*r.span)],{narrowest:r.narrow,atMetre:r.at,shipSpan:r.span,shipAboveFloor:r.shipAboveFloor});
  say('TO1','nothing hangs down to the ship\'s height across the way',null,'the true shapes the page gives (floorH) are a height field and cannot show an overhang; TV3 pictures are for the eye'); };
S.TO2=async(W,H)=>{ await flight(0,true);const r=await g.p.evaluate(GAPS);const inCh=r.isl.filter(i=>i.xSpan[0]<=i.floorHalf&&i.xSpan[1]>=-i.floorHalf),beside=r.isl.filter(i=>!inCh.includes(i)),sh=inCh.filter(i=>i.shoot),aside=inCh.filter(i=>!i.shoot);r.isl=inCh;
  say('TO2','every rock standing in the channel can be shot and stands on the centre third of the floor, or stands aside and leaves 33 m',[ge(r.isl.length,1),is(sh.every(i=>i.centreThird),true),is(aside.every(i=>i.gapLeft>=33),true)],{rocks:r.isl.map(i=>({at:i.s0,x:i.x,floorHalf:i.floorHalf,shoot:i.shoot,gapLeft:i.gapLeft})),besideTheFloorNotCounted:beside.map(i=>[i.s0,i.x,i.floorHalf])});
  const seen=[],broke=[];for(const i of r.isl){const s=(i.s0+i.s1)/2;await g.p.evaluate(s=>{const G=__game;G.paused=true;G.scroll=G.s0+s-262;G.paused=false;__simSkip(1/60);G.paused=true;},s);await g.frames(2);
    seen.push(await g.p.evaluate((s,x)=>{__draw();const T=__terrain,E=__engine,c=T.canyonAt(s).c,v=E.project(c+x,s-T.TS(),T.baseAt(s)+25);return {rock:Math.round(s),ahead:Math.round(s-T.TS()),on:v[2]>0&&v[0]>0&&v[0]<E.cam.W&&v[1]>0&&v[1]<E.cam.H,downPct:Math.round(v[1]/E.cam.H*100)};},s,i.x));}
  say('TO2','each such rock is in the picture 2 s (250 m at 125 m/s) before it reaches the ship',[ge(seen.length,1),is(seen.every(q=>q.ahead>=250&&q.on),true)],seen);
  for(const i of sh){await flight(0,false);const s=(i.s0+i.s1)/2;if(s>700)await g.at(s-600,true);await g.p.evaluate(()=>{const G=__game;G.hero.fire=1e9;});await g.at(s-300,true);const standing=await g.p.evaluate(s=>__terrain.STACKS.some(k=>k[11]&&Math.abs(k[0]-s)<14&&!k[5]),s);
    const x=await g.p.evaluate((s,x)=>{const T=__terrain;return __tm_css(T.canyonAt(s).c+x,__game.hero.y,__game.hero.z)[0];},s,i.x);await place(x,H*.78);await g.p.evaluate(()=>{__game.hero.fire=0;__game.spd=1;});await g.p.waitForFunction(s=>__terrain.TS()>s||!__game.hero.alive,{timeout:240000,polling:50},s+20);
    broke.push(await g.p.evaluate((s,standing)=>({standingWhenTheThumbArrived:standing,rock:Math.round(s),broken:__terrain.STACKS.some(k=>k[11]&&Math.abs(k[0]-s)<14&&k[5]),alive:__game.hero.alive}),s,standing));}
  say('TO2','a thumb that puts the ship in line with a standing rock and waits shoots it apart and gets through',[ge(broke.length,1),is(broke.every(q=>q.broken&&q.alive),true)],broke); };

// drive the ship into a wall with a real thumb: saw at it (back 15, in 60) and keep on, recording hull and rock each frame
S.TO3=async(W,H)=>{ const dt=()=>FPS||60;
  for(const [side,d] of [['left',-1],['right',1]]){ await flight(1545,true);await g.p.evaluate(()=>{__game.hero.fire=1e9;__game.spd=0;});await place(W*.5,H*.65);const h0=await g.S();await g.hand.down(1,W*.5,H*.8);await record();let x=W*.5,texts=[],why=null;const t0=h0.hull;
    for(let i=0;i<60;i++){x+=d*45;await g.hand.move(1,x,H*.8,1);if(i%2){x-=d*15;await g.hand.move(1,x,H*.8,1);}if(!why){const s=await g.p.evaluate(()=>__game.nHits?{dmg:[__game.dmg.head,__game.dmg.why],texts:__tm_hud().filter(o=>o.op==='text').map(o=>o.text)}:null);if(s){why=s.dmg;texts=s.texts;}}const q=await g.S();if(!q.alive||(i>20&&why&&q.t>h0.t+4))break;}
    const rec=await stop();await g.hand.up(1);const drops=[];let was=t0,over=0;for(const r of rec){if(r.hull<was){drops.push(+r.t.toFixed(2));was=r.hull;}if(r.over)over++;}const gaps=drops.slice(1).map((t,i)=>+(t-drops[i]).toFixed(2));const head=(side==='left'?'LEFT':'RIGHT')+' WING DAMAGED';
    say('TO3',`a real thumb driving the ship into the ${side} wall: that wing, one hull point, never two within a second, the ship held off the rock`,[ge(drops.length,1),is(why&&why[0],head),le(over,0),is(gaps.every(v=>v>=.95),true),is(t0-was,drops.length)],{dropsAt:drops,gaps,hull:[t0,was],framesInRock:over,said:why});
    say('TO3',`the HUD says which part and why (${side})`,[is(!!why&&texts.includes(why[0])&&texts.includes(why[1]),true),is(/into|rock|wall/i.test(why?why[1]:''),true)],{why,drawn:texts.slice(0,12)}); }
  // nose-first: the guns held off, the thumb puts the ship under the first standing rock and rests
  await flight(400,true);await g.p.evaluate(()=>{__game.hero.fire=1e9;});await g.at(880,true);const stood=await g.p.evaluate(()=>__terrain.STACKS.some(k=>k[11]&&k[0]===1080&&!k[5]));await place(W*.5,H*.75);await g.hand.down(1,W*.5,H*.8);await g.p.evaluate(()=>{__game.spd=1;});await g.p.waitForFunction('!__game.hero.alive||__terrain.TS()>1160',{timeout:240000,polling:50});const st=await g.S();await g.hand.up(1);
  await g.p.waitForFunction('__tm_shown("#again")||__game.hero.alive',{timeout:240000,polling:100});const card=await g.p.evaluate(()=>document.querySelector('#end').innerText.replace(/\s+/g,' '));
  say('TO3','carried nose-first into the face of a rock the ship is lost, and the card says so',[is(stood,true),is(st.alive,false),is(/nose|rock/i.test(st.why),true),is(/rock/i.test(card),true)],{rockStanding:stood,alive:st.alive,why:st.why,atMetre:st.m,card:card.slice(0,120)});
  // a wall sweeping across a still ship: thumb parks it near a side and rests; the long stretch is stepped
  const runs=[];for(const from of [700,1500,2150,2950,3750,4500,5750,6500])for(const u of [.2,.8]){ await flight(from,true);await g.p.evaluate(()=>{const G=__game;G.hero.fire=1e9;for(const k of __terrain.STACKS)if(k[11])k[5]=1;});await place(W*u,H*.7);await g.hand.down(1,W*.5,H*.85);
      runs.push(await g.p.evaluate((from,u,dt)=>{const G=__game;G.spd=1;G.hullMax=G.hull=4;const h0=G.nHits;let moved=0,most=0,over=0,was=G.tp.u*innerWidth;for(let i=0;i<3*dt&&G.hero.alive&&G.mode==='play';i++){__simSkip(1/dt-1e-9,1/dt);const x=G.tp.u*innerWidth,d=Math.abs(x-was);was=x;moved+=d;most=Math.max(most,d);if(G.hero.alive&&__tm_over())over++;}return {from,u,moved:+moved.toFixed(1),most:+most.toFixed(1),hits:G.nHits-h0,over,lost:!G.hero.alive,why:G.hero.alive?'':G.why};},from,u,dt()));await g.hand.up(1); }
  const pushed=runs.filter(r=>r.moved>3),hurt=runs.filter(r=>r.hits||r.lost);
  say('TO3','a wall that sweeps across a still ship in a bend pushes it aside and does no damage (16 places, 3 s each, stepped)',[ge(pushed.length,1),le(hurt.length,0),le(runs.reduce((a,r)=>a+r.over,0),0)],{pushed:pushed.map(r=>[r.from,r.u,r.moved,r.most]),damagedOrLost:hurt}); };

S.TO4=async(W,H)=>{ const [y0,y1]=boxY(W,H),dt=FPS||60,rows=[];
  // park with a real thumb in nine places of the box (corners and edges by dragging past them), rest the finger, and step the whole level
  for(const [a,c] of [[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]){ await flight(0,true);await place(W*.5,(y0+y1)/2);await g.hand.down(1,W*.5,H*.55);await g.hand.drag(1,W*(.5+a*1.1),H*.55+c*H*.9,120,1);const p=await g.S();
    rows.push(await g.p.evaluate((dt,park)=>{const G=__game;G.spd=1;G.scroll=G.s0;let over=0,i=0;for(;i<80*dt&&G.mode==='play';i++){__simSkip(1/dt-1e-9,1/dt);if(G.hero.alive&&i%3===0&&__tm_over())over++;}return {park,alive:G.hero.alive,mode:G.mode,hits:G.nHits,over,counted:G.overlaps,m:Math.round(__terrain.TS()),sec:+(i/dt).toFixed(1),why:G.hero.alive?'':G.why};},dt,[a,c,Math.round(p.x),Math.round(p.y)]));await g.hand.up(1);}
  say('TO4',`parked in nine places of its box (corners, edges, middle), thumb resting: never lost to rock from start to end (stepped at ${dt} a second)`,[is(rows.every(r=>r.alive&&r.mode==='end'),true),le(Math.max(...rows.map(r=>r.over)),0),le(Math.max(...rows.map(r=>r.counted)),0)],{'rows[park,alive,hits,end m,sec]':rows.map(r=>[r.park,r.alive,r.hits,r.m,r.sec,...(r.why?[r.why]:[])])});
  // one whole flight in real time, finger resting
  await flight(null);await g.hand.down(1,W*.6,H*.8);await record();await g.p.waitForFunction('__game.mode!=="play"||!__game.hero.alive',{timeout:600000,polling:200});const rec=await stop();const s=await g.S();await g.hand.up(1);
  const sp=await (async()=>{await flight(300);await g.play(.5);const a=await g.p.evaluate(()=>[__terrain.TS(),__game.t]);await g.play(2);const b=await g.p.evaluate(()=>[__terrain.TS(),__game.t]);return (b[0]-a[0])/(b[1]-a[1]);})();
  say('TO4','one whole flight in the page\'s own loop with a resting thumb: 7,800 m at 125 m/s, about 63 s, the ship not lost',[is(s.alive,true),ge(s.m,7800),ge(s.t,61),le(s.t,66),near(sp,125,1.5)],{alive:s.alive,metres:s.m,gameSec:s.t,speed:f1(sp),frames:rec.length,hull:s.hull}); };

// what the HUD paints between 20% and 86% down, the banners, and the elements of the page, over a flight with a bump in it
const LOOK=()=>{const G=__game,L=__tm_hud(),s=__tm_ship(),r=__tm_rect(),H=r.h,W=r.w,o={others:[],aim:0,nums:0,onShip:0,banner:0,bannerLow:0,texts:[],topCentre:[],dom:[]};
  for(const q of L){const [x0,y0,x1,y1]=q.box;if(q.op==='text')o.texts.push(q.text);if(q.op!=='text'&&q.style!=='rgba(70, 165, 255, 0.55)'&&y0<H*.2&&x0>W*.3&&x1<W*.7)o.topCentre.push([q.op,q.style,q.box.map(Math.round)]);if(y1<=H*.2){if(q.op==='text'&&/DAMAGED|GONE/.test(q.text))o.banner++;continue;}if(y0>=H*.86)continue;
    if(q.op==='stroke'&&q.style==='rgba(70, 165, 255, 0.55)'){o.aim++;continue;}
    if(q.op==='text'&&/^[+×x]?[\d,.]+$/.test(q.text)&&y1-y0<=24){o.nums++;if(x1>s.l&&x0<s.r&&y1>s.t&&y0<s.b)o.onShip++;continue;}
    if(q.op==='text'&&/DAMAGED|GONE/.test(q.text))o.bannerLow++;if(o.others.length<8)o.others.push([q.op,q.text||q.style,q.box.map(Math.round)]);}
  if(G.mode==='play'&&G.hero.alive)for(const e of document.body.querySelectorAll('*')){if(e.id==='gl'||e.id==='hud'||e.querySelector('#gl')||!__tm_shown(e))continue;const b=e.getBoundingClientRect();if(b.bottom>H*.2&&b.top<H*.86){const c=getComputedStyle(e);if(e.childElementCount===0&&e.textContent.trim()||c.backgroundColor!=='rgba(0, 0, 0, 0)'||c.boxShadow!=='none'||c.backgroundImage!=='none')o.dom.push(e.id||e.className||e.nodeName);}}
  return o;};
const thFlight=async(W,H)=>{ await flight(null);const all={frames:0,others:[],aim:0,nums:0,onShip:0,banner:0,bannerLow:0,texts:new Set(),topCentre:[],dom:new Set()};
  const add=o=>{all.frames++;for(const k of ['aim','nums','onShip','banner','bannerLow'])all[k]+=o[k];for(const k of ['others','topCentre'])for(const v of o[k])if(all[k].length<8)all[k].push(v);o.texts.forEach(t=>all.texts.add(t));o.dom.forEach(t=>all.dom.add(t));};
  await g.hand.down(1,W*.5,H*.7);let x=W*.5;await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});
  for(let i=0;i<80;i++){await g.hand.move(1,W*(.5+.4*Math.sin(i/4)),H*(.7+.15*Math.sin(i/7)),1);await g.p.evaluate(()=>{__simSkip(.6);});await g.frames(1);add(await g.p.evaluate(LOOK));if((await g.S()).mode!=='play')break;}
  await g.hand.up(1);await flight(1545,true);await g.p.evaluate(()=>{__game.hero.fire=1e9;});await g.hand.down(1,W*.5,H*.7);for(let i=1;i<14;i++){await g.hand.move(1,W*.5-i*45,H*.7,1);add(await g.p.evaluate(LOOK));}await g.hand.up(1);await shot('TH_hit');return all;};
S.TH1=async(W,H)=>{ const a=await thFlight(W,H),t=[...a.texts];say('TH1','no height bar and no ALT line, over a whole flight',[ge(a.frames,60),is(t.some(s=>/ALT|HEIGHT|^\d+ ?m$/i.test(s)),false)],{frames:a.frames,words:t.filter(s=>!/^[+\d,.×x]+$/.test(s)).slice(0,30)});
  say('TH3','between 20% and 86% down the HUD paints only the aim line and small numbers that never cover the ship',[le(a.others.length,0),le(a.onShip,0),ge(a.aim,30)],{frames:a.frames,others:a.others,numbers:a.nums,numbersOnShip:a.onShip,pageElementsThere:[...a.dom]});
  say('TH3','banners use one band above 20%',[ge(a.banner,1),le(a.bannerLow,0)],{bannerSeenAbove:a.banner,bannerSeenBelow:a.bannerLow}); };
S.TH2=async(W,H)=>{ await flight(400);await g.play(.5);await shot('TH2');const r=await g.p.evaluate(()=>{const L=__tm_hud(),p=__tm_rect();const paint=L.filter(q=>q.op!=='text'&&q.style!=='rgba(70, 165, 255, 0.55)'&&q.box[2]-q.box[0]>3&&q.box[3]-q.box[1]>3);
    const low=paint.filter(q=>q.box[1]>p.h*.6),union=a=>a.length?[Math.min(...a.map(q=>q.box[0])),Math.min(...a.map(q=>q.box[1])),Math.max(...a.map(q=>q.box[2])),Math.max(...a.map(q=>q.box[3]))].map(Math.round):null;
    const left=low.filter(q=>q.box[2]<=p.w*.45),right=low.filter(q=>q.box[0]>=p.w*.55);return {left:union(left),right:union(right),shapesRight:right.filter(q=>q.op==='fill'||q.op==='stroke').length,middle:low.length-left.length-right.length,topCentre:paint.filter(q=>q.box[1]<p.h*.2&&q.box[2]>p.w*.3&&q.box[0]<p.w*.7).map(q=>[q.op,q.box.map(Math.round)]).slice(0,4),hullWord:L.some(q=>q.text==='HULL')};});
  const [y0,y1]=boxY(W,H),a=r.right||[0,0,0,0];say('TH2','the hull picture (the little ship drawn in a low corner) sits low and to one side, clear of the flight box, and nothing is drawn at the top centre',[ge(r.shapesRight,3),ge(a[1],y1),ge(a[0],W*.6),le(a[2],W+.5),le(a[3],H+.5),ge(r.left?r.left[1]:H,y1),is(r.middle,0),is(r.topCentre,[]),is(r.hullWord,true)],{hullPicture:r.right,barsOnTheOtherSide:r.left,flightBoxBottom:Math.round(y1),lowPaintInTheMiddle:r.middle,topCentrePaint:r.topCentre}); };
S.TH3=null;
S.TH4=async()=>{ await g.load();const title=await g.p.evaluate(()=>document.querySelector('#title').innerText.replace(/\s+/g,' '));await shot('TH4_title');await g.tap('#start');await g.p.waitForFunction('__game.mode==="play"&&__game.t>.3',{timeout:120000});await g.peace();await g.tap('#pause');
  const r=await g.p.evaluate(()=>({text:document.querySelector('#paused').innerText.replace(/\s+/g,' '),rows:[...document.querySelectorAll('#paused .seg, #paused .segnote')].filter(e=>__tm_shown(e)).length}));await shot('TH4_pause');
  say('TH4','the pause panel shows no VIEW or GUNS row',[is(r.rows,0),is(/\bVIEW\b|\bGUNS\b/.test(r.text),false)],{rows:r.rows,panel:r.text.slice(0,200)});
  say('TH4','the title and the help lines say this version is flown by dragging, from above',[is(/drag|thumb|finger/i.test(title),true),is(/from above/i.test(title),true),is(/drag|thumb|finger/i.test(r.text),true)],{title:title.slice(0,200),panel:r.text.slice(0,200)}); await g.tap('#restart');await g.tap('#pause');const t2=await g.p.evaluate(()=>[...document.querySelectorAll('#paused .seg, #paused .segnote')].filter(e=>__tm_shown(e)).length);say('TH4','still no such row after START AGAIN',[is(t2,0)],{rows:t2}); };

const ORDER=['TM1','TV3','TV4','TF1','TF2','TF3','TF4','TF5','TF6','TF7','TF8','TF9','TO1','TO2','TO3','TO4','TH1','TH2','TH4'];
const OWN=new Set(['TV3','TV4']);          // these choose their own picture sizes
const want=name=>!ONLY||ONLY.some(o=>name.startsWith(o)||(o==='TH3'&&name==='TH1'));
const section=async(name,fn,sizes)=>{const t0=Date.now();cur=name;for(const [w,h] of sizes){size=w+'x'+h;try{if(!b.connected){b=await launch();g=null;}await page(w,h);await fn(w,h);}catch(e){say(name.replace(/^M.*/,'TF1'),'the section could not be run to its end',false,{section:name,error:e.message.split('\n')[0]});await fresh();}if(g){await g.hand.all().catch(()=>{});if(g.lostPeace)console.log('# __peace had to be set again '+g.lostPeace+' times');}}await fresh();console.log(`# ${name}: ${((Date.now()-t0)/1000).toFixed(0)} s`);};
for(const name of ORDER)if(want(name))await section(name,S[name],OWN.has(name)?[SIZES[0]]:SIZES);
//MESSY
const errs=allErrs.flatMap(([s,a])=>a.map(e=>'['+s+'] '+e));size='-';
say('TF7','no page error and no console error over the whole run',[le(errs.length,0)],{errors:errs.length,first:errs.slice(0,5)});
console.log(`# ${n.PASS} passed, ${n.FAIL} failed, ${n.SKIP} skipped`);
if(IMP){console.log(`# impossible numbers: ${n.FAIL} lines failed as they should, ${n.PASS} lines still passed`);for(const l of passedImp)console.log('# still passed: '+l);}
await b.close();process.exit(n.FAIL?1:0);
