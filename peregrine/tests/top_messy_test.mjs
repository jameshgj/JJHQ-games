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
      if(still)await place(W*.5,H*.6);
      if(!still){await g.at(220,false);await place(W*.5,H*.6);}       // a flight that has run past is started again, so the ship is put back first
      const x0=W*.5,y0=H*.65;await g.hand.down(1,x0,y0);const a=await g.S();await record();await g.hand.drag(1,x0+dx*W,y0+dy*H,step,1);await g.frames(1);const rec=await stop();
      await wait(100);await g.frames(2);const z=await g.S(),e=Math.hypot(z.x-a.x-dx*W,z.y-a.y-dy*H);
      const l=lagOf(rec,a,x0,y0);      // against the finger as it was at the start or the end of the frame: a move that reaches the page after its frame has run is not lag (PROBE=tf1fly)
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
  // one quick drag from high against a side out past the bottom corner: the ship grows on the picture as it comes down, and every frame is judged
  const dives=[];for(const d of [-1,1]){await flight(220,true);await place(W*.5,H*.6);await push(W,H,[0,-1]);await g.hand.up(1);await push(W,H,[d,0]);await g.hand.up(1);await g.hand.down(1,W*.5,H*.2);await record();await g.hand.move(1,W*.5+d*W*1.2,H*1.3,6);const rec=await stop();await g.hand.up(1);const q=rec.map(r=>Math.min(r.l,W-r.r)/W*100);dives.push({side:d<0?'left':'right',leastPct:f(Math.min(...q)),framesUnder:q.filter(v=>v<3.8).length,frames:q.length});}
  say('TF3','one quick drag from high against a side down past the bottom corner: the whole ship stays 4% inside the side in every frame (3.8 allowed)',[ge(Math.min(...dives.map(q=>q.leastPct)),3.8),ge(Math.min(...dives.map(q=>q.frames)),4)],dives);
  // while the level flies, a thumb scrubbing round the whole glass, at five places (the finger is up while the run is moved, and the picture settles first)
  await flight(100,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});const all=[];for(let k=0;k<5;k++){await g.at(100+k*750,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});await g.frames(8);await g.hand.down(1,W*.5,H*.6);await record();for(let i=0;i<9;i++){await g.hand.move(1,(rnd()*1.6-.3)*W,(rnd()*1.4-.2)*H,1);if(i%3===0)await g.frames(3);}all.push(...await stop());await g.hand.up(1);}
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
// made: every bolt where the page makes it (the push onto its list of bolts), with the metres to rock straight ahead of it then (-1: none within 60 m).  A bolt that hits
// rock in the frame it is fired is gone before a look a frame can see it, so pairs and rate are counted from what is made, not from what a look first sees (PROBE=pairs).
// A rock that is shot apart leaves the page's shapes at once, so rock ahead of a bolt is looked for while it still stands: when the bolt is made and at every look while
// it lives, up to 150 m ahead on its line (a bolt covers most of that between two looks on this machine).
const BOLTS=()=>{const G=__game,E=__engine,T=__terrain,seen=new Map(),born=[],gone=[],made=[];window.__tm_b={born,gone,made,seen};
  const ahead=q=>{for(let d=0;d<=150;d+=3)if(T.floorH(q.x+q.ux*d,T.TS()+q.y+q.uy*d)>q.z-1)return d;return near(T.TS()+q.y)?0:-1;};
  // For about three seconds after a rock that can be shot has been shot apart, bolts still end at its place, with flashes (PROBE=boltgone: every such bolt was last seen
  // from 38 m before to 51 m past the rock's metre).  The page's shapes no longer hold the rock then, so a bolt last seen from 150 m before to 80 m past such a rock's
  // metre, standing or shot, is taken to have hit it.
  const near=s=>T.STACKS.some(k=>k[11]&&s>k[0]-150&&s<k[0]+80);
  if(!G.sh.__tm_w){G.sh.__tm_w=1;const push=G.sh.push;G.sh.push=function(...a){for(const q of a)window.__tm_b.made.push({q,t:G.t,m:Math.round(T.TS()),dx:q.x-G.hero.x,rock:ahead(q)});return push.apply(this,a);};}
  window.__tm_record(o=>{const live=new Set(G.sh),r=__tm_rect();for(const q of G.sh){let k=seen.get(q);if(!k){k={};seen.set(q,k);const yaw=__aimCam().yaw;born.push({t:G.t,m:Math.round(T.TS()),dx:q.x-G.hero.x,y:q.y,off:Math.atan2(q.ux,q.uy)*180/Math.PI-yaw,uz:q.uz});}k.q={x:q.x,y:q.y,z:q.z,ux:q.ux,uy:q.uy,s:T.TS()+q.y};k.ahead=ahead(q)>=0;}
    for(const [b,k] of seen)if(!live.has(b)&&!k.done){k.done=1;const q=k.q,v=E.project(q.x,q.y,q.z),down=v[1]/E.cam.H*100;let rock=!!k.ahead||near(q.s);for(let d=0;!rock&&d<=60;d+=2)if(T.floorH(q.x+q.ux*d,q.s+q.uy*d)>q.z-1){rock=true;break;}const ys=q.s-T.TS();if(!rock&&G.fl.some(f=>Math.abs(f.x-q.x)<8&&f.y-ys>-20&&f.y-ys<90))rock=true;gone.push({down:+down.toFixed(1),rock,on:v[0]>=0&&v[0]<=E.cam.W});}});};
