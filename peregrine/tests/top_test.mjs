// The version seen from above (../game/TOPDOWN.md): real touches, and the page's own hooks for long stretches.  Covers TM, TV, TF, TO, TH and TK (the battles, TB, are a later job).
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
// Every section but the battles' own flies in peace (__peace): no craft, so that rock, the picture and the instruments are measured alone.
const load=async(hash,war)=>{await jumps();await p.goto('about:blank');await p.goto(URL0+(hash==null?SMALL:hash));await p.waitForFunction('window.__ready===true',{timeout:300000});if(!war)await p.evaluate(()=>window.__peace&&__peace(true));await p.evaluate(watchJumps);};
// A test that jumps along the level (sets __game.scroll) can put the ship into rock, where it is lost some frames before the card shows: every jump is checked at the first step or frame after
// it, and a lost ship after any jump fails the run
const lostJumps=[];
const watchJumps=()=>{const G=__game;let v=G.scroll,from=null;Object.defineProperty(G,'scroll',{configurable:true,enumerable:true,get:()=>v,set:x=>{if(Math.abs(x-v)>100)from=[Math.round(v-G.s0),Math.round(x-G.s0)];v=x;}});
  window.__lostAfterJump=[];const check=()=>{if(from&&!G.hero.alive)window.__lostAfterJump.push(from);from=null;};const sim=window.__simSkip;window.__simSkip=(...a)=>{const r=sim(...a);check();return r;};window.__jumpCheck=check;};
const jumps=async()=>lostJumps.push(...await p.evaluate(()=>{if(window.__jumpCheck)__jumpCheck();return (window.__lostAfterJump||[]).splice(0);}).catch(()=>[]));
const frames=(n=2)=>p.evaluate(n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f();}),n);
const top=()=>p.evaluate(()=>__top());
// a new flight by a real tap on START, then the run is put at s metres.  still: the level stands (spd 0), so that a place can be measured
const flight=async(s,still)=>{await view(390,844);await load();await p.tap('#start');await p.waitForFunction('__game.mode==="play"');
  await p.evaluate((s,still)=>{const G=__game;if(s!=null)G.scroll=G.s0+s;G.tc.on=0;if(still)G.spd=0;},s,still);await frames(3);await jumps();};
const overlaps=`window.__over=()=>{const T=__terrain,s=T.TS(),h=__game.hero,k=[h.roll,h.pitch];h.roll=h.pitch=0;let n=0;for(const q of __ship.points())if(T.floorH(q[1],s+q[2])>q[3])n++;h.roll=k[0];h.pitch=k[1];__ship.pose();return n;}`;      // the chase game's own judgement: every point of the true outline against the true shapes
const touch=async(x,y)=>p.touchscreen.touchStart(x,y);
// move a finger to (x,y) in steps of at most `step` px, a frame or two apart, noting how far the ship is behind it and overlaps
const drag=async(t,from,to,step,note)=>{const n=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/step));for(let i=1;i<=n;i++){const q=[from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n];await t.move(q[0],q[1]);await frames(2);if(note)await note(q);}};

const hudlog=`(()=>{const C=CanvasRenderingContext2D.prototype;if(!C.__logged){C.__logged=1;let path=[];const mine=c=>c.canvas.id==='hud'&&window.__log;
  const at=(c,x,y)=>{const m=c.getTransform(),k=innerHeight/c.canvas.height;return [(m.a*x+m.c*y+m.e)*k,(m.b*x+m.d*y+m.f)*k];};
  const box=a=>[Math.min(...a.map(v=>v[0])),Math.min(...a.map(v=>v[1])),Math.max(...a.map(v=>v[0])),Math.max(...a.map(v=>v[1]))];
  const wrap=(n,f)=>{const o=C[n];C[n]=function(...a){if(mine(this))f(this,a);return o.apply(this,a);};};
  wrap('beginPath',()=>path=[]);wrap('moveTo',(c,a)=>path.push(at(c,a[0],a[1])));wrap('lineTo',(c,a)=>path.push(at(c,a[0],a[1])));
  wrap('arc',(c,a)=>{for(const [x,y] of [[-1,-1],[1,1]])path.push(at(c,a[0]+x*a[2],a[1]+y*a[2]));});
  wrap('rect',(c,a)=>path.push(at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])));
  for(const n of ['fill','stroke'])wrap(n,c=>{if(path.length&&c.globalAlpha>.02)__log.push({op:n,style:String(n==='fill'?c.fillStyle:c.strokeStyle),pts:path.slice(),n:path.length,box:box(path)});});
  wrap('fillRect',(c,a)=>{if(c.globalAlpha>.02)__log.push({op:'rect',style:String(c.fillStyle),box:box([at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])])});});
  wrap('drawImage',(c,a)=>__log.push({op:'image',style:'',box:box([at(c,a[1],a[2]),at(c,a[1]+(a[3]||a[0].width),a[2]+(a[4]||a[0].height))])}));
  wrap('fillText',(c,a)=>{if(!(c.globalAlpha>.02))return;const px=+(/([\\d.]+)px/.exec(c.font)||[0,10])[1],w=c.measureText(a[0]).width,x=a[1]-(c.textAlign==='center'?w/2:c.textAlign==='right'?w:0);__log.push({op:'text',text:String(a[0]),style:String(c.fillStyle),box:box([at(c,x,a[2]-px*.75),at(c,x+w,a[2]+px*.2)])});});}
  window.__hud=()=>{window.__log=[];__draw();const L=window.__log;window.__log=null;return L;};})()`;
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
async TF2(){ for(const [name,s] of [['on a straight',700],['in a bend',2900]]){ await flight(s,false);const t=await touch(100,500);await frames(2);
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
async TF5(){ for(const [w,h] of [[375,667],[390,844],[430,932]]){ await view(w,h);await load();await p.evaluate(overlaps);
    const r=await p.evaluate(()=>{const G=__game,H=innerHeight,W=Math.min(innerWidth,H*.62);const out={};
      const judge=(name,kind,sec,seed,from,wild)=>{__flyTop(0,kind,seed);if(from)G.scroll=G.s0+from;G.hull=G.hullMax=wild||kind==='weave'?999:4;const o=out[name]||(out[name]={frames:0,inRock:0,worst:0,offBox:0,counted:0,runs:[]});let i=0;
        for(;i<sec*60&&G.mode==='play'&&G.hero.alive;i++){ if(wild&&i%18===0){const q=Math.sin(i*12.9898+seed)*43758.5453,r=q-Math.floor(q),q2=Math.sin(i*78.233+seed)*12345.678,r2=q2-Math.floor(q2);G.hero.pxX=(r-.5)*2*W;G.hero.pxY=(r2-.5)*H;}
          __simSkip(1/60-1e-9);if(!G.hero.alive)break;const n=__over();o.frames++;if(n){o.inRock++;o.worst=Math.max(o.worst,n);}const u=G.tp.u,v=G.tp.v;if(u<.04||u>.96||v<.38-.004||v>(H-112*W/390)/H+.004)o.offBox++; }
        o.counted+=G.overlaps;o.runs.push([from||0,+G.t.toFixed(1),G.hero.alive?'alive':'lost',G.hull]); };
      for(const from of [0,1500,3000,4500,6000])judge('weave','weave',10,11,from);for(let from=0;from<=6750;from+=450)judge('any finger','still',8,from+7,from,true);
      judge('casual','casual',70,7);judge('still','still',70,11);return out;});
    for(const [k,o] of Object.entries(r)) say(`TF5 ${w}x${h} ${k}: never in rock, never off the box`,o.inRock===0&&o.counted===0&&o.offBox===0&&o.frames>(k==='casual'||k==='still'?3600:900),o); } },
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
  say('TF9 the guns fire by themselves, about 8 pairs a second, straight ahead; none of the chase game\'s craft',r.pairsPerSecond>7.5&&r.pairsPerSecond<9&&r.straight&&r.furthest>300&&r.enemies===0,r); },
async TK(){ await view(390,844);await load();const r=await p.evaluate(()=>{const a=__flyTop(2,'casual',3);return {fly:a,top:__top(),game:__game.top};});const t=r.top;
  say('TK __game.top, __top(), __flyTop()',r.game===true&&['finished','t','hull','hits','lost','overlaps','shots'].every(k=>k in r.fly)&&r.fly.hits===0&&r.fly.lost===false&&t.box.x0<=t.x&&t.x<=t.box.x1&&t.box.y0<=t.y&&t.y<=t.box.y1&&t.cam.fov===48&&t.floor.l<t.floor.r,{fly:r.fly,x:f1(t.x),y:f1(t.y),box:Object.fromEntries(Object.entries(t.box).map(([k,v])=>[k,f1(v)])),floor:[f1(t.floor.l),f1(t.floor.r)]}); }
,
// what the instruments draw on their own canvas, each op with its box in CSS px of the picture
// (flown at 700 m, with no standing rock ahead: the line stops at one)
async TF9aim(){ await flight(700,true);await p.evaluate(hudlog);
  const r=await p.evaluate(()=>{const G=__game;G.paused=true;const run=dx=>{for(let i=0;i<20;i++){G.hero.pxX+=dx/20;__simSkip(1/60-1e-9);}for(let i=0;i<30;i++)__simSkip(1/60-1e-9);const L=__hud().filter(o=>o.op==='stroke'&&/70, 165, 255/.test(o.style));const q=__top();return {lines:L.length,from:L[0]&&L[0].pts[0],to:L[0]&&L[0].pts[L[0].pts.length-1],n:L[0]&&L[0].pts.length,ship:[q.x,q.y],W:Math.min(innerWidth,innerHeight*.62),H:innerHeight};};return [run(-90),run(180)];});
  const good=a=>a.lines===1&&a.from[1]<a.ship[1]&&Math.abs(a.from[0]-a.ship[0])<25&&a.to[1]<a.H*.25&&Math.abs(a.to[0]-a.W/2)<Math.abs(a.from[0]-a.W/2)*.6;
  say('TF9 a faint aim line on the ground ahead of the ship, leaning to the middle as it goes up',r.every(good),r.map(a=>({ship:a.ship.map(f1),from:a.from&&a.from.map(f1),to:a.to&&a.to.map(f1),points:a.n}))); },
async TF7(){ await view(390,844);await load();await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>1.2',{timeout:120000});
  const state=()=>p.evaluate(()=>{const G=__game,b=G.sh[0];return {mode:G.mode,paused:!!G.paused,t:+G.t.toFixed(3),scroll:+G.scroll.toFixed(2),u:+G.tp.u.toFixed(4),v:+G.tp.v.toFixed(4),score:G.score,hull:G.hull,shield:G.shield,hits:G.nHits,bolts:G.sh.length,bolt:b?+b.y.toFixed(2):0,rocks:__terrain.STACKS.filter(k=>k[11]&&!k[5]).length};});
  const shown=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0;},sel);
  const mid=sel=>p.evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},sel);
  const fresh=await state();
  await p.tap('#pause');await frames(3);const a=await state();await wait(700);const z=await state();
  say('TF7 the pause button stops everything',a.paused&&JSON.stringify(a)===JSON.stringify(z)&&await shown('#resume'),{paused:a,later:z});
  let t=await touch(195,780);await drag(t,[195,780],[90,700],30);await t.end();await p.touchscreen.tap(30,30);await frames(2);const m=await state();
  say('TF7 a finger on the panel outside its buttons does nothing',m.paused&&m.u===a.u&&m.v===a.v&&m.t===a.t,{u:m.u,v:m.v,paused:m.paused});
  await p.tap('#resume');await frames(2);const res=await state();
  say('TF7 RESUME carries on from there',!res.paused&&res.mode==='play'&&res.u===a.u&&res.v===a.v&&res.t>=a.t&&res.t-a.t<.5,{before:[a.t,a.u,a.v],after:[res.t,res.u,res.v]});
  t=await touch(200,600);await drag(t,[200,600],[220,590],10);await p.keyboard.press('p');await frames(2);const h0=await state();await drag(t,[220,590],[100,500],30);await p.keyboard.press('p');await frames(3);const h1=await state();await drag(t,[100,500],[125,500],9);const h2=await state();await t.end();
  say('TF7 a finger that moves while paused moves nothing, then or later',h0.paused&&!h1.paused&&Math.abs(h1.u-h0.u)*390<.6&&Math.abs(h1.v-h0.v)*844<.6&&Math.abs((h2.u-h1.u)*390-25)<1.5,{atPause:[h0.u,h0.v],afterResume:[h1.u,h1.v],thenMovedPx:f1((h2.u-h1.u)*390)});
  const shot=await p.evaluate(()=>{const G=__game;G.paused=true;G.scroll=G.s0+700;__simSkip(3);G.paused=false;G.score=999;G.hull=2;G.shield=1;return __terrain.STACKS.filter(k=>k[11]&&k[5]).length;});await frames(2);
  await p.tap('#pause');await frames(2);const at=await mid('#restart');await p.touchscreen.tap(...at);await p.touchscreen.tap(...at);await frames(2);const n=await state();await wait(300);const n2=await state();
  say('TF7 START AGAIN (a double tap): one clean start',shot>=1&&n.mode==='play'&&!n.paused&&n.t<1&&n.score===0&&n.hull===fresh.hull&&n.shield===fresh.shield&&n.hits===0&&n.rocks===3&&n.u===.5&&Math.abs(n.v-fresh.v)<1e-3&&!n2.paused&&n2.t>n.t,{rocksShotBefore:shot,fresh:[fresh.t,fresh.hull,fresh.shield],again:n});
  const sound=()=>p.evaluate(()=>document.querySelector('#sound').textContent);
  await p.tap('#pause');await frames(2);const s0=await sound(),sat=await mid('#sound');await p.touchscreen.tap(...sat);await frames(1);const s1=await sound();await p.touchscreen.tap(...sat);await p.touchscreen.tap(...sat);await frames(1);const s2=await sound();
  await p.tap('#restart');await frames(2);await p.tap('#pause');await frames(2);const s3=await sound();await p.tap('#sound');await p.tap('#resume');await frames(2);
  say('TF7 SOUND answers one tap, a double tap leaves it, and it stays off through a restart',/ON/.test(s0)&&/OFF/.test(s1)&&/OFF/.test(s2)&&/OFF/.test(s3),{states:[s0,s1,s2,s3]});
  // lose the ship: the guns are held off, so the rock at 1080 m is still standing when the ship gets there
  await p.evaluate(()=>{const G=__game;G.scroll=G.s0+880;G.hero.fire=1e9;});await p.waitForFunction('!__game.hero.alive',{timeout:120000,polling:100});
  const why=await p.evaluate(()=>({why:__game.why,at:Math.round(__terrain.TS())}));
  await p.touchscreen.tap(360,36);await frames(2);const beat=await p.evaluate(()=>({paused:!!__game.paused,mode:__game.mode}));
  await p.waitForFunction('__game.mode==="end"',{timeout:120000,polling:100});await p.waitForFunction(()=>{const e=document.querySelector('#again'),r=e.getBoundingClientRect();return r.width>0&&getComputedStyle(document.querySelector('#end')).visibility!=='hidden';},{timeout:60000});await wait(900);
  const card=await p.evaluate(()=>document.querySelector('#end').innerText),before=await state(),pb=await shown('#pause');
  say('TO3 nose-first into a rock loses the ship, and the card says what was hit',/nose-first into the standing rock/.test(card)&&/nose-first/.test(why.why)&&why.at>1000&&why.at<1085,{...why,card:card.replace(/\s+/g,' ').slice(0,200)});
  const again=await mid('#again');t=await touch(60,700);await drag(t,[60,700],again,60);await t.end();await p.touchscreen.tap(60,760);await frames(3);const behind=await state();
  say('TF7 the breaking-up beat and the card outside its buttons take no touch',!beat.paused&&!pb&&behind.mode==='end'&&!behind.paused&&behind.u===before.u&&behind.v===before.v&&behind.score===before.score,{beat,pauseButtonShown:pb,mode:behind.mode});
  await p.tap('#again');await frames(2);const f=await state(),ft=await p.evaluate(()=>__game.top);
  say('TF7 FLY AGAIN after a loss starts fresh',ft===true&&f.mode==='play'&&!f.paused&&f.t<1&&f.score===0&&f.hull===fresh.hull&&f.rocks===3&&f.u===.5,f);
  await p.evaluate(()=>__flyTop(70,'still'));await p.waitForFunction(()=>document.querySelector('#again').getBoundingClientRect().width>0,{timeout:60000});await wait(900);
  const c2=await p.evaluate(()=>({card:document.querySelector('#end').innerText.replace(/\s+/g,' '),score:__game.score,mode:__game.mode}));await p.tap('#again');await p.waitForFunction('__game.mode==="play"&&__game.t>.2',{timeout:60000});const g=await state();
  say('TF7 the end card shows the score, and FLY AGAIN starts fresh',c2.mode==='end'&&c2.card.includes(c2.score.toLocaleString('en-US'))&&!g.paused&&g.score===0&&g.hull===fresh.hull&&g.rocks===3,{...c2,card:c2.card.slice(0,160),again:{t:g.t,score:g.score}}); },
