// The version seen from above (../game/TOPDOWN.md): real touches, and the page's own hooks for long stretches.  Stage A covers TM, TV, TF1 to TF6, TF9 without its aim line, and the TK hooks.
// usage: node peregrine/tests/top_test.mjs      (PAGE=<index.html> to test another copy; ONLY=TV3,TF1 runs some sections; OUT=<dir> keeps the pictures it sampled; exit code 1 on any FAIL)
// The picture is drawn small (the page's own #q=low&mp=.06) so that frames come quickly; the places and sizes measured are CSS pixels, so they do not depend on it.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const URL0=/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE,SMALL='#q=low&mp=.06',ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const errs=[];let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
const f1=v=>Math.round(v*10)/10,wait=ms=>new Promise(r=>setTimeout(r,ms));
const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
const view=async(w,h)=>p.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true,isMobile:true});
const load=async hash=>{await p.goto('about:blank');await p.goto(URL0+(hash==null?SMALL:hash));await p.waitForFunction('window.__ready===true',{timeout:300000});};
const frames=(n=2)=>p.evaluate(n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f();}),n);
const top=()=>p.evaluate(()=>__top());
// a new flight by a real tap on START, then the run is put at s metres.  still: the level stands (spd 0), so that a place can be measured
const flight=async(s,still)=>{await view(390,844);await load();await p.tap('#start');await p.waitForFunction('__game.mode==="play"');
  await p.evaluate((s,still)=>{const G=__game;if(s!=null)G.scroll=G.s0+s;G.tc.on=0;if(still)G.spd=0;},s,still);await frames(3);};
const overlaps=`window.__over=()=>{const T=__terrain,s=T.TS();let n=0;for(const q of __ship.points())if(T.floorH(q[1],s+q[2])>q[3])n++;return n;}`;      // the chase game's own judgement: every point of the true outline against the true shapes
const touch=async(x,y)=>p.touchscreen.touchStart(x,y);
// move a finger to (x,y) in steps of at most `step` px, a frame or two apart, noting how far the ship is behind it and overlaps
const drag=async(t,from,to,step,note)=>{const n=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/step));for(let i=1;i<=n;i++){const q=[from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n];await t.move(q[0],q[1]);await frames(2);if(note)await note(q);}};