S.TF9=async(W,H)=>{ const run=async(s,drag)=>{await flight(s,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});await g.p.evaluate(BOLTS);await g.play(.3);const t0=await g.p.evaluate(()=>__game.t);if(drag){await g.hand.down(1,W*.5,H*.7);let i=0;while(await g.p.evaluate(()=>__game.t)<t0+3){await g.hand.move(1,W*(.5+.12*Math.sin(i++/3)),H*.7,1);}await g.hand.up(1);}else await g.play(3);await stop();
      return g.p.evaluate(t0=>{const {born,gone,made,seen}=__tm_b,t1=__game.t,B=born.filter(q=>q.t>t0),M=made.filter(q=>q.t>t0),dur=t1-t0;const times={};for(const q of M){const k=q.t.toFixed(4);(times[k]=times[k]||[]).push(q);}const P=Object.values(times);
        const lost=M.filter(b=>!seen.has(b.q)&&!__game.sh.includes(b.q));      // made, and gone before any look
        const early=gone.filter(q=>!q.rock&&q.on&&q.down>4);return {unseen:lost.map(b=>[+b.t.toFixed(2),b.m,+b.dx.toFixed(2),b.rock]),unseenNoRock:lost.filter(b=>b.rock<0).length,gameSec:+dur.toFixed(2),pairsASecond:+(M.length/2/dur).toFixed(2),inPairs:P.every(a=>a.length%2===0),sides:P[0]&&P[0].map(q=>+q.dx.toFixed(2)),worstAngle:+Math.max(...B.map(q=>Math.abs(q.off))).toFixed(1),climb:B.some(q=>q.uz),gone:gone.length,vanishedOnPictureWithNoRock:early.length,early:early.slice(0,4)};},t0);};
  const a=await run(700,false),c=await run(700,true),d=await run(2900,false);
  for(const [name,r] of [['no finger down',a],['a thumb wagging',c],['in a bend',d]])say('TF9',`${name}: the guns fire by themselves, in pairs from two wing guns, about 8 pairs a second (7 to 9)`,[ge(r.pairsASecond,7),le(r.pairsASecond,9),is(r.inPairs,true),ge(r.sides?Math.abs(r.sides[1]-r.sides[0]):0,4),le(r.sides?Math.abs(r.sides[1]-r.sides[0]):99,7)],{gameSec:r.gameSec,pairsASecond:r.pairsASecond,gunOffsets_m:r.sides,'goneInTheFrameTheyWereFired[clock,metre,side_m,rockAhead_m]':r.unseen});
  say('TF9','the bolts go straight down the canyon (within 10 degrees of the camera\'s heading)',[le(a.worstAngle,10),le(c.worstAngle,10),le(d.worstAngle,10),is(a.climb||c.climb||d.climb,false)],{worstDegrees:[a.worstAngle,c.worstAngle,d.worstAngle]});
  say('TF9','every bolt stays until it hits rock or leaves the top of the picture',[ge(a.gone+c.gone+d.gone,60),le(a.vanishedOnPictureWithNoRock+c.vanishedOnPictureWithNoRock+d.vanishedOnPictureWithNoRock,0),le(a.unseenNoRock+c.unseenNoRock+d.unseenNoRock,0)],{gone:[a.gone,c.gone,d.gone],vanished:[a.vanishedOnPictureWithNoRock,c.vanishedOnPictureWithNoRock,d.vanishedOnPictureWithNoRock],goneAtOnceWithNoRockAhead:[a.unseenNoRock,c.unseenNoRock,d.unseenNoRock],examples:a.early.concat(c.early,d.early).slice(0,4)});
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

// ---------------- the messy cases.  Every line starts with the id of the rule the mess could break ----------------
const pdist=(a,b)=>f(dist(a,b));
const drag1=async(id,dx,dy,step=12)=>{const [x,y]=g.hand.F.get(id);await g.hand.drag(id,x+dx,y+dy,step,1);await wait(100);await g.frames(2);return g.S();};
const second=async sel=>{const q=await g.centre(sel);if(!q)throw new Error('second finger: not on screen '+sel);await g.hand.down(7,q[0],q[1]);await g.hand.up(7);};
// how far the ship is behind the finger in a frame: the finger as it was when the frame began, or as it is after it, whichever the ship was built from (a move can arrive in between)
const lagOf=(rec,a,x0,y0)=>{let l=0;for(const r of rec)if(r.stepped&&r.fx!=null){const d=(X,Y)=>Math.hypot((r.x-a.x)-(X-x0),(r.y-a.y)-(Y-y0));l=Math.max(l,Math.min(d(r.fx,r.fy),r.ex!=null?d(r.ex,r.ey):1e9));}return l;};