async TF8(){ await view(390,844);await load();const r=await p.evaluate(()=>{__flyTop(3,'still');const G=__game,h=G.hero,run=(n,dx,dy)=>{for(let i=0;i<n;i++){h.pxX+=dx;h.pxY+=dy;__simSkip(1/60-1e-9);}return {roll:+h.roll.toFixed(1),pitch:+h.pitch.toFixed(1),plume:+Math.max(.55,Math.min(1.7,1+h.vy/34)).toFixed(2)};};
    h.pxX=h.pxY=0;const flat=run(5,0,0),right=run(15,7,0),stopR=run(24,0,0),left=run(15,-7,0),stopL=run(24,0,0),up=run(20,0,-6),stopU=run(24,0,0),down=run(15,0,6);run(24,0,0);
    const a=__top();h.roll=30;h.pitch=-8;const b=__top();h.roll=h.pitch=0;
    return {flat,right,stopR,left,stopL,up,stopU,down,boxLevel:a.box,boxBanked:b.box};});
  say('TF8 banks about 30 degrees into a sideways move, level again within 0.4 s',r.right.roll>=25&&r.right.roll<=31&&r.left.roll<=-25&&r.left.roll>=-31&&Math.abs(r.stopR.roll)<2&&Math.abs(r.stopL.roll)<2,{right:r.right.roll,left:r.left.roll,after04s:[r.stopR.roll,r.stopL.roll]});
  say('TF8 nose dips a little and the plumes lengthen going up the picture',r.up.pitch<-4&&r.up.pitch>=-9&&r.up.plume>1.3&&r.flat.plume===1&&Math.abs(r.stopU.pitch)<1&&Math.abs(r.down.pitch)<1,{up:r.up,level:r.flat,after:r.stopU,down:r.down});
  say('TF8 the shape that hits things stays level',JSON.stringify(r.boxLevel)===JSON.stringify(r.boxBanked),{level:r.boxLevel,banked:r.boxBanked}); },
// TO1 and TO2 from the true shapes, on a 1 m grid at the height the ship flies
async TO1(){ await view(390,844);await load();const r=await p.evaluate(()=>{__flyTop(0,'still');const T=__terrain,h=__game.hero;h.roll=h.pitch=0;const low=Math.min(...__ship.points().map(q=>q[3]-h.z))-.3,xs=__ship.points().map(q=>q[1]-h.x),span=Math.max(...xs)-Math.min(...xs);
    const L=7800,X=141,g=new Uint8Array(X*L),C=[],Wd=[];for(let s=0;s<L;s++){const q=T.canyonAt(s),z=T.baseAt(s)+25+low;C[s]=q.c;Wd[s]=q.w;for(let i=0;i<X;i++)if(T.floorH(q.c+i-70,s)>z)g[s*X+i]=1;}
    let narrow=1e9,at=0;for(let s=0;s<L;s++){let best=0,run=0;for(let i=0;i<=X;i++){if(i<X&&!g[s*X+i])run++;else{best=Math.max(best,run);run=0;}}if(best<narrow){narrow=best;at=s;}}
    // what stands free in the channel: blocked cells that no chain of blocked cells ties to a wall
    const seen=new Uint8Array(X*L),st=[],nb=k=>{const s=k/X|0,i=k%X,o=[];if(i>0)o.push(k-1);if(i<X-1)o.push(k+1);if(s>0)o.push(k-X);if(s<L-1)o.push(k+X);return o;};
    for(let s=0;s<L;s++)for(const i of [0,X-1])if(g[s*X+i]&&!seen[s*X+i]){seen[s*X+i]=1;st.push(s*X+i);}while(st.length)for(const m of nb(st.pop()))if(g[m]&&!seen[m]){seen[m]=1;st.push(m);}
    const isl=[];for(let k=0;k<X*L;k++)if(g[k]&&!seen[k]){let n=0,sx=0,s0=1e9,s1=-1;seen[k]=1;st.push(k);while(st.length){const q=st.pop(),s=q/X|0;n++;sx+=q%X-70;s0=Math.min(s0,s);s1=Math.max(s1,s);for(const m of nb(q))if(g[m]&&!seen[m]){seen[m]=1;st.push(m);}}
      if(n<4)continue;const x=sx/n,shoot=T.STACKS.some(k=>k[11]&&k[0]>=s0-6&&k[0]<=s1+6);isl.push({s0,s1,x:+x.toFixed(1),half:Math.round(Wd[s0]),shoot,centreThird:Math.abs(x)<=Wd[s0]/3});}
    return {narrow,at,span:+span.toFixed(1),isl};});
  say('TO1 nowhere narrower than 33 m at the height of the ship, and two and a half ships',r.narrow>=33&&r.narrow>=2.5*r.span,{narrowest:r.narrow,atMetres:r.at,shipSpan:r.span});
  const bad=r.isl.filter(i=>i.shoot&&!i.centreThird);
  say('TO2 every rock standing in the channel can be shot and stands on the centre third (or leaves 33 m: TO1)',r.isl.some(i=>i.shoot)&&r.narrow>=33&&bad.length===0,{standing:r.isl});
  const seen=[];for(const i of r.isl.filter(i=>i.shoot)){ const s=(i.s0+i.s1)/2;// the guns held: they would have shot it down before it came this near
    seen.push(await p.evaluate((s,x)=>{__flyTop(0,'still');__game.scroll=__game.s0+s-450;__game.hero.fire=1e9;__simSkip(1.5);__layout();__draw();const T=__terrain,E=__engine,c=T.canyonAt(s).c,v=E.project(c+x,s-T.TS(),T.baseAt(s)+25);return {rock:Math.round(s),ahead:Math.round(s-T.TS()),standing:T.STACKS.some(k=>k[11]&&Math.abs(k[0]-s)<12&&!k[5]),onPicture:v[2]>0&&v[0]>0&&v[0]<E.cam.W&&v[1]>0&&v[1]<E.cam.H,downPct:Math.round(v[1]/E.cam.H*100)};},s,i.x)); }
  say('TO2 each is in the picture 2 s (250 m) before it reaches the ship',seen.length>0&&seen.every(q=>q.ahead>=250&&q.standing&&q.onPicture),seen); },