const sections={
async TM1(){ await view(390,844);await load();await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>.1');const a=await p.evaluate(()=>({top:__game.top,fly:__game.fly}));
  say('TM1 START on the plain page',a.top===true,a);
  await load(SMALL+'&chase');await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>.1');const c=await p.evaluate(()=>({top:__game.top,fly:__game.fly,view:__game.view}));
  say('TM1 START with #chase',c.top===false&&c.fly===true&&c.view==='chase',c); },
async TM2(){ await view(390,844);const r={};for(const [k,h] of [['gpucheck','#gpucheck&live=4'],['top&gpucheck','#top&gpucheck&live=4']]){ await load(SMALL+'&'+h.slice(1));await p.waitForFunction('window.__gpucheck&&__game.mode==="play"&&__game.t>3',{timeout:600000,polling:500});r[k]=await p.evaluate(()=>({top:__game.top,t:+__game.t.toFixed(1),errors:__gpucheck.errors.length,bad:__gpucheck.badMax}));}
  await load();const q=await p.evaluate(()=>{__fly(2);return {top:__game.top,fly:__game.fly};});
  say('TM2 #gpucheck starts the chase game, #top&gpucheck this one, __fly the chase game',r.gpucheck.top===false&&r['top&gpucheck'].top===true&&!q.top&&q.fly&&r['top&gpucheck'].errors===0&&r['top&gpucheck'].bad===0,{...r,__fly:q}); },
async TV3(){ await view(390,844);await load('#q=high&mp=.25');
  for(const t of [3,20,41,62]){ await p.evaluate(t=>__flyTop(t,'still'),t);
    for(const [w,h] of [[375,667],[393,852],[430,932],[844,390]]){ await view(w,h);await wait(100);
      const r=await p.evaluate(()=>{const E=__engine,T=__terrain;__layout();E.dbg.off(['rib','glow','mesh','sprite']);E.dbg.redo('pick');__draw();      // the list of blocks is chosen again, as it is every 14 m of flight (a new size alone does not ask for it)
        const q=E.dbg.scene();let bare=0,n=0;const at=[];for(let j=0;j<=40;j++)for(let i=0;i<=24;i++){const X=Math.min(q.w-1,Math.round(i/24*(q.w-1))),Y=Math.min(q.h-1,Math.round(j/40*(q.h-1)));n++;if(!(q.a[((q.h-1-Y)*q.w+X)*4+3]>0)){bare++;if(at.length<4)at.push([i/24,j/40]);}}
        // every block that shows, bigger than 4 px, is among the ones the engine picked to draw
        const cs=T.TS(),C=__scene.cam,W=E.cam.W,H=E.cam.H,px=H/2/Math.tan(C.fov*Math.PI/360),set=new Set(E.rocks.picked||[]);let seen=0,missing=0;
        for(const o of E.rocks.list){ const y=o.s-cs;if(y<-200||y>1500)continue;const v=E.project(o.x,y,o.z);if(!(v[2]>0&&v[0]>=0&&v[0]<=W&&v[1]>=0&&v[1]<=H))continue;const d=Math.max(1,Math.hypot(o.x-C.x,y-C.y,o.z-C.h));if(o.size*px<d*4)continue;seen++;if(!set.has(o))missing++; }
        E.dbg.off([]);__draw();return {n,bare,at,seen,missing,W,H};});
      if(process.env.OUT){fs.mkdirSync(process.env.OUT,{recursive:true});await p.screenshot({path:`${process.env.OUT}/TV3_${w}x${h}_t${t}.png`});}
      say(`TV3 ${w}x${h} t=${t} ground everywhere, no rock left out`,r.bare===0&&r.missing===0&&r.seen>20,r); } } },
async TV4(){ await view(390,844);await load();const r=await p.evaluate(()=>{__flyTop(0,'still');__layout();__draw();const E=__engine,h=__game.hero,X=__ship.points().map(q=>E.project(q[1],q[2],q[3])[0]),c=E.project(h.x,h.y,h.z);return {widthPct:+((Math.max(...X)-Math.min(...X))/E.cam.W*100).toFixed(2),downPct:+(c[1]/E.cam.H*100).toFixed(2),cam:__aimCam()};});
  say('TV4 ship at home: 18% of the width (16 to 20), 77% down (75 to 79)',r.widthPct>=16&&r.widthPct<=20&&r.downPct>=75&&r.downPct<=79,r);
  say('TV1 camera: 35 degrees down, 48 field of view, 138 m up and 121 m back',r.cam.pitch===-35&&r.cam.fov===48&&r.cam.roll===0,{pitch:r.cam.pitch,fov:r.cam.fov,roll:r.cam.roll}); },
async TF1(){ await flight(220,true);const rows=[];let lag=0,end=0;
  for(const [dx,dy] of [[70,0],[-90,0],[0,-120],[0,60],[55,-45]]){ const from=[195,600],t=await touch(...from);await frames(2);const a=await top();
    await drag(t,from,[from[0]+dx,from[1]+dy],14,async q=>{const s=await top();lag=Math.max(lag,Math.hypot((s.x-a.x)-(q[0]-from[0]),(s.y-a.y)-(q[1]-from[1])));});
    await wait(100);await frames(2);const z=await top(),e=Math.hypot(z.x-a.x-dx,z.y-a.y-dy);end=Math.max(end,e);rows.push({drag:[dx,dy],ship:[f1(z.x-a.x),f1(z.y-a.y)],off:+e.toFixed(2)});await t.end();await frames(1); }
  say('TF1 five drags, 1 px for 1 px (0.5 px after; never more than 12 behind)',end<=.5&&lag<=12,{worstAfter:+end.toFixed(2),worstWhileMoving:+lag.toFixed(2),rows}); },
async TF2(){ for(const [name,s] of [['on a straight',500],['in a bend',2900]]){ await flight(s,false);const t=await touch(100,500);await frames(2);
    const r=await p.evaluate(()=>{const G=__game;G.paused=true;const a=__top();let m=0,y0=a.cam.yaw,y1=y0;for(let i=0;i<180;i++){__simSkip(1/60-1e-9);const q=__top();m=Math.max(m,Math.hypot(q.x-a.x,q.y-a.y));y0=Math.min(y0,q.cam.yaw);y1=Math.max(y1,q.cam.yaw);}return {moved:+m.toFixed(3),cameraTurned:+(y1-y0).toFixed(1),metres:Math.round(__terrain.TS()),alive:G.hero.alive,at:[Math.round(a.x),Math.round(a.y)]};});
    await t.end();say('TF2 a still finger for 3 s '+name,r.moved<=.5&&r.alive&&(name==='on a straight'||r.cameraTurned>3),r); } },
async TF3(){ await flight(220,true);await p.evaluate(overlaps);const W=390,H=844;
  const push=async(from,to)=>{const t=await touch(...from);await frames(2);await drag(t,from,to,60);await frames(2);const a=await top(),d=[Math.sign(from[0]-to[0]),Math.sign(from[1]-to[1])],back=[to[0]+10*d[0],to[1]+10*d[1]];await drag(t,to,back,5);await frames(2);const z=await top();await t.end();await frames(1);return {a,z,moved:f1(Math.hypot(z.x-a.x,z.y-a.y))};};
  const hw=()=>p.evaluate(()=>{const E=__engine,X=__ship.points().map(q=>E.project(q[1],q[2],q[3])[0]),c=__top().x;return Math.max(...X.map(v=>Math.abs(v-c)));});
  for(const [name,from,to,limit] of [['left',[385,600],[3,600],'x0'],['right',[5,600],[387,600],'x1'],['top',[195,840],[195,5],'y0'],['bottom',[195,5],[195,840],'y1']]){
    const r=await push(from,to),v=r.a[limit[0]],half=await hw();
    const spec=name==='top'?Math.abs(r.a.y-.38*H)<=1.5:name==='bottom'?Math.abs(r.a.y-(H-112))<=1.5:name==='left'?r.a.x-half>=.04*W-1:r.a.x+half<=W-.04*W+1;
    say(`TF3 ${name} limit`,spec&&Math.abs(v-r.a.box[limit])<=1.5,{ship:[f1(r.a.x),f1(r.a.y)],halfWidth:f1(half),box:r.a.box[limit]&&f1(r.a.box[limit])});
    say(`TF4 ${name}: 10 px back after dragging far past`,Math.abs(r.moved-10)<=.6,{moved:r.moved}); }
  // the same against rock: where the walls close in, the box is the rock's
  await flight(1545,true);await p.evaluate(overlaps);
  for(const [name,from,to,limit] of [['left wall',[385,500],[3,500],'x0'],['right wall',[5,500],[387,500],'x1']]){
    const t0=await touch(195,840);await drag(t0,[195,840],[195,520],60);await t0.end();await frames(1);
    const r=await push(from,to),n=await p.evaluate(()=>__over()),half=await hw(),bound=name==='left wall'?r.a.x-half>.04*W+3:r.a.x+half<W*.96-3;
    say(`TF3 ${name}: the ship stops at rock, inside the picture's own limit`,bound&&n===0&&Math.abs(r.a.x-r.a.box[limit])<=4,{ship:f1(r.a.x),box:f1(r.a.box[limit]),screenLimit:f1(name==='left wall'?.04*W+half:.96*W-half),pointsInRock:n,floor:[f1(r.a.floor.l),f1(r.a.floor.r)]});
    say(`TF4 ${name}: 10 px back after dragging far past`,Math.abs(r.moved-10)<=1.5,{moved:r.moved}); } },
async TF5(){ await view(390,844);await load();await p.evaluate(overlaps);
  for(const [kind,sec,seed] of [['weave',20,11],['weave',70,5],['casual',70,7],['still',70,11]]){
    const r=await p.evaluate((kind,sec,seed)=>{__flyTop(0,kind,seed);let worst=0,frames=0,jump=0,was=null,hi=[1e9,-1e9,1e9,-1e9];const G=__game;
      for(let i=0;i<sec*60&&G.mode==='play';i++){ __simSkip(1/60-1e-9);const n=__over();if(n){frames++;worst=Math.max(worst,n);}const u=G.tp.u,v=G.tp.v;hi=[Math.min(hi[0],u),Math.max(hi[1],u),Math.min(hi[2],v),Math.max(hi[3],v)];if(was&&kind==='still')jump=Math.max(jump,Math.hypot((u-was[0])*390,(v-was[1])*844));was=[u,v]; }
      return {seconds:+G.t.toFixed(1),metres:Math.round(__terrain.TS()),framesInRock:frames,pointsWorst:worst,overlapsCounted:G.overlaps,alive:G.hero.alive,mode:G.mode,ranged:hi.map(v=>+v.toFixed(2)),offBox:hi[0]<.095||hi[1]>.905||hi[2]<.375||hi[3]>(844-112)/844+.01,...(kind==='still'?{rockPushedPxInAFrame:+jump.toFixed(1)}:{})};},kind,sec,seed);
    say(`TF5 ${kind} for ${sec} s (seed ${seed}): never in rock`,r.framesInRock===0&&!r.offBox&&r.alive&&(sec<60?r.seconds>=sec-.1:r.mode==='end'),r); } },
async TF6(){ await flight(220,true);const t=await touch(150,620);await drag(t,[150,620],[190,590],10);const a=await top();await t.end();await frames(4);const lifted=await top();
  const u=await touch(300,400);await frames(4);const touched=await top();
  say('TF6 lifting leaves the ship; a new touch moves nothing',Math.hypot(lifted.x-a.x,lifted.y-a.y)<.5&&Math.hypot(touched.x-a.x,touched.y-a.y)<.5,{before:[f1(a.x),f1(a.y)],lifted:[f1(lifted.x),f1(lifted.y)],touched:[f1(touched.x),f1(touched.y)]});
  const v=await touch(80,700);await frames(2);await drag(v,[80,700],[120,640],10);const second=await top();
  await drag(u,[300,400],[280,420],10);const first=await top();
  say('TF6 a second finger does nothing and does not disturb the first',Math.hypot(second.x-touched.x,second.y-touched.y)<.5&&Math.abs(first.x-second.x+20)<.6&&Math.abs(first.y-second.y-20)<.6,{secondFinger:[f1(second.x-touched.x),f1(second.y-touched.y)],firstThen:[f1(first.x-second.x),f1(first.y-second.y)]});
  await u.end();await frames(3);const over=await top();await drag(v,[120,640],[145,655],10);const z=await top();await v.end();
  say('TF6 the first lifts: the second takes over with no jump',Math.hypot(over.x-first.x,over.y-first.y)<.5&&Math.abs(z.x-over.x-25)<.6&&Math.abs(z.y-over.y-15)<.6,{jump:f1(Math.hypot(over.x-first.x,over.y-first.y)),moved:[f1(z.x-over.x),f1(z.y-over.y)]}); },
// (kept in TF6's place in the run: the phone takes a touch away mid-drag)
async TF6lost(){ await flight(220,true);const cdp=await p.createCDPSession(),ev=async(type,pts)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({x:q[0],y:q[1],id:1}))});await frames(2);};
  await ev('touchStart',[[150,620]]);await ev('touchMove',[[180,600]]);const a=await top();await ev('touchCancel',[]);const lost=await top();await ev('touchStart',[[300,400]]);const b0=await top();await ev('touchMove',[[280,420]]);const c=await top();await ev('touchEnd',[]);await cdp.detach();
  say('TF6 a touch the phone takes away: the ship stays, and the next one steers with no jump',Math.hypot(lost.x-a.x,lost.y-a.y)<.5&&Math.hypot(b0.x-a.x,b0.y-a.y)<.5&&Math.abs(c.x-b0.x+20)<.6&&Math.abs(c.y-b0.y-20)<.6,{jump:f1(Math.hypot(b0.x-a.x,b0.y-a.y)),moved:[f1(c.x-b0.x),f1(c.y-b0.y)]}); },