S.Mmind=async(W,H)=>{ await flight(220,true);await place(W*.5,H*.6);
  // changed minds: right, back, right again, up, down, up, without lifting
  const x0=W*.5,y0=H*.75;await g.hand.down(1,x0,y0);const a=await g.S();await record();const legs=[[.18,0],[-.18,0],[.12,0],[.12,-.1],[-.15,.06],[0,-.08],[.05,.02]];for(const [dx,dy] of legs)await g.hand.stream(1,x0+dx*W,y0+dy*H,28);await g.frames(2);const rec=await stop();await wait(100);await g.frames(2);const z=await g.S(),end=[z.x-a.x-.05*W,z.y-a.y-.02*H];
  say('TF1','seven reversals without lifting: ends 1 for 1 (0.5 px), never more than 12 px behind on the way',[le(Math.hypot(...end),.5),le(lagOf(rec,a,x0,y0),12),ge(rec.length,10)],{offAtEnd:f(Math.hypot(...end)),worstBehind:f(lagOf(rec,a,x0,y0)),frames:rec.length});
  const roll=Math.max(...rec.map(r=>Math.abs(r.roll)));await g.play(.5);const rl=await g.p.evaluate(()=>__game.hero.roll);say('TF8','after all the reversals the ship never banked past about 30 degrees and is level again',[le(roll,34),le(Math.abs(rl),2)],{mostBank:f1(roll),then:f1(rl)});await g.hand.up(1);
  // push past a limit, change your mind, push again, change it again
  await place(W*.5,H*.6);await g.hand.down(1,W*.5,H*.7);let x=W*.5;const steps=[];for(const [d,ask] of [[W*1.2,null],[-3,-3],[W*.8,null],[-1,-1],[200,null],[-20,-20]]){const s=await g.S();x+=d;await g.hand.move(1,x,H*.7);await wait(100);await g.frames(2);const t=await g.S();if(ask!==null)steps.push([ask,f(t.x-s.x)]);}await g.hand.up(1);
  say('TF4','push far past the side, come back a little, push again, come back again: every bit of travel back moves the ship at once',steps.map(([ask,got])=>near(got,ask,.6)),{'[asked,moved]':steps});
  // fast taps
  await place(W*.5,H*.6);const t0=await g.S();for(let i=0;i<14;i++){const p=[rnd()*W*.9+W*.05,H*(.25+rnd()*.6)];g.hand.F.set(20+i,p);await g.c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:20+i,x:p[0],y:p[1]}]});g.hand.F.delete(20+i);await g.c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}await wait(300);await g.frames(3);const t1=await g.S();
  say('TF6','fourteen fast taps all over the glass move nothing and pause nothing',[le(dist(t0,t1),.5),is(t1.paused,false),is(t1.mode,'play')],{moved:pdist(t0,t1),paused:t1.paused,seed:SEED});
  await g.hand.down(1,W*.5,H*.75);const h0=await g.S();for(let i=0;i<6;i++){await g.hand.down(2,W*rnd(),H*(.3+rnd()*.5),1);await g.hand.up(2,1);}await wait(200);await g.frames(2);const h1=await g.S(),h2=await drag1(1,30,-20);await g.hand.up(1);
  say('TF6','six fast taps by another finger while one holds: nothing moves, and the holding finger still steers 1 for 1',[le(dist(h0,h1),.5),near(h2.x-h1.x,30,.6),near(h2.y-h1.y,-20,.6)],{moved:pdist(h0,h1),then:[f(h2.x-h1.x),f(h2.y-h1.y)]});
  // a finger that goes down on a button and slides off
  await place(W*.5,H*.6);const b0=await g.S(),pc=await g.centre('#pause');await g.hand.down(1,pc[0],pc[1]);await g.hand.drag(1,W*.4,H*.6,50);await g.hand.drag(1,W*.7,H*.75,50);await g.hand.up(1);await wait(200);const b1=await g.S();
  say('TF7','a finger that goes down on the pause button and slides off does not pause',[is(b1.paused,false),is(b1.panel,false)],{paused:b1.paused});
  say('TF6','and that finger, having started on a button, does not steer (TOUCH.md F7; TF6 and TF7 do not quote it)',[le(dist(b0,b1),.5)],{moved:pdist(b0,b1)});if(b1.paused)await g.tap('#resume');
  await g.hand.down(1,W*.5,H*.75);await g.hand.drag(1,pc[0],pc[1],40);const over=await g.S();await g.hand.up(1);await wait(200);const o1=await g.S();
  say('TF7','a steering drag that runs over the pause button and lifts there does not pause',[is(over.paused,false),is(o1.paused,false)],{overIt:over.paused,afterLift:o1.paused});if(o1.paused)await g.tap('#resume');
  for(const [sel,name,check] of [['#resume','RESUME',s=>s.paused],['#restart','START AGAIN',s=>s.paused&&s.score===sc.score&&s.t===sc.t],['#sound','SOUND',s=>s.paused]]){ if(!(await g.S()).paused)await g.tap('#pause');var sc=await g.S();const l0=await g.p.evaluate(()=>document.querySelector('#sound').textContent),q=await g.centre(sel);await g.hand.down(1,q[0],q[1]);await g.hand.drag(1,W*.08,H*.92,60);await g.hand.up(1);await wait(250);const s=await g.S(),l1=await g.p.evaluate(()=>document.querySelector('#sound').textContent);
    say('TF7',`a finger that goes down on ${name} and slides off does nothing`,[is(check(s),true),is(l1,l0)],{paused:s.paused,panel:s.panel,sound:[l0,l1],t:[sc.t,s.t]});
    await g.hand.down(1,W*.08,H*.92);const q2=await g.centre(sel);if(q2){await g.hand.drag(1,q2[0],q2[1],60);}await g.hand.up(1);await wait(250);const s2=await g.S(),l2=await g.p.evaluate(()=>document.querySelector('#sound').textContent);say('TF7',`a finger that slides onto ${name} from outside and lifts there does nothing`,[is(check(s2),true),is(l2,l1)],{paused:s2.paused,sound:l2}); }
  if((await g.S()).paused)await g.tap('#resume');
  // fast taps on pause and resume in turn
  for(let i=0;i<5;i++){const p1=await g.centre('#pause');if(p1)await g.hand.tap(...p1);const r=await g.centre('#resume');if(r)await g.hand.tap(...r);}const e=await g.S(),e1=(await g.play(.3),await g.S());
  say('TF7','five fast rounds of pause and RESUME end flying, with the clock running and no panel',[is(e.paused,false),is(e.panel,false),is(e1.t>e.t,true)],{paused:e.paused,panel:e.panel,clock:[e.t,e1.t]});
  // wrong moves against the walls
  await flight(1545,false);await g.p.evaluate(()=>{__game.hullMax=__game.hull=999;});await g.hand.down(1,W*.5,H*.7);await record();for(let i=0;i<10;i++)await g.hand.stream(1,W*(i%2?-.2:1.2),H*(.55+.3*rnd()),110);const r2=await stop();await g.hand.up(1);const c=await g.p.evaluate(()=>__game.overlaps);
  say('TF5','slammed from one wall to the other ten times while flying: never in rock',[le(r2.filter(q=>q.over).length,0),le(c,0),ge(r2.length,20)],{frames:r2.length,framesInRock:r2.filter(q=>q.over).length,gameCounted:c,alive:r2.at(-1).alive,seed:SEED}); };