async TO3(){ await view(390,844);await load();await p.evaluate(overlaps);await p.evaluate(hudlog);
  // a: the thumb drives the ship sideways into a wall and keeps pushing
  for(const [side,sd] of [['left',-1],['right',1]]){ const r=await p.evaluate(sd=>{__flyTop(11.5,'still');const G=__game,h=G.hero,h0=G.hull,times=[];let was=h0,inRock=0,banner=null;
      for(let i=0;i<300&&h.alive;i++){ h.pxX+=sd*3;__simSkip(1/60-1e-9);if(!h.alive)break;if(__over())inRock++;if(G.hull<was){times.push(+G.t.toFixed(2));was=G.hull;if(!banner){__simSkip(.2);banner={dmg:G.dmg&&[G.dmg.head,G.dmg.why],drawn:__hud().filter(o=>o.op==='text').map(o=>o.text)};was=G.hull;}} }
      return {lost:!h.alive,why:G.why,hullFrom:h0,hull:G.hull,times,inRock,banner,counted:G.overlaps,part:G.parts[sd<0?'L':'R']};},sd);
    const gap=r.times.slice(1).map((t,i)=>t-r.times[i]),head=side.toUpperCase()+' WING DAMAGED';
    say(`TO3 thumb sideways into rock on the ${side}: that wing, one hull point, at most one a second, the HUD says which and why, the ship held off`,r.times.length>=1&&r.part===1&&gap.every(g=>g>=.99)&&r.inRock===0&&r.counted===0&&!!r.banner&&r.banner.dmg[0]===head&&r.banner.drawn.includes(head)&&r.banner.drawn.includes(r.banner.dmg[1])&&/pushed it into/.test(r.banner.dmg[1]),{times:r.times,hull:[r.hullFrom,r.hull],why:r.banner&&r.banner.dmg,lost:r.lost,framesInRock:r.inRock}); }
  // a thumb that never lets up against a wall that stays (the level held still): one point a second, and at the last one the ship is lost
  const many=await p.evaluate(()=>{const G=__game,h=G.hero,out=[];for(const sd of [-1,1]){__flyTop(0,'still');G.scroll=G.s0+1545;G.spd=0;h.fire=1e9;h.pxY=-260;__simSkip(1/60-1e-9);const times=[];let was=G.hull,i=0;
      for(;i<480&&h.alive;i++){h.pxX+=sd*3;__simSkip(1/60-1e-9);if(G.hull<was){times.push(+G.t.toFixed(3));was=G.hull;}}const gaps=times.slice(1).map((t,k)=>+(t-times[k]).toFixed(2));out.push({sd,gaps,lost:!h.alive,why:G.why||'',hullAtStart:G.hullMax});G.spd=1;}return out;});
  say('TO3 a thumb that keeps pushing: one hull point a second at most; with the hull gone the ship is lost and the card will say why',many.every(r=>r.gaps.length===3&&r.gaps.every(g=>g>=.99&&g<1.2)&&r.lost&&/^Hull gone: you pushed it into .+\./.test(r.why)),many);
  // b: a still thumb beside a wall, carried through bends: pushed by the least, never damaged (nose-first into a face is another matter)
  const w=await p.evaluate(()=>{const G=__game,h=G.hero,runs=[];for(const from of [700,1500,2150,2950,3750,4500,5750,6500])for(const u of [.2,.8]){ __flyTop(0,'still');G.scroll=G.s0+from;G.hero.fire=1e9;for(const k of __terrain.STACKS)if(k[11])k[5]=1;G.tp.u=u;__simSkip(1/60-1e-9);let moved=0,worst=0,inRock=0,was=G.tp.u;
        for(let i=0;i<180&&h.alive;i++){__simSkip(1/60-1e-9);if(!h.alive)break;const d=Math.abs(G.tp.u-was)*390;moved+=d;worst=Math.max(worst,d);was=G.tp.u;if(__over())inRock++;}
        runs.push({from,u,movedPx:+moved.toFixed(1),mostInAFrame:+worst.toFixed(1),hits:G.nHits,inRock,lost:!h.alive,why:h.alive?'':G.why}); }return runs;});
  const pushed=w.filter(r=>r.movedPx>3&&!r.lost);
  say('TO3 a wall that sweeps across a still ship pushes it and does no damage',pushed.length>0&&w.every(r=>r.hits===0&&r.inRock===0),{pushedAndAlive:pushed.map(r=>[r.from,r.u,r.movedPx,r.mostInAFrame]),lost:w.filter(r=>r.lost).map(r=>[r.from,r.u,r.why]),damaged:w.filter(r=>r.hits).length});
  // c: a standing rock under one wing only (the guns held off)
  const c=await p.evaluate(()=>{const G=__game,h=G.hero,out=[];for(const u of [.36,.39,.61,.64]){ __flyTop(0,'still');G.scroll=G.s0+930;h.fire=1e9;G.tp.u=u;let inRock=0,first=null;for(let i=0;i<110&&h.alive;i++){__simSkip(1/60-1e-9);if(!h.alive)break;if(__over())inRock++;if(G.nHits&&!first)first=[G.dmg.head,G.dmg.why,Math.round(__terrain.TS())];}out.push({u,first,hits:G.nHits,hull:G.hull,lost:!h.alive,inRock});}return out;});
  const clip=c.filter(r=>r.first&&/clipped the standing rock/.test(r.first[1])&&!r.lost);
  say('TO3 a standing rock under a wing: that wing is damaged, one point, and the ship is held off',clip.length>0&&clip.every(r=>r.hits===1&&r.hull===3&&r.inRock===0&&r.first[0]===(r.u<.5?'RIGHT':'LEFT')+' WING DAMAGED'),c); },
// Walls never take the ship: the thumb hard against each wall for the whole level.  once: driven into it, then held still.  lean: keeps leaning (too gently to count as driving in).  push: drives into it all the way (hull refilled, so only a nose-first end could stop it)
async TO5(){ await view(390,844);await load();for(const fps of [60,30]){ const rows=[];for(const sd of [-1,1])for(const mode of ['once','lean','push']){
      rows.push(await p.evaluate((sd,dt,mode)=>{__flyTop(0,'still');const G=__game,h=G.hero;G.hullMax=G.hull=mode==='push'?999:4;if(mode==='once')h.pxX=sd*600;
        for(let i=0;i<70/dt&&G.mode==='play'&&h.alive;i++){ if(mode==='push')h.pxX+=sd*180*dt;if(mode==='lean')h.pxX+=sd*(G.t<1?300:14)*dt;if(mode==='lean'&&G.t<1)G.press=0;__simSkip(dt-1e-9,dt); }
        const r={side:sd<0?'left':'right',mode,alive:h.alive,why:h.alive?'':G.why,t:+G.t.toFixed(1),hits:mode==='push'?999-G.hull:G.nHits,overlaps:G.overlaps};G.hullMax=G.hull=4;return r;},sd,1/fps,mode)); }
    say(`TO5 ${fps} frames a second: the thumb hard against each wall for the whole level, the ship is never lost`,rows.every(r=>r.alive&&r.t>62&&r.overlaps===0),rows);
    say(`TO5 ${fps} frames a second: a still or leaning thumb is never damaged by a wall`,rows.filter(r=>r.mode!=='push').every(r=>r.hits===0),rows.filter(r=>r.mode!=='push').map(r=>[r.side,r.mode,r.hits])); } },
async FX(){ await view(390,844);await load();const r=await p.evaluate(()=>{__flyTop(11.5,'still');const G=__game,h=G.hero,el=document.querySelector('#hurt'),o=()=>+el.style.opacity||0;for(let i=0;i<300&&G.hull===4;i++){h.pxX-=3;__simSkip(1/60-1e-9);}
    const at=o();let gone=0;for(let i=1;i<60;i++){__simSkip(1/60-1e-9);if(o()===0){gone=i/60;break;}}const c=getComputedStyle(el);return {atHit:+at.toFixed(2),goneAfter:+gone.toFixed(2),picture:c.backgroundImage,edge:c.boxShadow.slice(0,60),inset:/inset/.test(c.boxShadow)};});
  say('FX a hit shows as a glow at the edges only, and is gone in under 0.3 s',r.atHit>.9&&r.goneAfter>0&&r.goneAfter<.3&&r.picture==='none'&&r.inset,r); },