async TF9(){ await view(390,844);await load();const r=await p.evaluate(()=>{const a=__flyTop(5,'still'),G=__game,b=G.sh,y=__aimCam().yaw*Math.PI/180;return {shots:a.shots,pairsPerSecond:+(a.shots/2/a.t).toFixed(2),inTheAir:b.length,straight:b.every(q=>q.uz===0&&Math.abs(Math.atan2(q.ux,q.uy)-y)<.3),furthest:Math.round(Math.max(...b.map(q=>q.y))),enemies:G.fo.length+G.en.length};});
  say('TF9 the guns fire by themselves, about 8 pairs a second, straight ahead; no enemies',r.pairsPerSecond>7.5&&r.pairsPerSecond<9&&r.straight&&r.furthest>300&&r.enemies===0,r); },
async TK(){ await view(390,844);await load();const r=await p.evaluate(()=>{const a=__flyTop(2,'casual',3);return {fly:a,top:__top(),game:__game.top};});const t=r.top;
  say('TK __game.top, __top(), __flyTop()',r.game===true&&['finished','t','hull','hits','lost','overlaps','shots'].every(k=>k in r.fly)&&t.box.x0<=t.x&&t.x<=t.box.x1&&t.box.y0<=t.y&&t.y<=t.box.y1&&t.cam.fov===48&&t.floor.l<t.floor.r,{fly:r.fly,x:f1(t.x),y:f1(t.y),box:Object.fromEntries(Object.entries(t.box).map(([k,v])=>[k,f1(v)])),floor:[f1(t.floor.l),f1(t.floor.r)]}); }
};
try{ for(const [name,run] of Object.entries(sections)){ if(ONLY&&!ONLY.includes(name))continue;try{await run();}catch(e){say(name+' did not run',false,String(e&&e.message||e));} }
  say('no page errors',errs.length===0,errs.slice(0,5)); }
finally{ await b.close(); }
process.exit(ok?0:1);