S.Mtwo=async(W,H)=>{ await flight(220,true);const A=[W*.3,H*.75],B=[W*.7,H*.7];
  // every order of down and up; moves are asked of one finger at a time, and only the oldest on the glass may move the ship
  const orders={'1 down, 2 down, 2 up, 1 up':['d1','d2','u2','u1'],'1 down, 2 down, 1 up, 2 up':['d1','d2','u1','u2'],'2 down, 1 down, 1 up, 2 up':['d2','d1','u1','u2'],'2 down, 1 down, 2 up, 1 up':['d2','d1','u2','u1'],'1 2 3 down, 1 2 3 up':['d1','d2','d3','u1','u2','u3'],'1 2 3 down, 3 2 1 up':['d1','d2','d3','u3','u2','u1']};
  for(const [name,seq] of Object.entries(orders)){ await place(W*.5,H*.6);const on=[],jumps=[],moves=[];
    for(const op of seq){const id=+op[1],before=await g.S();if(op[0]==='d'){const p=id===1?A:id===2?B:[W*.5,H*.35];await g.hand.down(id,p[0],p[1]);on.push(id);}else{await g.hand.up(id);on.splice(on.indexOf(id),1);}await wait(120);await g.frames(2);jumps.push(pdist(before,await g.S()));
      for(const m of on){const s=await g.S(),d=(m%2?1:-1)*14,t=await drag1(m,d,-10),want=m===on[0]?[d,-10]:[0,0];moves.push([op,m,f(t.x-s.x-want[0]),f(t.y-s.y-want[1])]);await drag1(m,-d,10);} }
    const worst=Math.max(...moves.map(m=>Math.hypot(m[2],m[3])));say('TF6',`fingers ${name}: no jump at any down or up, and only the oldest finger on the glass steers, 1 for 1`,[le(Math.max(...jumps),.5),le(worst,.6),ge(moves.length,4)],{jumps,worstError:f(worst),'wrong[after,finger,dx,dy]':moves.filter(m=>Math.hypot(m[2],m[3])>.6).slice(0,4)}); }
  // both at once
  await place(W*.5,H*.6);const s0=await g.S();g.hand.F.set(1,A);g.hand.F.set(2,B);await g.c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:A[0],y:A[1]},{id:2,x:B[0],y:B[1]}]});await g.frames(3);const s1=await g.S();
  g.hand.F.set(1,[A[0]+40,A[1]]);g.hand.F.set(2,[B[0]-40,B[1]]);await g.c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:1,x:A[0]+40,y:A[1]},{id:2,x:B[0]-40,y:B[1]}]});await wait(150);await g.frames(3);const s2=await g.S();g.hand.F.clear();await g.c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(150);await g.frames(3);const s3=await g.S();
  say('TF6','two fingers down in one instant, moving apart, up in one instant: one of them steers, no jump',[le(dist(s0,s1),.5),near(Math.abs(s2.x-s1.x),40,.6),le(Math.abs(s2.y-s1.y),.6),le(dist(s2,s3),.5)],{onDown:pdist(s0,s1),moved:f(s2.x-s1.x),onUp:pdist(s2,s3)});
  // the second finger on the pause button while the first steers
  await place(W*.5,H*.6);await g.hand.down(1,W*.3,H*.75);await drag1(1,20,0);await second('#pause');await wait(150);const p=await g.S();say('TF7','a second finger taps pause while the first steers: it pauses',[is(p.paused,true),is(p.panel,true)],{paused:p.paused});
  await g.hand.up(1);if(!p.paused)await g.tap('#pause');await g.tap('#resume');const q=await g.S();say('TF7','first finger lifted on the panel, then RESUME: no jump',[le(dist(p,q),.5),is(q.paused,false)],{moved:pdist(p,q)}); };