// the seven faults of the flight code (step 2b): each line would have caught one
async FIX(){ await view(390,844);await load();
  const one=await p.evaluate(()=>{const T=__terrain,probe=()=>{const o=[];for(const s0 of [500,1080,2640])for(let x=-30;x<=60;x+=3)for(let d=-24;d<=24;d+=3)o.push(T.floorH(x,s0+d));return o;};
    __flyTop(0,'still');const G=__game,hill=probe();__flyTop(25,'still');const broken=T.STACKS.filter(k=>k[11]&&k[5]).length,t0=performance.now();__flyTop(0,'still');const ms=Math.round(performance.now()-t0),after=probe();
    let off=0;for(let i=0;i<hill.length;i++)off=Math.max(off,Math.abs(after[i]-hill[i]));return {broken,ms,standing:T.STACKS.filter(k=>k[11]&&!k[5]).length,off:+off.toFixed(2)};});
  say('2b.1 FLY AGAIN after shot rock takes under 0.3 s, and the rock stands again',one.broken>=2&&one.ms<300&&one.standing===3&&one.off<8,one);                    // off: the low hills under the strip move with the start of a run
  const two=await p.evaluate(()=>{__flyTop(0,'still');const G=__game,h=G.hero;G.scroll=G.s0+2500;h.fire=1e9;for(let i=0;i<200&&h.alive;i++)__simSkip(1/60-1e-9);return {lost:!h.alive,ship:[h.x,h.y,h.z].map(Math.round),flashes:G.fl.slice(0,3).map(f=>[f.x,f.y,f.z].map(Math.round))};});
  say('2b.2 a loss blows up where the ship was',two.lost&&Math.abs(two.ship[0])>3&&two.flashes.length>0&&two.flashes.every(f=>Math.hypot(f[0]-two.ship[0],f[1]-two.ship[1],f[2]-two.ship[2])<12),two);
  const three=await p.evaluate(()=>[[2050,.2,.45],[2850,.2,.775],[6150,.2,.45]].map(([s,u,v])=>[s,u,v,...[60,30,20].map(fps=>{__flyTop(0,'still');const G=__game;G.scroll=G.s0+s;G.tp.u=u;G.tp.v=v;for(let i=0;i<8*fps&&G.hero.alive;i++)__simSkip(1/fps-1e-9,1/fps);return G.hero.alive?'ok':'LOST';})]));
  say('2b.3 a wall pushes and never takes a parked ship, at 60, 30 and 20 frames a second',three.every(r=>r.slice(3).every(v=>v==='ok')),three);
  const five=[];for(const fps of [60,30])five.push(await p.evaluate(fps=>{let n=0;const lost=[];for(const u of [.1,.38,.5,.58,.75,.9])for(const v of [.39,.5,.6,.8]){n++;__flyTop(0,'still');const G=__game;G.tp.u=u;G.tp.v=v;for(let i=0;i<70*fps&&G.mode==='play'&&G.hero.alive;i++)__simSkip(1/fps-1e-9,1/fps);if(!G.hero.alive)lost.push([u,v,Math.round(__terrain.TS())]);}return {fps,n,lost};},fps));
  say('2b.5 TO4 a ship parked anywhere in its box is never lost to rock (24 places)',five.every(r=>r.n===24&&!r.lost.length),five);
  const six=await p.evaluate(()=>{let worst=0,at=null;const still=(n,tag)=>{const G=__game;for(let i=0;i<n&&G.hero.alive&&G.mode==='play';i++){const a=[G.tp.u*390,G.tp.v*844];__simSkip(1/60-1e-9);const d=Math.hypot(G.tp.u*390-a[0],G.tp.v*844-a[1]);if(d>worst){worst=d;at=[tag,Math.round(__terrain.TS())];}}};
    for(let seed=1;seed<=2;seed++){__flyTop(0,'still',seed);const G=__game;G.hullMax=G.hull=999;let a=seed*7919;const r=()=>{a=(a*48271)%2147483647;return a/2147483647;};while(G.mode==='play'&&G.hero.alive){G.hero.pxX=(r()-.5)*800;G.hero.pxY=(r()-.5)*1200;__simSkip(1/60-1e-9);still(22,'flicks');}G.hullMax=G.hull=4;}
    for(const s of [5758,5902,5975,5978])for(const u of [.05,.2,.8,.98])for(const v of [.7,.82,.86]){__flyTop(0,'still');const G=__game;G.hullMax=G.hull=99;G.scroll=G.s0+s-60;G.tp.u=u;G.tp.v=v;__simSkip(1/60-1e-9);still(60,'low corner');G.hullMax=G.hull=4;}
    return {worstPx:+worst.toFixed(2),at};});
  say('2b.6 with the finger still no frame moves the ship more than 12 px',six.worstPx<=12.05,six);
  const seven=await p.evaluate(()=>[[700,.38],[1300,.38],[3400,.38],[700,.775]].map(([s,v])=>{__flyTop(0,'still');const G=__game;G.scroll=G.s0+s;G.tp.v=v;__simSkip(1/60-1e-9);const a=__top();let m=0;for(let i=0;i<180;i++){__simSkip(1/60-1e-9);const q=__top();m=Math.max(m,Math.hypot(q.x-a.x,q.y-a.y));}return [s,v,+m.toFixed(3),G.hero.alive];}));
  say('2b.7 TF2 at the top of the box too: a still ship does not creep',seven.every(r=>r[2]<=.5&&r[3]),seven);
  const four=[];for(const s of [700,1500,2150,2950,3750,4500,5750])for(const u of [.2,.8]){ await view(390,844);await wait(120);await p.evaluate((s,u)=>{__layout();__flyTop(0,'still');const G=__game;G.scroll=G.s0+s;G.tp.u=u;__simSkip(.2);G.paused=false;},s,u);
    await view(844,390);await wait(250);four.push(await p.evaluate((s,u)=>{const G=__game,paused=!!G.paused;G.paused=true;__simSkip(1/60-1e-9);return [s,u,paused,G.hero.alive,G.nHits];},s,u)); }
  await view(390,844);
  say('2b.4 a phone turned in flight: the game pauses, and the ship goes on from a free place',four.every(r=>r[2]&&r[3]&&r[4]===0),four);
  },
async TO4(){ await view(390,844);await load();for(const dt of [1/60,1/30]){ const r=await p.evaluate(dt=>{const a=__flyTop(0,'still'),G=__game;for(let i=0;i<70/dt&&G.mode==='play';i++)__simSkip(dt-1e-9,dt);return {mode:G.mode,alive:G.hero.alive,t:+G.t.toFixed(1),hull:G.hull,hits:G.nHits,overlaps:G.overlaps,metres:Math.round(__terrain.TS()),rocksShot:__terrain.STACKS.filter(k=>k[11]&&k[5]).length,u:+G.tp.u.toFixed(3)};},dt);
    say(`TO4 a still thumb comes through from start to end (${Math.round(1/dt)} frames a second)`,r.mode==='end'&&r.alive&&r.hull===4&&r.hits===0&&r.overlaps===0&&r.metres>=7800&&r.t>62&&r.t<64.5&&r.rocksShot===3,r); }
  const v=await p.evaluate(()=>{__flyTop(2,'still');const a=__terrain.TS(),G=__game;__simSkip(1-1e-9);return {metresASecond:+(__terrain.TS()-a).toFixed(1)};});say('TO4 125 m/s',Math.abs(v.metresASecond-125)<.5,v); },
async TH(){ for(const [w,h] of [[390,844],[375,667],[430,932],[844,390]]){ await view(w,h);await load();await p.evaluate(hudlog);
    const r=await p.evaluate(()=>{const G=__game,H=innerHeight,W=Math.min(innerWidth,H*.62),E=__engine,band=[.2*H,.86*H],bad=[],seen={aim:0,pops:0,banner:0},texts=new Set();let popOnShip=0,hullBox=null,frames=0;
      const look=()=>{__layout();const L=__hud(),pts=__ship.points().map(q=>E.project(q[1],q[2],q[3])),sb=[Math.min(...pts.map(v=>v[0])),Math.min(...pts.map(v=>v[1])),Math.max(...pts.map(v=>v[0])),Math.max(...pts.map(v=>v[1]))];frames++;
        for(const o of L){ if(o.text)texts.add(o.text);const [x0,y0,x1,y1]=o.box;if(y1<=band[0]){if(o.text&&/DAMAGED/.test(o.text))seen.banner++;continue;}if(y0>=band[1])continue;
          if(o.op==='stroke'&&/70, 165, 255/.test(o.style)){seen.aim++;continue;}
          if(o.op==='text'&&/^\+[\d,]+$/.test(o.text)){seen.pops++;if(x1>sb[0]&&x0<sb[2]&&y1>sb[1]&&y0<sb[3])popOnShip++;continue;}
          if(bad.length<6)bad.push([o.op,o.text||o.style,o.box.map(Math.round)]); }
        const hf=L.filter(o=>o.op==='fill'&&o.n>2&&(o.box[0]+o.box[2])/2>W*.6&&o.box[1]>H*.6);if(hf.length>=4&&!hullBox)hullBox=[Math.min(...hf.map(o=>o.box[0])),Math.min(...hf.map(o=>o.box[1])),Math.max(...hf.map(o=>o.box[2])),Math.max(...hf.map(o=>o.box[3]))]; };
      __flyTop(.5,'casual',3);for(let i=0;i<130;i++){__simSkip(.5-1e-9);look();if(G.mode!=='play')break;}
      __flyTop(11.5,'still');for(let i=0;i<150&&G.hull===4;i++){G.hero.pxX-=3;__simSkip(1/60-1e-9);}for(let i=0;i<8;i++){__simSkip(.25-1e-9);look();}
      return {frames,bad,seen,popOnShip,hullBox,texts:[...texts].filter(t=>!/^[+\d,]+$/.test(t)),W,H,boxBottom:H-112*W/390};});
    say(`TH3 ${w}x${h} between 20% and 86% down only the aim line and small numbers clear of the ship; the banner above`,r.bad.length===0&&r.popOnShip===0&&r.seen.aim>50&&r.seen.banner>0,{frames:r.frames,others:r.bad,seen:r.seen,popOnShip:r.popOnShip});
    say(`TH1 ${w}x${h} no height bar and no ALT line`,!r.texts.some(t=>/ALT|HEIGHT|^\d+ m$/.test(t))&&r.texts.includes('SPD'),{texts:r.texts});
    const b=r.hullBox;say(`TH2 ${w}x${h} the hull picture low, to one side, clear of the box; HULL pips too`,!!b&&b[1]>=r.boxBottom&&b[0]>r.W*.7&&b[2]<=r.W&&b[3]<=r.H&&b[2]-b[0]>=38*Math.min(1,r.W/390)&&r.texts.includes('HULL'),{hull:b&&b.map(Math.round),boxBottom:Math.round(r.boxBottom),W:Math.round(r.W),H:r.H}); } },
// round 2, 1: one banner, at the very top between the score and the pause button, clear enough to see through
async BN(){ const out=[];for(const [w,h] of [[390,844],[375,667],[430,932],[844,390]]){ await view(w,h);await load();await p.evaluate(hudlog);
    out.push(await p.evaluate(()=>{const G=__game;__flyTop(12,'casual',3);__layout();G.score=188800;const H=innerHeight,c=document.querySelector('#pause').getBoundingClientRect(),o=document.querySelector('#hud').getBoundingClientRect(),stop=c.left-o.left,ok=[];
      const what={dmg:()=>{G.dmg={head:'LEFT WING DAMAGED',why:'you flew into a standing rock',st:1,t:1};G.ban='GLASS SKULL';G.banT=1;G.lab=['POWER UP','guns at 2 of 4',[1,.8,.3]];G.labT=2;},ban:()=>{G.dmg=null;},lab:()=>{G.banT=0;}},want={dmg:'LEFT WING DAMAGED',ban:'GLASS SKULL',lab:'POWER UP'};
      for(const k of ['dmg','ban','lab']){ what[k]();const L=__hud(),plate=L.filter(q=>q.op==='rect'&&/8, 8, 10, 0\.42/.test(q.style)),score=L.find(q=>q.text==='188,800'),texts=L.filter(q=>q.op==='text'&&plate[0]&&q.box[0]>=plate[0].box[0]-1&&q.box[2]<=plate[0].box[2]+1&&q.box[1]<plate[0].box[3]).map(q=>q.text),
          others=Object.values(want).filter(t=>t!==want[k]&&L.some(q=>q.text===t)),b=plate[0]&&plate[0].box;
        ok.push({k,good:plate.length===1&&texts.includes(want[k])&&others.length===0&&b[3]<=.09*H&&b[0]>=score.box[2]&&b[2]<=stop,box:b&&b.map(Math.round),limit:Math.round(.09*H),score:Math.round(score.box[2]),pause:Math.round(stop)}); }
      return ok;}));}
  await view(390,844);const all=out.flat();say('BN one banner at a time, above 9% of the height between the score and the pause button, see-through',all.length===12&&all.every(q=>q.good),all.filter(q=>!q.good).concat(all.slice(0,3))); },
// round 2, 2 (TB9): the flip is seen (near, 36 px or more, on its back), then the charge: stand in its lane and be rammed, or step aside, or shoot it
async RM(){ await view(390,844);await load(SMALL,true);
  const r=await p.evaluate(()=>{const G=__game,out=[];
    for(const c of [{n:'stands',v:.775},{n:'stands high in the box',v:.45},{n:'stands, no shield',v:.775,bare:1},{n:'steps aside',v:.775,aside:1},{n:'shoots',v:.775,guns:1}]){
      __flyTop(0,'still',1);G.scroll=G.s0+3300;G.ti=1e9;G.tp.v=c.v;__simSkip(1.5);if(c.bare)G.shield=0;__send({move:'overtake',n:1,lead:'leader'});
      const o={n:c.n,apex:null,minPx:1e9,topPitch:0,mark:false,bolts:0,hits:0,head:null,why:null,downed:0,warned:0};let looped=null,gone=false,top=1e9;
      for(let i=0;i<60*7;i++){ if(!c.guns)G.hero.fire=1e9;G.hull=Math.max(G.hull,2);__simSkip(1/60-1e-9);if(G.nHits&&!o.hits){o.hits=G.nHits;o.head=G.dmg&&G.dmg.head;o.why=G.dmg&&G.dmg.why;o.warned=+(G.t-looped).toFixed(2);}const e=G.tf[0];if(!e){if(looped!==null)break;continue;}
        const v=__topSee(),f=v.foes[0];
        if(e.phase===1){ if(looped===null){looped=G.t;o.mark=v.marks.some(m=>m.edge==='top'&&m.ram);
              if(c.aside){const to=v.ship.u>0?-18:18;G.hero.pxX+=to*v.ppm.x;} }
          const d=y=>.819*y+178.3,px=f?2*f.half*v.ppm.x*d(v.ship.y)/d(f.y)*390/v.W:0;if(f)o.minPx=Math.min(o.minPx,Math.round(px));
          if(e.lt>.6&&e.lt<.67){o.apex=Math.round(e.y-v.ship.y);}if(e.lt>1.15)o.topPitch=Math.round(Math.abs(e.pitch)); }
        o.bolts+=G.tb.length;
 }
      o.hits=G.nHits;o.downed=G.stat.downed;o.left=G.tf.length;out.push(o); }
    return out;});
  const by=n=>r.find(o=>o.n===n),seen=r.every(o=>o.mark&&o.topPitch>=150&&o.minPx>=36&&o.apex>150&&o.apex<290&&o.bolts===0);
  say('RM the flip is near: 36 px or more through the loop, on its back at the top of it, a mark for the charge, no bolt',seen,r.map(o=>({n:o.n,apex:o.apex,minPx:o.minPx,topPitch:o.topPitch,mark:o.mark,bolts:o.bolts})));
  say('RM the charge: standing in its lane is one hit, RAMMED, and the craft is destroyed; stepping aside or shooting it is none',
    ['stands','stands high in the box','stands, no shield'].every(n=>by(n).hits===1&&by(n).head==='RAMMED'&&by(n).downed===1&&by(n).warned>=1.2)&&by('steps aside').hits===0&&by('shoots').hits===0&&by('shoots').downed===1,r); },
// round 2, 3: in every formation the level flies, no two craft look joined at the moment both first show (boxes on a 390 picture, depth foreshortened as the camera sees it there)
async LN(){ await view(390,844);await load(SMALL,true);
  const r=await p.evaluate(()=>{const G=__game,H=844,F=H/2/Math.tan(24*Math.PI/180),c=Math.cos(35*Math.PI/180),s=Math.sin(35*Math.PI/180),out=[];
    const L=[['V of 5 drones',{move:'ambush',form:'V',n:5,gap:10,role:'drone'}],['V of 4 drones',{move:'ambush',form:'V',n:4,q:-7,gap:10,role:'drone'}],['line of 3',{move:'ambush',form:'line',n:3,gap:22}],['line of 3 passing',{move:'pass',form:'line',n:3,q:8,gap:22,lead:'leader'}],
      ['V of 3 passing',{move:'pass',form:'V',n:3,q:-14,gap:10,lead:'leader'}],['echelon',{move:'pass',form:'echelon',n:3,q:14,gap:11,lead:'leader'}],['snake',{move:'snake',form:'astern',n:5}],['pincer',{move:'pass',form:'astern',n:2,q:40,to:6,lead:'leader'}]];
    for(const [name,o] of L){ __flyTop(0,'still',1);G.scroll=G.s0+3300;G.ti=1e9;G.hullMax=G.hull=999;__simSkip(1.5);__send(o);const seen={};
      for(let i=0;i<60*6;i++){ G.hero.fire=1e9;G.hull=999;__simSkip(1/60-1e-9);const v=__topSee(),f=v.foes.map(f=>{const d=(f.y+121)*c+138*s,ppm=F/d,a=Math.atan2(138,f.y+121),w=f.half*ppm;return {id:f.id,X:195+f.u*ppm,Y:H/2-F*((f.y+121)*s-138*c)/d,w,h:w*(12.4*Math.sin(a)+3*Math.cos(a))/11.8};}).filter(q=>q.Y>0&&q.Y<H);
        for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i],q=f[j],k=a.id+'/'+q.id;if(!(k in seen))seen[k]=Math.max(Math.abs(a.X-q.X)-a.w-q.w,Math.abs(a.Y-q.Y)-a.h-q.h);} }
      const g=Object.values(seen);out.push({name,pairs:g.length,leastPx:g.length?+Math.min(...g).toFixed(1):null}); }
    return out;});
  say('LN no two craft of a formation look joined when they first come into the picture',r.every(q=>q.pairs>0&&q.leastPx>=1),r); },
// round 2, 4: 200 changes of the picture's size at random moments, the flight running: in plain flight, with a finger down, straight after a restart, two in a row, with a hit flash and a banner up,
// with the page's resize event swallowed (late or lost), and with something else laying the picture out before the game hears of it (the pacer can).  Each must pause the game
async SZ(){ await view(390,844);
  // registered before the page's own scripts, so that it runs ahead of the game's listener
  const early=await p.evaluateOnNewDocument(()=>{window.__how='';addEventListener('resize',e=>{if(window.__how==='muted'){window.__swallowed=(window.__swallowed||0)+1;e.stopImmediatePropagation();}else if(window.__how==='raced'&&window.__layout)__layout();},true);});
  await load();await p.removeScriptToEvaluateOnNewDocument(early.identifier);
  const sizes=[[390,844],[844,390],[375,667],[390,760],[430,932],[360,640],[390,845],[667,375]],pic=([w,h])=>[Math.round(Math.min(w,h*.62)),h],far=(a,b)=>{const x=pic(a),y=pic(b);return Math.abs(x[0]-y[0])>1||Math.abs(x[1]-y[1])>1;};
  let seed=12345;const rnd=n=>(seed=(seed*48271)%2147483647)%n,pick=not=>{let s;do{s=sizes[rnd(sizes.length)];}while(!not.every(a=>far(a,s)));return s;};
  const kinds=['plain','touch','restart','twice','flash','muted','raced'],seen={},missed=[];let now=[390,844],n=0;
  for(let i=0;n<200;i++){ const how=kinds[i%kinds.length],to=pick([now]);
    await p.evaluate((how,i)=>{const G=__game;__how=how==='muted'||how==='raced'?how:'';if(how==='restart'||i%4===0||!G.hero.alive||G.mode!=='play'){__flyTop(0,'still',1+i%5);G.scroll=G.s0+[700,1500,2150,2950,3750,4500,5750][i%7];}
      G.hullMax=G.hull=999;G.paused=false;document.querySelector('#paused').classList.add('hide');
      if(how==='flash'){document.querySelector('#hurt').style.opacity=.8;G.shFl=.5;G.ban='GLASS SKULL';G.banT=1.5;G.lab=['POWER UP','guns at 2 of 4',[1,.8,.3]];G.labT=2;}},how,i);
    if(how!=='restart')await new Promise(z=>setTimeout(z,rnd(150)));
    const before=await p.evaluate(()=>!__game.paused&&__game.mode==='play'&&__game.hero.alive);if(!before)continue;
    if(how==='touch')await p.touchscreen.touchStart(now[0]/2,now[1]*.6);
    let end=to;if(how==='twice'){const first=view(...to);end=pick([now,to]);await first;await view(...end);}else await view(...to);
    await frames(3);const r=await p.evaluate(()=>[!!__game.paused,__game.hero.alive]);
    if(how==='touch')await p.touchscreen.touchEnd();
    n++;seen[how]=(seen[how]||0)+1;if(r[1]&&!r[0])missed.push([i,how,now,end]);now=end; }
  await p.evaluate(()=>{__how='';});await view(390,844);
  say('SZ 200 changes of size at random moments, every one pauses the game',n===200&&missed.length===0,{changes:n,kinds:seen,missed:missed.length,swallowed:await p.evaluate(()=>window.__swallowed||0),byKind:missed.reduce((o,m)=>(o[m[1]]=(o[m[1]]||0)+1,o),{}),first:missed.slice(0,4)});
  // a change that leaves the picture as it was (1 px) does not
  await frames(3);await p.evaluate(()=>{__flyTop(0,'still');__game.paused=false;});await view(390,845);await frames(3);const one=await p.evaluate(()=>!!__game.paused);await view(390,844);
  say('SZ one pixel more does not pause',!one,{paused:one}); },