S.Mhold=async(W,H)=>{ await flight(220,true);await place(W*.5,H*.6);await g.hand.down(1,W*.4,H*.75);await drag1(1,25,-15);const a=await g.S();
  await second('#pause');const b1=await drag1(1,-W*.2,-H*.15,30);await second('#resume');await wait(200);await g.frames(2);const c=await g.S();
  say('TF7','a finger held through pause and resume, moved while paused: the ship does not move then or at RESUME',[is(b1.paused,true),le(dist(a,b1),.5),is(c.paused,false),le(dist(a,c),.5)],{whilePaused:pdist(a,b1),atResume:pdist(a,c)});
  const d=await drag1(1,30,20);say('TF1','the same finger, still down after RESUME, drags the ship 1 for 1 (TOUCH.md F5: fingers on the picture keep their places)',[near(d.x-c.x,30,.6),near(d.y-c.y,20,.6)],{moved:[f(d.x-c.x),f(d.y-c.y)],asked:[30,20]});
  await second('#pause');await second('#restart');await wait(250);await g.peace();await g.frames(2);const n=await g.S();
  say('TF7','a finger held through START AGAIN: a clean flight, ship at home, not paused',[is(n.paused,false),is(n.mode,'play'),le(n.t,1.5),near(n.x-n.pic.l,W/2,.6),is(n.broken,0),is(n.hits,0)],{t:n.t,x:n.x,y:n.y,score:n.score});
  await g.p.evaluate(()=>{__game.spd=0;});await wait(300);await g.frames(3);const n1=await g.S();say('TF6','the finger still held over the restart moves nothing until it moves',[le(dist(n,n1),.5)],{moved:pdist(n,n1)});
  const n2=await drag1(1,-30,-20);say('TF1','and then drags the new ship 1 for 1',[near(n2.x-n1.x,-30,.6),near(n2.y-n1.y,-20,.6)],{moved:[f(n2.x-n1.x),f(n2.y-n1.y)],asked:[-30,-20]});
  await g.hand.up(1);await wait(200);const l0=await g.S();await g.hand.down(1,W*.5,H*.75);await drag1(1,10,0);const l1=await g.S();await second('#pause');await g.hand.up(1);await second('#resume');await wait(200);await g.frames(2);const l2=await g.S();say('TF6','a finger lifted while paused: the ship is where it was after RESUME',[le(dist(l1,l2),.5),is(l2.paused,false)],{moved:pdist(l1,l2)});
  // held through the loss, the card and FLY AGAIN
  await flight(400,true);await g.p.evaluate(()=>{__game.hero.fire=1e9;});await g.at(900,true);await place(W*.5,H*.75);await g.hand.down(1,W*.5,H*.8);await g.p.evaluate(()=>{__game.spd=1;});await g.p.waitForFunction('!__game.hero.alive',{timeout:240000,polling:50});await drag1(1,40,-30);
  await g.p.waitForFunction('__game.mode==="end"&&__tm_shown("#again")',{timeout:240000,polling:100});await wait(900);const c0=await g.S();await drag1(1,-60,-40,20);const c1=await g.S();say('TF7','E3: the finger still down through the loss and on the card: nothing restarts or pauses',[is(c1.mode,'end'),is(c1.paused,false),is(c1.score,c0.score)],{mode:c1.mode,score:[c0.score,c1.score]});
  await second('#again');await wait(250);await g.peace();await g.frames(2);const m0=await g.S();await g.p.evaluate(()=>{__game.spd=0;});await wait(200);await g.frames(2);const m1=await g.S(),m2=await drag1(1,30,-20);await g.hand.up(1);
  say('TF7','FLY AGAIN tapped by a second finger while the first is still down: a clean flight',[is(m0.mode,'play'),is(m0.paused,false),le(m0.t,1.5),is(m0.broken,0),is(m0.hull,4)],{t:m0.t,hull:m0.hull});
  say('TF1','and the finger held all along steers the new ship 1 for 1, with no jump first',[le(dist(m0,m1),.5),near(m2.x-m1.x,30,.6),near(m2.y-m1.y,-20,.6)],{jump:pdist(m0,m1),moved:[f(m2.x-m1.x),f(m2.y-m1.y)]}); };