// fix round 2, 1 (TB9): on its way up from behind, before it has flipped, a craft never costs the player anything: 12 casual flights of the whole level and a still ship at 45, 60 and 77% down, the ship kept whole
// a new size while flying: the paused picture is drawn, and drawn once more two frames later (WebKit can leave the first off the screen; Chrome cannot show that, so the draws are counted); the ship is already whole in the new box
async TD(){ await flight(1500);await p.evaluate(()=>{window.__at=[];let was=__game.draws,n=0;const f=()=>{n++;if(__game.draws!==was)__at.push([n,__game.draws-was]);was=__game.draws;if(window.__at)requestAnimationFrame(f);};requestAnimationFrame(f);});
  await view(844,390);await frames(20);const r=await p.evaluate(()=>{const q=__top();return {at:__at.slice(-2),paused:__game.paused,x:q.x,box:q.box,y:q.y};});
  say('TD a new size: paused, drawn, and drawn once more two frames later; the ship is in the new box',r.paused&&r.at.length===2&&r.at[1][0]-r.at[0][0]===2&&r.at.every(a=>a[1]===1)&&r.x>=r.box.x0-1&&r.x<=r.box.x1+1&&r.y>=r.box.y0-1&&r.y<=r.box.y1+1,r);await view(390,844);
  // the ship at the foot of its box (also between walls, where rock stands at the new box's foot), the picture turned on its side: in the box from the first paused frame (a side limit may settle a few px when the game goes on).  The rows are the spec's own: the box the page reports stretches to a ship that is outside it
  const bad=[];let n=0;for(const size of [[852,393],[667,375]])for(const s of [1500,2050,2140,3300,3420,5950])for(const dx of [-400,0,400]){ await flight(s);await p.evaluate(dx=>{const h=__game.hero;for(let i=0;i<40&&h.alive;i++){h.pxX=dx/20;h.pxY=40;__simSkip(1/60-1e-9);}},dx);
    if(!await p.evaluate(()=>__game.hero.alive&&__game.mode==='play'))continue;await view(...size);await frames(6);
    // every frame as the page draws it, from before the tap: the last paused one and the first one in which the game runs
    await p.evaluate(()=>{const out=window.__turn=[];let on=0;const f=()=>{const q=__top();const H=innerHeight,W=Math.round(Math.min(innerWidth,H*.62));out.push({paused:!!__game.paused,x:q.x,y:q.y,box:q.box,rows:[.38*H,H-112*W/390]});if(!__game.paused)on++;if(on<4)requestAnimationFrame(f);};f();});
    await p.tap('#resume');await p.waitForFunction('__turn.filter(q=>!q.paused).length>=4');
    const all=await p.evaluate(()=>__turn),paused=all.slice(0,all.findIndex(q=>!q.paused)),i=all.findIndex(q=>!q.paused),a=all[0],was=all[i-1]||a,b=all.slice(i);n++;
    const inside=(x,y,B)=>x>=B.x0-.5&&x<=B.x1+.5&&y>=B.y0-.5&&y<=B.y1+.5;
    const moved=Math.hypot(b[0].x-was.x,b[0].y-was.y),within=q=>inside(q.x,q.y,q.box)&&q.y>=q.rows[0]-.5&&q.y<=q.rows[1]+.5;if(!a.paused||!paused.length||!paused.every(within)||moved>12||!within(b[0]))bad.push({size,s,dx,paused:a.paused,at:[a.x,a.y],box:a.box,rows:a.rows,moved,then:[b[0].x,b[0].y,b[0].box]});await view(390,844); }
  say('TD turned on its side from the foot of the box: the ship is in the new box, rows and sides, in every paused frame; in the frame of RESUME it moves no more than 12 px and is in its box',n>=24&&!bad.length,{turns:n,bad:bad.slice(0,4)});  await view(390,844);
  // one jump from the middle to a corner of the box: the side limit of that first frame is the one of the place the ship is in (the box the page reports is read, which its roll cannot hide)
  const jumps=[];for(const [w,h] of [[393,852],[375,667]])for(const [sx,sy] of [[-1,1],[1,1],[-1,-1],[1,-1]]){ await view(w,h);await load();await p.tap('#start');await p.waitForFunction('__game.mode==="play"');
    jumps.push(await p.evaluate((w,h,sx,sy)=>{const G=__game,ship=G.hero,step=(x,y)=>{ship.pxX=x;ship.pxY=y;__simSkip(1/60-1e-9);return __top();};for(let i=0;i<30;i++)step(0,0);
      const first=step(sx*2000,sy*2000);let rest;for(let i=0;i<40;i++)rest=step(0,0);const k=sx<0?'x0':'x1';return {size:w+'x'+h,sx,sy,first:[+first.x.toFixed(2),+first.box[k].toFixed(2)],rest:[+rest.x.toFixed(2),+rest.box[k].toFixed(2)],off:+Math.abs(first.box[k]-rest.box[k]).toFixed(2)};},w,h,sx,sy)); }
  // (at the top corners the limit still settles by 0.4 px over the next frames, before the mend as after it: not the fault this line is for)
  say('TD one jump to a corner of the box: the side limit of its first frame is the one it rests at (0.3 px at the foot, 0.6 at the top)',jumps.length===8&&jumps.every(q=>q.off<=(q.sy>0?.3:.6)),jumps);await view(390,844); },
async FB(){ await view(390,844);await load(SMALL,true);await p.addScriptTag({content:fs.readFileSync(new URL('./top_thumbs.js',import.meta.url),'utf8')});
  const r=await p.evaluate(()=>{const G=__game,out=[];
    const runs=[];for(let s=1;s<=12;s++)runs.push(['casual',s]);for(const v of [.45,.6,.77])runs.push(['still',1,v]);
    for(const [who,seed,v] of runs){ __flyTop(0,'still',seed);const step=__thumb(who,seed);if(v)G.tp.v=v;G.hullMax=G.hull=999;const o={who,seed,v:v||null,strikes:0,behind:0,near:[],over:0};const seen=new Set();
      for(let i=0;i<60*70&&G.mode==='play';i++){ G.hull=999;G.shield=G.shieldMax;step(1/60);
        // a still ship is quite still: the standing rock, which is not under test here and takes a still ship when craft are eating its bolts, is taken out of its way
        if(v)__terrain.ROCKS.stand.clear();
        // who is close, and has not flipped, as this step begins
        const h=G.hero,up=G.tf.filter(e=>!e.away&&e.move==='overtake'&&e.phase<2&&Math.abs(e.x-h.x)<24&&Math.abs(e.y-h.y)<24),was=G.nHits,flying=G.tf.length;
        __simSkip(1/60-1e-9);for(const e of up){seen.add(e);if(Math.abs(e.h)>=12)o.over++;}
        if(G.nHits>was&&up.length&&G.dmg&&/flew into|charging/.test(G.dmg.why)){o.strikes++;o.near.push([+G.t.toFixed(1),G.dmg.why]);} }
      o.behind=seen.size;o.alive=G.hero.alive;o.why=G.why;o.t=Math.round(G.t);out.push(o); }
    return out;});
  say('FB no craft that has not flipped strikes the ship',r.every(o=>o.strikes===0&&o.alive&&o.t>=60)&&r.some(o=>o.behind>0),{flights:r.length,strikes:r.reduce((a,o)=>a+o.strikes,0),behind:r.reduce((a,o)=>a+o.behind,0),framesOver:r.reduce((a,o)=>a+o.over,0),bad:r.filter(o=>o.strikes||!o.alive||o.t<60).slice(0,4)}); },
// fix round 2, 3 (TB6, TB9): the heavy's volley after its flip is fired wherever the ship sits that TB6 allows, from its nose, and its loop stays in the picture
async HV(){ await view(390,844);await load(SMALL,true);
  const r=await p.evaluate(()=>{const G=__game,F=422/Math.tan(24*Math.PI/180),c=Math.cos(35*Math.PI/180),s=Math.sin(35*Math.PI/180),out=[];
    for(const v of [.38,.4,.5,.65,.77,.86]){ __flyTop(0,'still',1);G.scroll=G.s0+3300;G.ti=1e9;G.tp.v=v;G.hullMax=G.hull=999;__simSkip(1.5);__send({move:'heavy'});const o={v,row:0,room:null,fired:0,soonest:null,offNose:null,topPx:1e9};const seen=new Set();let was=0;
      for(let i=0;i<60*22;i++){ G.hero.fire=1e9;G.hull=999;G.shield=G.shieldMax;__simSkip(1/60-1e-9);const e=G.tf.find(e=>e.role==='heavy');if(!e){if(was)break;continue;}
        if(e.away||e.pass!==2||e.phase<1)continue;was=1;const h=G.hero,a=Math.atan2(e.vx,e.vs),nx=e.x+Math.sin(a)*6.2*2.6,ny=e.y+Math.cos(a)*6.2*2.6;
        if(e.phase===1){ const vv=(e.y+121)*s-(138-e.h)*c,d=(e.y+121)*c+(138-e.h)*s;o.topPx=Math.min(o.topPx,Math.round(422-F*vv/d-6.2*2.6*F/d)); }
        if(e.phase===2&&o.room===null){o.room=Math.round(ny-h.y);o.row=Math.round(h.y);}
        for(const b of G.tb){ if(b.role!=='heavy'||seen.has(b))continue;seen.add(b);const ox=b.x-b.vu*b.t,oy=b.y-b.vy*b.t,T=(oy-h.y)/-b.vy;o.fired++;o.soonest=+Math.min(o.soonest??99,T).toFixed(2);o.offNose=+Math.max(o.offNose??0,Math.hypot(ox-nx,oy-ny)).toFixed(1); } }
      out.push(o); }
    return out;});
  say('HV the heavy fires back wherever TB6 allows (150 m/s for 1.55 s: 233 m from its nose to the ship), from its nose, no bolt at the ship in under 1.5 s, the loop in the picture',
    r.every(o=>o.room!==null&&(o.room>=234?o.fired>0:true)&&(!o.fired||o.soonest>=1.5&&o.offNose<=3)&&o.topPx>=10),r); },
// fix round 2, 4: a ship high in its box is fired at as much as one at home.  Guns off, the ship kept whole and still (but for stepping round a standing rock), the whole level: bolts fired
async FV(){ await view(390,844);await load(SMALL,true);
  const r=await p.evaluate(()=>{const G=__game,out=[];
    for(const v of [.86,.77,.65,.5,.4]){ let n=0;for(const seed of [1,2]){ __flyTop(0,'still',seed);G.tp.v=v;G.hullMax=G.hull=999;
        // the standing rocks are taken away, as far as the ship is concerned
        __terrain.ROCKS.stand.clear();const seen=new Set();
        for(let i=0;i<60*70&&G.mode==='play'&&G.hero.alive;i++){ G.hero.fire=1e9;G.hull=999;G.shield=G.shieldMax;
          __simSkip(1/60-1e-9);for(const b of G.tb)seen.add(b); }
        n+=seen.size;if(!G.hero.alive||G.t<60)return {lost:v,why:G.why,t:G.t}; }
      out.push({v,bolts:n/2}); }
    return out;});
  const n=Array.isArray(r)?r.map(o=>o.bolts):[];say('FV the bolts fired in a flight at 86, 77, 65, 50 and 40% down differ by no more than a fifth',n.length===5&&Math.min(...n)>=.8*Math.max(...n),r); },
// fix round 2, 5: no craft's middle is ever inside a standing rock or a wall.  Three flights of the whole level, guns held so that nothing dies, the ship kept whole
async CR5(){ await view(390,844);await load(SMALL,true);await p.addScriptTag({content:fs.readFileSync(new URL('./top_thumbs.js',import.meta.url),'utf8')});
  const seeds=(process.env.CRSEEDS||'1,2,3').split(',').map(Number);
  const r=await p.evaluate(seeds=>{const G=__game,T=__terrain,out={frames:0,inside:0,where:[]};
    for(const seed of seeds){ __flyTop(0,'still',seed);const step=__thumb('casual',seed);G.hullMax=G.hull=999;const done=new Set();
      // the standing rocks are taken away as far as the ship is concerned; they stay in the height map the craft are held against
      T.ROCKS.stand.clear();
      for(let i=0;i<60*70&&G.mode==='play'&&G.hero.alive;i++){ step(1/60);G.hero.fire=1e9;G.hull=999;G.shield=G.shieldMax;__simSkip(1/60-1e-9);
        for(const e of G.tf){ if(e.away||!e.seen)continue;out.frames++;const d=T.floorH(e.x,e.s)-(T.baseAt(e.s)+25+e.h);if(d>0){out.inside++;const k=e.fl;if(!done.has(k)){done.add(k);out.where.push({seed,t:+G.t.toFixed(1),move:e.move,role:e.role,s:Math.round(e.s),y:Math.round(e.y),brk:!!e.brk,deep:+d.toFixed(1),i:e.fl.all.indexOf(e)});}} } }
      if(!G.hero.alive||G.t<60){out.lost={seed,t:G.t,why:G.why};break;} }
    return out;},seeds);
  say('CR5 no craft flies through standing rock or a wall',r.inside===0&&!r.lost&&r.frames>1000*seeds.length,{frames:r.frames,inside:r.inside,lost:r.lost,where:r.where.slice(0,14)}); },
async TH4(){ const read=async hash=>{await view(390,844);await load(hash);const title=await p.evaluate(()=>document.querySelector('#title').innerText.replace(/\s+/g,' '));await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>.3');await p.tap('#pause');await frames(3);
      return {title,paused:await p.evaluate(()=>document.querySelector('#paused').innerText.replace(/\s+/g,' ')),rows:await p.evaluate(()=>[...document.querySelectorAll('#paused .seg')].filter(e=>e.getBoundingClientRect().height>0).length),notes:await p.evaluate(()=>[...document.querySelectorAll('#paused .segnote')].filter(e=>e.getBoundingClientRect().height>0).length)};};
  const a=await read(),c=await read(SMALL+'&chase');
  say('TH4 no VIEW or GUNS row in the pause panel',a.rows===0&&a.notes===0&&!/VIEW|GUNS/.test(a.paused.replace(/seen from[^.]*/i,'')),{rows:a.rows,paused:a.paused});
  say('TH4 the title and the help lines say how this version is flown',/from above/i.test(a.title)&&/Drag/.test(a.title)&&/drag|thumb|arrows/i.test(a.paused)&&a.title!==c.title,{title:a.title,paused:a.paused});
  say('TM3 the chase game keeps its own rows and words',c.rows===2&&/GUNS/.test(c.paused)&&/VIEW/.test(c.paused),{rows:c.rows,paused:c.paused.slice(0,160)}); },
async TM3(){ await view(390,844);const hash=()=>p.evaluate(()=>{const L=__engine.rocks.list;let h=0;const v=L.map(o=>[o.s,o.x,o.z,o.size].map(n=>n.toFixed(2)).join()).sort();for(const s of v)for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return {blocks:L.length,h,tall:__terrain.STACKS.filter(k=>k[11]).length};});
  await load(SMALL+'&chase');await p.evaluate(()=>__fly(1));const chase=await hash();
  await load();const top=await hash();await p.evaluate(()=>__flyTop(1,'still'));await p.evaluate(()=>__fly(1));const back=await hash();
  say('TM3 the chase game keeps its canyon and gates; the three new rocks are this version\'s alone',chase.h===back.h&&chase.blocks===back.blocks&&chase.tall===0&&back.tall===0&&top.tall===3&&top.h!==chase.h,{chase,top,chaseAfterTop:back}); },