// twenty restarts in a row
const COUNT=()=>{const G=__game,E=__engine,N=__tm_n;return {listeners:N.listen,timeouts:N.timeout,intervals:N.interval,frameCallbacks:N.raf,craft:G.fo.length+G.en.length,bolts:G.sh.length,flashes:G.fl.length,blocks:E.rocks.list.length,standing:__terrain.STACKS.filter(k=>k[11]&&!k[5]).length,elements:document.querySelectorAll('*').length};};
const frameMs=()=>g.p.evaluate(()=>new Promise(res=>{const d=[];let p=performance.now();const s=()=>{const n=performance.now();d.push(n-p);p=n;if(d.length<31)requestAnimationFrame(s);else{d.shift();d.sort((a,b)=>a-b);res(+d[15].toFixed(1));}};requestAnimationFrame(s);}));
S.Mrestart=async(W,H)=>{ await flight(null);const times=[],counts=[],starts=[];let ms1=0,ms20=0,first=null;
  for(let i=1;i<=20;i++){ if(i%3===0||i===20){await g.at(700,false);}                // some restarts after the standing rock has been shot
    const before=await g.S();if(i%3===0)first=first||before.broken;await g.tap('#pause');await g.p.evaluate(()=>{window.__tm_rs=null;if(!window.__tm_timer){window.__tm_timer=true;addEventListener('pointerup',ev=>{if(ev.target.id!=='restart')return;const t0=performance.now();const look=()=>{if(__game.mode==='play'&&!__game.paused&&__game.t<1.5)requestAnimationFrame(()=>window.__tm_rs=performance.now()-t0);else __tm_raf(look);};__tm_raf(look);},true);}});   // one listener of our own, put on once, before the first count
    const q=await g.centre('#restart');await g.hand.down(1,q[0],q[1],0);await g.hand.up(1,0);await g.p.waitForFunction('window.__tm_rs!==null',{timeout:120000,polling:30});times.push(Math.round(await g.p.evaluate(()=>__tm_rs)));await g.peace();const s=await g.S();starts.push([s.score<=200*Math.ceil(s.t),s.hull,s.broken,s.hits,before.broken]);
    await g.play(1);if(i===1||i===20){await g.at(300,false);await g.frames(5);counts.push(await g.p.evaluate(COUNT));if(i===20)ms20=await frameMs();else ms1=await frameMs();} }
  const [a,z]=counts,shotRuns=starts.filter(s=>s[4]>0).length;
  say('TF7','P6: twenty START AGAINs, some after shooting a standing rock: each a clean start',[is(starts.every(s=>s[0]&&s[1]===4&&s[2]===0&&s[3]===0),true),ge(shotRuns,5)],{restarts:starts.length,afterARockWasShot:shotRuns,bad:starts.filter(s=>!(s[0]&&s[1]===4&&s[2]===0&&s[3]===0))});
  say('TF7','no restart takes more than half a second, tap to the first frame of the new flight (software drawing)',[le(Math.max(...times),500)],{ms:times});
  say('TF7','nothing piles up: listeners, timers, frame callbacks, craft, rock blocks and page elements after restart 20 as after restart 1 (same place)',[le(z.listeners-a.listeners,0),le(z.timeouts-a.timeouts,2),le(z.intervals-a.intervals,0),le(z.frameCallbacks,a.frameCallbacks),le(z.craft,0),le(Math.abs(z.blocks-a.blocks),0),le(z.elements-a.elements,0),le(z.bolts,a.bolts+6),le(z.flashes,a.flashes+8),is(z.standing,a.standing)],{after1:a,after20:z});
  say('TF7','the frame does not grow: middle of 30 frame times after restart 20 against after restart 1 (no more than a quarter longer)',[le(ms20,ms1*1.25+5),ge(ms1,1)],{msAfter1:ms1,msAfter20:ms20}); };

S.Mlost=async(W,H)=>{ await flight(220,true);await place(W*.5,H*.6);
  const after=async(name,lose)=>{await lose();await wait(200);await g.frames(3);const c0=await g.S();await g.hand.down(3,W*.75,H*.4);await wait(120);await g.frames(2);const c1=await g.S(),ax=c1.x-c1.pic.l>W/2?-20:20,ay=c1.y-c1.pic.t>H*.6?-20:20,c2=await (async()=>{const t=await drag1(3,ax,ay);await g.hand.up(3);return t;})();
    say('TF6',`${name}: the ship stays, the next finger moves nothing on the way down and then steers 1 for 1`,[le(dist(c0,c1),.5),near(c2.x-c1.x,ax,.6),near(c2.y-c1.y,ay,.6),is(c2.paused,false)],{jump:pdist(c0,c1),asked:[ax,ay],moved:[f(c2.x-c1.x),f(c2.y-c1.y)],paused:c2.paused});await place(W*.5,H*.6);return c0;};
  let a;const hold=async(dx,dy)=>{await g.hand.down(1,W*.4,H*.75);await drag1(1,dx,dy);a=await g.S();};
  await hold(20,-10);let c=await after('pointercancel on a resting finger',()=>g.hand.cancel());say('TF6','pointercancel itself does not move the ship',[le(dist(a,c),.5)],{moved:pdist(a,c)});
  await hold(10,0);await after('pointercancel in the middle of a fast drag',async()=>{const [x,y]=g.hand.F.get(1);await g.hand.stream(1,x+50,y,25);await g.hand.cancel(0);});
  await hold(10,0);await g.hand.down(2,W*.7,H*.8);await after('pointercancel with two fingers down',()=>g.hand.cancel());
  await hold(0,0);c=await after('a drag that runs off the left edge and ends there',async()=>{await g.hand.drag(1,-60,H*.75,40);await g.hand.up(1);});say('TF4','off the left edge: the ship is at its limit, on the picture, not beyond',[ge(c.l-c.pic.l,.04*W-.6),is(c.alive,true)],{left:f1(c.l-c.pic.l)});
  await hold(0,0);c=await after('a drag that ends below the bottom of the picture',async()=>{await g.hand.drag(1,W*.5,H+80,60);await g.hand.up(1);});say('TF3','off the bottom: the ship stays in its box',[le(c.y-c.pic.t,H-112*W/390+.6)],{y:f1(c.y),limit:f1(H-112*W/390)});
  await hold(0,0);c=await after('a drag that ends far off the top right corner',async()=>{await g.hand.drag(1,W+90,-90,60);await g.hand.up(1);});say('TF3','off the top right: the ship stays in its box',[ge(c.y-c.pic.t,.38*H-.6),le(c.r-c.pic.l,.96*W+.6)],{y:f1(c.y),right:f1(c.r)});
  const pc=await g.centre('#pause');await g.hand.down(1,pc[0],pc[1]);await g.hand.cancel();await wait(200);const p=await g.S();say('TF7','a touch lost while on the pause button does not pause',[is(p.paused,false)],{paused:p.paused});if(p.paused)await g.tap('#resume');
  await g.tap('#pause');for(const sel of ['#restart','#resume']){const q=await g.centre(sel),s0=await g.S();await g.hand.down(1,q[0],q[1]);await g.hand.cancel();await wait(200);const s=await g.S();say('TF7',`a touch lost while on ${sel==='#restart'?'START AGAIN':'RESUME'} presses nothing`,[is(s.paused,true),is(s.t,s0.t)],{paused:s.paused,t:[s0.t,s.t]});}
  await g.tap('#resume');const r=await g.S();say('TF7','after all the lost touches the pause and RESUME buttons still work',[is(r.paused,false),is(r.mode,'play')],{paused:r.paused}); };

S.Mhide=async(W,H)=>{ for(const held of [false,true]){ await flight(700,false);await place(W*.6,H*.65);if(held){await g.hand.down(1,W*.4,H*.75);await drag1(1,15,0);}const a=await g.S();await g.hide();await wait(1500);await g.show();await g.frames(3);const b1=await g.S();
    const how=held?'with a finger held':'with no finger';
    say('TF7',`hidden and shown ${how}: it comes back paused with the panel, hardly any game time gone (TOUCH.md V1; TOPDOWN does not quote it)`,[is(b1.paused,true),is(b1.panel,true),le(b1.t-a.t,.6)],{paused:b1.paused,panel:b1.panel,gameSecondsGone:f(b1.t-a.t)});
    say('TF2',`hidden and shown ${how}: the ship is where it was, alive`,[le(dist(a,b1),.5),is(b1.alive,true),is(b1.hits,0)],{moved:pdist(a,b1),alive:b1.alive});
    if(held){await g.hand.cancel();}if(b1.paused)await g.tap('#resume');await wait(100);await g.frames(2);const c=await g.S();await g.p.evaluate(()=>{__game.spd=0;});await g.hand.down(1,W*.5,H*.8);await wait(100);const d0=await g.S(),d=await drag1(1,-25,-15);await g.hand.up(1);
    say('TF1',`after coming back ${how}, RESUME and a finger steer 1 for 1`,[is(c.paused,false),le(dist(b1,c),1),near(d.x-d0.x,-25,.6),near(d.y-d0.y,-15,.6)],{atResume:pdist(b1,c),moved:[f(d.x-d0.x),f(d.y-d0.y)]}); }
  // hidden while paused, and three times in a row
  await g.tap('#pause');const p=await g.S();for(let i=0;i<3;i++){await g.hide();await g.show();}await g.frames(3);const q=await g.S();say('TF7','hidden three times while paused: still paused, nothing moved, no time gone',[is(q.paused,true),is(q.panel,true),is(q.t,p.t),le(dist(p,q),.5)],{paused:q.paused,t:[p.t,q.t]});await g.tap('#resume');await g.play(.5);const r=await g.S();say('TF9','and the guns fire again after it',[ge(r.bolts,4),is(r.paused,false)],{bolts:r.bolts}); };

// the picture resized and turned while flying
const inPlace=(s,note)=>{const W=s.pic.w,H=s.pic.h,y=s.y-s.pic.t;return {alive:s.alive,hits:s.hits,y:f1(y),box:[f1(.38*H),f1(H-112*W/390)],left:f1(s.l-s.pic.l),right:f1(s.pic.l+W-s.r),pic:[Math.round(W),Math.round(H)],...note};};
S.Msize=async(W,H)=>{ const turns=[[H,W,'turned on its side'],[W,H,'and back'],[430,932,'to a bigger phone'],[375,667,'to a small phone'],[W,H,'back again']];
  for(const [s,u,held] of [[700,.5,false],[1545,.12,false],[1545,.88,true],[2950,.15,false],[4500,.85,true],[5750,.5,false]]){ await g.view(W,H);await wait(150);await flight(s,true);await place(W*u,H*.6);await g.p.evaluate(()=>{__game.spd=1;});if(held)await g.hand.down(1,W*.5,H*.8);
    const out=[];let ok={alive:true,inside:true,rock:0,unhurt:true};
    for(const [w,h,name] of turns){await g.view(w,h);await wait(350);let st=await g.S();const paused=st.paused;if(held){await g.hand.cancel().catch(()=>{});}if(st.paused){const q=await g.centre('#resume');if(q)await g.hand.tap(...q);}await g.play(.7);st=await g.S();const over=st.alive?await g.p.evaluate(()=>__tm_over()):0,pw=st.pic.w,ph=st.pic.h,y=st.y-st.pic.t;
      const inside=y>=.38*ph-1&&y<=ph-112*pw/390+1&&st.l>=st.pic.l+.04*pw-1&&st.r<=st.pic.l+pw*.96+1;ok.alive=ok.alive&&st.alive;ok.inside=ok.inside&&inside;ok.rock+=over;ok.unhurt=ok.unhurt&&st.hits===0;out.push(inPlace(st,{name,paused,inside}));await shot(`Msize_${s}_${w}x${h}`);}
    const at=`at ${s} m${u!==.5?', near a side':''}${held?', finger held':''}`;
    say('TF5',`${at}: resized and turned five times in flight, the ship is never lost and never in rock`,[is(ok.alive,true),le(ok.rock,0)],{alive:ok.alive,pointsInRock:ok.rock,unhurt:ok.unhurt,steps:out.map(o=>[o.name,o.alive,o.hits,o.paused])});
    say('TF3',`${at}: after each size the ship is inside its box and on the picture`,[is(ok.inside,true)],{outside:out.filter(o=>!o.inside)});
    await g.hand.all();await g.view(W,H);await wait(300);let st=await g.S();if(st.paused){await g.tap('#resume');}await g.p.evaluate(()=>{__game.spd=0;});await place(W*.5,H*.6);const a=await g.S();await g.hand.down(1,W*.5,H*.8);const c=await drag1(1,20,-15);await g.hand.up(1);
    say('TF1',`${at}: after all that a finger still drags 1 for 1`,[near(c.x-a.x,20,.6),near(c.y-a.y,-15,.6)],{moved:[f(c.x-a.x),f(c.y-a.y)]}); }
  await g.view(W,H); };