// ---------------- the battles (TB).  The whole level is flown once with the casual thumb (its hull kept up, so that it gets to the end), and every craft and bolt is followed frame by frame.
async TBwatch(){ await view(390,844);await load(SMALL,true);await p.addScriptTag({content:fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8')});
  const r=await p.evaluate(()=>{__flyTop(0,'still',2);const step=__thumb('casual',2),G=__game,h=G.hero,D=Math.PI/180,H=844,W=390,dt=1/60;
    const seen=new Map(),marks=[],bolts=new Set(),out={craft:0,noseErr:0,turn02:0,backward:[],middle:[],unmarked:[],longest:0,faded:[],fired:0,least:9,aimOff:0,most:0,lane:99,at:null,young:[],near:[]};
    const nose=e=>[Math.sin(e.yaw*D)*Math.cos(e.pitch*D),Math.cos(e.yaw*D)*Math.cos(e.pitch*D),Math.sin(e.pitch*D)],ang=(a,c)=>Math.acos(Math.max(-1,Math.min(1,(a[0]*c[0]+a[1]*c[1]+a[2]*c[2])/Math.hypot(...a)/Math.hypot(...c))))/D;
    for(let i=0;i<70*60&&G.mode==='play';i++){ step(dt);G.hull=G.hullMax;__simSkip(dt-1e-9);const s=__terrain.TS(),t=G.t;
      for(const m of G.tm)if(!m.noted){m.noted=1;marks.push({edge:m.edge,t:m.t});}
      for(const e of G.tf){ if(e.away){const q=seen.get(e);if(q)q.gone=true;continue;}let q=seen.get(e);if(!q||q.gone){q={was:null,hist:[],run:0,first:true};seen.set(e,q);out.craft++;}
        const y=e.s-s,[X,Y]=__cam(e.x,y,e.h),on=X>0&&X<W&&Y>0&&Y<H&&e.h<118,n=nose(e);
        if(on&&q.was){ const v=[(e.x-q.was[0])/dt,(e.s-q.was[1])/dt,(e.h-q.was[2])/dt];
          /* TB1 is over the ground: the heavy's short loop is nearly flat and its nose goes round at an even rate so that the flip is seen, so there only the ground headings are compared */
          const flat=e.role==='heavy'&&e.phase===1,g=a=>flat?[a[0],a[1],0]:a;if(Math.hypot(...v)>3&&(!flat||Math.hypot(n[0],n[1])>.2))out.noseErr=Math.max(out.noseErr,ang(g(v),g(n)));
          q.hist.push(n);if(q.hist.length>12)out.turn02=Math.max(out.turn02,ang(q.hist.shift(),n));
          if(v[1]>3&&!(e.move==='overtake'&&e.phase<2)&&!e.brk&&out.backward.length<4)out.backward.push([e.role,e.move,e.phase,Math.round(v[1]),+t.toFixed(1)]); }
        if(on&&q.first){ q.first=false;const edge=Y<60?'top':Y>H-60?'bottom':X<40||X>W-40?'side':'middle';
          if(edge==='middle'&&out.middle.length<4)out.middle.push([e.role,e.move,Math.round(X),Math.round(Y),+t.toFixed(1)]);
          if(edge==='bottom'&&!marks.some(m=>m.edge==='bottom'&&t-m.t>=.95&&t-m.t<2.6)&&out.unmarked.length<4)out.unmarked.push([e.role,e.move,edge,Math.round(X),Math.round(Y),+t.toFixed(1)]); }
        q.run=on?q.run+dt:0;out.longest=Math.max(out.longest,q.run);q.was=[e.x,e.s,e.h];q.last=[X,Y,e.h,on]; }
      for(const [e,q] of seen)if(!q.done&&!G.tf.includes(e)){ q.done=1;const [X,Y,hh]=q.last||[0,0,0];if(e.hp>0&&q.last&&q.last[3]&&X>30&&X<W-30&&Y>40&&Y<H-40&&hh<110&&out.faded.length<4)out.faded.push([e.role,e.move,Math.round(X),Math.round(Y),+t.toFixed(1)]); }
      out.most=Math.max(out.most,G.tb.length);
      let P=null;for(const b of G.tb){ if(bolts.has(b))continue;bolts.add(b);P=P||__topSee();out.fired++;const T=(b.y-h.y)/-b.vy;out.least=Math.min(out.least,T);
        out.aimOff=Math.max(out.aimOff,Math.abs(b.u+b.vu*T-P.ship.u));
        const d=b.y-h.y;if(d<90&&out.near.length<4)out.near.push(Math.round(d));
        const by=G.tf.filter(e=>!e.away).map(e=>[Math.hypot(e.x-b.x,e.s-s-b.y),e]).sort((a,c)=>a[0]-c[0])[0];if(by&&by[0]<26&&by[1].seen<.6&&out.young.length<4)out.young.push([by[1].role,+by[1].seen.toFixed(2)]);
        // the widest way past them all, inside the ship's box, at the ship's row (the picture's side limits, or the canyon floor if that is narrower; the ship's own half span added)
        const k=P.ppm.x,lo=Math.max(P.mid-P.room,P.ship.u+(54-P.px)/k)-6.6,hi=Math.min(P.mid+P.room,P.ship.u+(W-54-P.px)/k)+6.6,at=G.tb.filter(c=>c.y>h.y-6).map(c=>c.u+c.vu*(c.y-h.y)/-c.vy).sort((a,c)=>a-c);
        let best=0,from=lo;for(const a of at){best=Math.max(best,Math.min(a-1.5,hi)-from);from=Math.max(from,a+1.5);}const wide=Math.max(best,hi-from);if(wide<out.lane){out.lane=wide;out.at={span:+(hi-lo).toFixed(1),bolts:at.length,t:+t.toFixed(1)};} } }
    return {...out,seconds:+G.t.toFixed(1),mode:G.mode,downed:G.stat.downed}; });
  say('TB1 nose first: every craft points the way it moves over the ground, and none flies backwards in the picture',r.craft>60&&r.noseErr<6&&r.backward.length===0,{craft:r.craft,worstDeg:f1(r.noseErr),backward:r.backward});
  say('TB3 no craft swings its nose a right angle in under 0.2 s',r.turn02<90,{mostDegreesIn02s:f1(r.turn02)});
  say('TB2 seen coming: from behind only after a mark of a second; nothing appears in the middle of the picture',r.middle.length===0&&r.unmarked.length===0,{middle:r.middle,unmarked:r.unmarked});
  say('TB4 none stays more than 8 s, and none goes by fading',r.longest<=8&&r.faded.length===0,{longest:f1(r.longest),goneInPicture:r.faded});
  say('TB6 bolts take 1.5 s or more to the ship\'s row, aimed where it was',r.fired>20&&r.least>=1.5&&r.aimOff<=2.5,{fired:r.fired,leastSeconds:+r.least.toFixed(2),widestMiss:f1(r.aimOff)});
  say('TB7 every volley leaves a lane 26 m wide, and no more than 10 bolts at once',r.lane>=26&&r.most<=10,{narrowestLane:f1(r.lane),most:r.most,there:r.at});
  say('TB8 no craft fires in its first 0.6 s or from nearer than 90 m',r.young.length===0&&r.near.length===0,{young:r.young,near:r.near}); },
async TBhud(){ await view(390,844);await load(SMALL,true);await p.evaluate(hudlog);
  const r=await p.evaluate(()=>{__flyTop(0,'still',2);const G=__game,H=844,bad=[];let frames=0,boltOps=0,under=0,caps=0;
    const bolt=o=>/rgba\(0, 40, 8|#3cff5a|rgb\(60, 255, 90|#e1ffe1|rgb\(225, 255, 225|#96ffa0|rgb\(150, 255, 160/.test(o.style);
    for(let i=0;i<120;i++){ for(let j=0;j<30;j++){G.hull=G.hullMax;__simSkip(1/60-1e-9);}if(G.mode!=='play')break;frames++;const L=__hud();
      const first=L.findIndex(bolt);if(first>=0){boltOps+=L.filter(bolt).length;under+=L.slice(first).filter(o=>!bolt(o)).length;}
      for(const o of L){ const [x0,y0,x1,y1]=o.box;if(y1<=H*.2||y0>=H*.86||bolt(o))continue;if(/70, 165, 255/.test(o.style))continue;if(o.text&&/^\+[\d,]+$/.test(o.text))continue;
        if(G.pk.length&&x1-x0<=30&&y1-y0<=30){caps++;continue;}if(bad.length<5)bad.push([o.op,o.text||o.style,o.box.map(Math.round),+G.t.toFixed(1)]); } }
    return {frames,boltOps,under,caps,bad}; });
  say('TB6 bolts are drawn over everything else; between 20% and 86% down only they, pick-ups, the aim line and small numbers',r.boltOps>50&&r.under===0&&r.bad.length===0,r); },
async TB10(){ await view(390,844);await load(SMALL,true);
  const r=await p.evaluate(()=>{__flyTop(0,'still');const G=__game,h=G.hero,log=[];let n=0;G.ti=1e9;G.scroll=G.s0+2800;      // past the last standing rock: these guns do not fire, so none may be in the way
    for(let i=0;i<60*30&&h.alive&&log.length<6;i++){ h.fire=1e9;if(G.tf.length===0&&G.tw.length===0)__send({move:'pass',form:'V',n:3,q:h.x-__terrain.canyonAt(__terrain.TS()+h.y).c,lead:'leader',fire:[460,340]});__simSkip(1/60-1e-9);
      if(G.nHits>n){n=G.nHits;log.push({shield:G.shield,hull:G.hull,head:G.dmg&&G.dmg.head,why:G.dmg&&G.dmg.why,glow:G.shFl>0});} }return log; });
  const sh=r.slice(0,3),hu=r.slice(3);
  say('TB10 shield cells first, then hull and parts; the HUD says what was hit and the shield shows the hit',sh.length===3&&sh.every((q,i)=>q.shield===2-i&&q.hull===4&&/^SHIELD/.test(q.head)&&q.glow)&&hu.length>0&&hu.every(q=>q.shield===0&&q.hull<4&&/DAMAGED|LOST/.test(q.head||'')),r); },
async TB11(){ await view(390,844);await load(SMALL,true);await p.evaluate(hudlog);
  const r=await p.evaluate(()=>{__flyTop(0,'still');const G=__game,h=G.hero;G.ti=1e9;G.scroll=G.s0+1300;
    const flight=cap=>{__send({move:'ambush',form:'astern',n:3,q:h.x-__terrain.canyonAt(__terrain.TS()+h.y).c,role:'drone',cap});for(let i=0;i<60*8&&G.tf.length;i++)__simSkip(1/60-1e-9);};
    const s0=G.score;flight('P');const one={downed:G.stat.downed,whole:G.stat.whole,chain:G.chain,gained:G.score-s0,caps:G.pk.map(q=>q.k)};
    // left alone (the ship held off to one side): how long it takes to come down the box
    let top=null,low=null;const c=G.pk[0];G.tp.u=.12;for(let i=0;i<60*20&&G.pk.includes(c);i++){h.fire=1e9;__simSkip(1/60-1e-9);const q=__cam(c.x,c.y,0),Y=q[1];if(top===null&&Y>=.38*844)top=G.t;if(low===null&&Y>=844-112)low=G.t;}
    G.tp.u=.5;h.fire=0;__simSkip(.5);const s1=G.score;flight('S');const two={chain:G.chain,gained:G.score-s1};const drawn=__hud().filter(o=>o.op==='text').map(o=>o.text);
    // taken by flying over it, and named; REPAIR gives back the hull point and the part
    const take=k=>{G.pk.length=0;h.fire=1e9;G.pk.push({k,u:__topSee().ship.u,y:h.y+4,x:h.x,z:h.z,t:0});__simSkip(1/60-1e-9);const L=__hud().filter(o=>o.op==='text').map(o=>o.text);return {lab:G.lab&&G.lab[0],shown:!!G.lab&&L.includes(G.lab[0]),hull:G.hull,shield:G.shield,pow:G.pow,rapid:G.rapid,left:G.parts.L};};
    G.pow=1;const P=take('P'),R_=take('R');G.shield=0;const S=take('S');G.hull=2;G.parts.L=1;const H=take('H');
    // one that gets away ends the chain
    __send({move:'ambush',form:'V',n:3,q:30,role:'drone'});for(let i=0;i<60*12&&(G.tf.length||G.tw.length||i<10);i++){h.fire=1e9;__simSkip(1/60-1e-9);}
    return {one,cross:top!==null&&low!==null?+(low-top).toFixed(1):null,two,drawn:drawn.filter(t=>/CHAIN/.test(t)),P,R_,S,H,after:G.chain}; });
  say('TB11 a whole flight downed pays a chain bonus and leaves its capsule; one that escapes ends the chain',r.one.whole===1&&r.one.chain===1&&r.one.gained>=3*100+750&&r.one.caps.join()==='P'&&r.two.chain===2&&r.two.gained>r.one.gained&&r.drawn.length===1&&r.after===0,{one:r.one,two:r.two,drawn:r.drawn,afterOneEscapes:r.after});
  say('TB11 the four capsules: taken by flying over, named by the HUD; one takes 2.5 s or more to cross the box',r.cross>=2.5&&r.P.lab==='POWER UP'&&r.P.pow===2&&r.R_.lab==='RAPID FIRE'&&r.R_.rapid&&r.S.lab==='SHIELD CELLS'&&r.S.shield===2&&r.H.lab==='REPAIR'&&r.H.hull===3&&r.H.left===0&&[r.P,r.R_,r.S,r.H].every(q=>q.shown),{seconds:r.cross,P:r.P,R:r.R_,S:r.S,H:r.H}); },
async speed(){ const q=await b.newPage();q.on('pageerror',e=>errs.push(e.message));await q.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true,isMobile:true});
  await q.evaluateOnNewDocument(()=>{window.__timed=[];let P;Object.defineProperty(window,'__pace',{configurable:true,get:()=>P,set:v=>{P=v;const o=v.time;v.time=function(f){__timed.push([!!__game.top,!!__game.fly,__game.view||null,__game.mode]);return o.call(this,f);};}});});
  const r={};for(const [k,h] of [['plain','#mp=.06'],['chase','#mp=.06&chase']]){await q.goto('about:blank');await q.goto(URL0+h);await q.waitForFunction('window.__ready===true&&window.__timed.length>0',{timeout:300000,polling:300});r[k]=await q.evaluate(()=>({n:__timed.length,first:__timed[0],all:[...new Set(__timed.map(v=>JSON.stringify(v)))]}));}
  await q.close();say('TK/TV the title times the scene of the version that will be flown',r.plain.first[0]===true&&r.plain.first[1]===true&&r.chase.first[0]===false&&r.chase.first[1]===true,r); }
};
try{ for(const [name,run] of Object.entries(sections)){ if(ONLY&&!ONLY.includes(name))continue;try{await run();}catch(e){say(name+' did not run',false,String(e&&e.message||e));} }
  await jumps();say('no jump along the level left a lost ship',lostJumps.length===0,lostJumps.slice(0,8));
  say('no page errors',errs.length===0,errs.slice(0,5)); }
finally{ await b.close(); }
process.exit(ok?0:1);