// the page held to 30 or 20 frames a second.  The stepped stretches of these sections then use steps of 1/30 or 1/20 s.
const slow=async(fps,W,H)=>{ FPS=fps;tag=`[held to ${fps} a second] `;try{ await flight(100,false);const r=await g.p.evaluate(()=>new Promise(res=>{let n=0;const a=performance.now();const s=()=>{if(++n<40)requestAnimationFrame(s);else res(+(1000*40/(performance.now()-a)).toFixed(1));};requestAnimationFrame(s);}));console.log(`# ${size}: held to ${fps}, this machine really drew ${r} frames a second`);
    say('TF9','the page really is held at or below that rate on this machine',[le(r,fps+1),ge(r,3)],{framesASecond:r});
    await S.TF1(W,H);await S.TF2(W,H);await S.TO3(W,H);await S.TO4(W,H);
  } finally { FPS=0;tag=''; } };
S.Mslow30=(W,H)=>slow(30,W,H);S.Mslow20=(W,H)=>slow(20,W,H);
// a still thumb, the long stretches stepped at 1/30 and 1/20 s
S.Mslowstill=async(W,H)=>{ try{ for(const fps of [30,20]){await flight(100,false);
    // a still thumb, stepped at the slow rate, at many places and across the box
    const rows=[];for(const s of [700,1500,2900,4500,5750])for(const [u,v] of [[.3,.5],[.5,.77],[.7,.6]]){await g.at(s,true);await place(W*u,H*v);await g.hand.down(1,W*.5,H*.85);rows.push(await g.p.evaluate((s,u,v,fps)=>{const G=__game;G.spd=1;G.hullMax=G.hull=4;const h0=G.nHits,a=__top();let m=0,free=0,p=a,pushed=0;for(let i=0;i<3*fps&&G.hero.alive&&G.mode==='play';i++){__simSkip(1/fps-1e-9,1/fps);const q=__top();m=Math.max(m,Math.hypot(q.x-a.x,q.y-a.y));const d=Math.hypot(q.x-p.x,q.y-p.y),atRock=Math.min(q.x-q.box.x0,q.box.x1-q.x,q.y-q.box.y0,q.box.y1-q.y)<6;if(atRock)pushed++;else free+=d;p=q;}return {s,u,v,moved:+m.toFixed(2),free:+free.toFixed(2),pushed,alive:G.hero.alive,hits:G.nHits-h0};},s,u,v,fps));await g.hand.up(1);}
    tag=`[stepped at ${fps} a second] `;say('TF2','a still thumb at fifteen places, 3 s each, stepped at that rate: never lost, never damaged, and keeps its place (0.5 px) at every place where rock never came to push it',[is(rows.every(q=>q.alive),true),le(Math.max(0,...rows.filter(q=>!q.pushed).map(q=>q.moved)),.5),le(Math.max(...rows.map(q=>q.hits)),0),ge(rows.filter(q=>!q.pushed).length,5)],{'[metre,u,v,movedPx,movedAwayFromAnyLimit,stepsAtALimit,hits]':rows.map(q=>[q.s,q.u,q.v,q.moved,q.free,q.pushed,q.hits])});
  } } finally { tag=''; } };

const ORDER=['TM1','TV3','TV4','TF1','TF2','TF3','TF4','TF5','TF6','TF7','TF8','TF9','TO1','TO2','TO3','TO4','TH1','TH2','TH4','Mmind','Mtwo','Mhold','Mrestart','Mlost','Mhide','Msize','Mslow30','Mslow20','Mslowstill'];
const OWN=new Set(['TV3','TV4']);          // these choose their own picture sizes
const want=name=>!ONLY||ONLY.some(o=>name.startsWith(o)||(o==='TH3'&&name==='TH1'));
const section=async(name,fn,sizes)=>{const t0=Date.now();cur=name;for(const [w,h] of sizes){size=w+'x'+h;try{if(!b.connected){b=await launch();g=null;}await page(w,h);await fn(w,h);}catch(e){say(name.startsWith('M')?'TF1':name,'the section could not be run to its end',false,{section:name,error:e.message.split('\n')[0]});await fresh();}if(g){await g.hand.all().catch(()=>{});if(g.lostPeace)console.log('# __peace had to be set again '+g.lostPeace+' times');}}await fresh();console.log(`# ${name}: ${((Date.now()-t0)/1000).toFixed(0)} s`);};
for(const name of ORDER)if(want(name))await section(name,S[name],OWN.has(name)?[SIZES[0]]:SIZES);
const errs=allErrs.flatMap(([s,a])=>a.map(e=>'['+s+'] '+e));size='-';
say('TF7','no page error and no console error over the whole run',[le(errs.length,0)],{errors:errs.length,first:errs.slice(0,5)});
console.log(`# ${n.PASS} passed, ${n.FAIL} failed, ${n.SKIP} skipped`);
if(IMP){console.log(`# impossible numbers: ${n.FAIL} lines failed as they should, ${n.PASS} lines still passed`);for(const l of passedImp)console.log('# still passed: '+l);}
await b.close();process.exit(n.FAIL?1:0);
