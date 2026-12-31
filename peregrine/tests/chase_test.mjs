// The chase view, flown the way a phone flies it: real touches first, then staged contacts with rock, read back as numbers from window.__game.
// usage: node peregrine/tests/chase_test.mjs      (PAGE=<index.html> to test another copy; exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true,isMobile:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE+(process.env.CANYON==='today'?'#chase&canyon=today':'#chase'));await p.waitForFunction('window.__ready===true',{timeout:120000});
let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;};
const cdp=await p.createCDPSession(),touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:q[2]??i}))});
const get=()=>p.evaluate(()=>{const G=__game,h=G.hero;return {mode:G.mode,fly:G.fly,t:+G.t.toFixed(2),x:+h.x.toFixed(2),a:+h.a.toFixed(2),ta:+h.ta.toFixed(2),roll:Math.round(h.roll),va:+h.va.toFixed(2),fired:G.fired,edge:G.edge,alive:h.alive};});
const until=async sec=>{const t=(await get()).t+sec;await p.waitForFunction(t=>__game.t>=t||!__game.hero.alive,{timeout:120000,polling:50},t);};       // game seconds: the headless page runs slower than the clock
// 1. real touches, on open ground
await p.tap('#start');await p.waitForFunction('__game.mode==="play"&&__game.t>.2');const s0=await get();say('main button starts the chase view',s0.fly&&await p.evaluate('__game.view')==='chase',s0);
await touch('touchStart',[[120,600]]);await until(.2);const j=await get();say('no jump to the finger',Math.abs(j.x-s0.x)<.5&&Math.abs(j.ta-s0.ta)<.5&&Math.abs(j.va)<6,j);      // the height asked for: down low the ship itself rides over the lumps
await p.evaluate(()=>{window.__peak=0;const f=()=>{window.__peak=Math.max(window.__peak,__game.hero.roll);requestAnimationFrame(f);};f();});for(let i=1;i<=8;i++)await touch('touchMove',[[120+i*9,600]]);await until(.6);const r=await get(),peak=await p.evaluate('Math.round(window.__peak)');
say('drag right moves right and banks right',r.x-j.x>3&&peak>12&&peak<65,{from:j.x,to:r.x,peakBank:peak});say('fires while held',r.fired>0,{fired:r.fired});
for(let i=1;i<=8;i++)await touch('touchMove',[[192,600-i*10]]);await until(.8);const u=await get();say('drag up climbs',u.a-r.a>3,{from:r.a,to:u.a});
await touch('touchStart',[[192,520],[330,500]]);await until(1.1);const e1=await get();await until(.7);const e2=await get();
say('second finger on the right: past 80 degrees',e1.roll>80&&e2.roll>80,{roll:[e1.roll,e2.roll]});say('sinks while held',e2.a<e1.a-.2&&e2.va<0,{height:[e1.a,e2.a],speed:e2.va});
await touch('touchMove',[[192,440],[330,500]]);await until(.3);const e3=await get();say('cannot climb on edge',e3.a<=e2.a,{height:e3.a});
await touch('touchEnd',[[330,500,1]]);await until(.9);      // the list names the finger that lifts
const l=await get();say('second finger up: level again',Math.abs(l.roll)<15&&l.edge===0,{roll:l.roll});await touch('touchEnd',[]);
await p.evaluate(()=>{const G=__game;__fly(1);G.auto=false;G.encI=99;G.fo.length=0;G.paused=false;});      // a new flight over open ground: by now the first one is among the blocks of the first gap, and a lost wing rolls slowly
await p.keyboard.down('KeyQ');await until(.6);const q=await get();await p.keyboard.up('KeyQ');say('Q goes on edge to the left',q.roll<-80,{roll:q.roll});
// how big the place is beside the ship (13.2 m across)
const Z=await p.evaluate(()=>{const T=__terrain,o=[];for(const s of [1400,2300,3300]){const q=T.canyonAt(s);let l=q.c,r=q.c,h=0;while(T.trkH(l,s)<5)l--;while(T.trkH(r,s)<5)r++;for(let e=0;e<85;e++)h=Math.max(h,T.trkH(q.c-q.w-e,s),T.trkH(q.c+q.w+e,s));o.push({at:s,floor:r-l,floorSpans:+((r-l)/13.17).toFixed(1),wall:Math.round(h),wallSpans:+(h/13.17).toFixed(1)});}return o;});
const DEEP=await p.evaluate('__terrain.DEEP.on');say('canyon size, metres and wingspans',DEEP?Z.every(z=>z.floor>48&&z.floor<95&&z.wall>=135&&z.wall<=180):Z[0].floor>90&&Z[1].floor>90&&Z[2].floor>40&&Z.every(z=>z.wall>=70&&z.wall<=100),Z);
// 2. contacts, stepped at 60 a second so they repeat exactly
const stage=(sec,secs,fn)=>p.evaluate((sec,secs,src)=>{const G=__game,h=G.hero,T=__terrain,each=new Function('G','h','s',src);__fly(sec*72/__speed);G.auto=false;G.edge=0;G.encI=99;G.fo.length=G.fs.length=0;/* rock only: no enemies in these scenes */G.parts.L=G.parts.R=G.parts.E=0;G.sh.length=G.ch.length=0;let min=9,first=null,hud=null,jump=0;
  const pix=()=>{const c=document.getElementById('hud'),x=c.getContext('2d'),k=c.width/390;return [-26,0,26].map(o=>[...x.getImageData(Math.round((195+o)*k),Math.round(72*k),1,1).data]);};
  for(let i=0;i<(secs===5?5*72/__speed:secs)*60&&h.alive;i++){ each(G,h,T.TS());const px=h.x;__simSkip(1/60);if(!h.alive)break;jump=Math.max(jump,Math.abs(h.x-px));const s=T.TS();for(const q of __ship.points())min=Math.min(min,q[3]-T.floorH(q[1],s+q[2]));
    if(!first&&(G.parts.L||G.parts.R||G.parts.H))first={at:Math.round(s),parts:{...G.parts},dmg:{...G.dmg},yaw:+h.yaw.toFixed(1)}; }
  return {alive:h.alive,parts:{...G.parts},hull:G.hull,shield:G.shield,min:+min.toFixed(2),jump:+jump.toFixed(2),first,why:G.why,score:G.score}; },sec,secs,fn);
const L=await stage(DEEP?24.7:26.5,2.6,"if(!(G.parts.L||G.parts.R)){h.tx=h.x-6;h.ta=34;}else h.tx=__terrain.canyonAt(s).c;");
say('left wingtip into the canyon wall: that wing damaged, ship alive, outside the rock',L.alive&&L.parts.L===1&&L.parts.R===0&&L.min>-.1&&/LEFT WING DAMAGED/.test(L.first?.dmg.head)&&/canyon wall/.test(L.first?.dmg.why),L);
const R=await stage(DEEP?26.9:26.5,3.4,"if(!(G.parts.L||G.parts.R)){h.tx=h.x+10;h.ta=34;}else h.tx=__terrain.canyonAt(s).c;");
say('right wingtip: right wing',R.alive&&R.parts.R===1&&R.parts.L===0&&R.min>-.1&&R.shield===3,R);
const N=await stage(4.6,4,"h.tx=20;h.ta=8;");say('nose-first into a pillar: lost',!N.alive&&/head-on/.test(N.why),{why:N.why});
const B=await stage(2,2,"h.ta=G.parts.H?14:h.a-10;");say('belly on the floor: one hull cell',B.alive&&B.hull===3&&B.parts.H===1&&B.parts.L+B.parts.R===0,B);
const V=await stage(11.2,5,"h.tx=__terrain.GATES[0].x;h.ta=14;");say('wings level into the narrow gap: does not fit',!V.alive,{parts:V.parts,why:V.why});
for(const [i,t,d] of [[0,11.2,-1],[1,32.8,1]]){ const g=`const g=__terrain.GATES[${i}];`,near=`s>g.s-90*__speed/72&&s<g.s+18`;
  const S=await stage(t,5,g+`h.tx=g.x;if(Math.abs(h.roll)<50)h.ta=18;G.edge=${near}?${d}:0;`);say('gap '+(i+1)+' on edge: through, untouched',S.alive&&S.parts.L+S.parts.R===0&&S.hull===4&&S.score>=1000,{clearance:S.min,score:S.score});
  const O=await stage(t,5,g+`h.tx=g.x;h.ta=s<g.s+30?g.h+16:30;`);say('gap '+(i+1)+' over the top',O.alive&&O.parts.L+O.parts.R===0&&O.hull===4,{clearance:O.min});
  const W=await stage(t,5,g+`h.tx=s<g.s+20?(${DEEP&&i===1}&&s<2500?g.x-10:g.x+${DEEP?(i?-30:33):-44}):g.x+(${DEEP&&i===0}?15:-10);h.ta=24;`);say('gap '+(i+1)+' round the side',W.alive&&W.parts.L+W.parts.R===0&&W.hull===4,{clearance:W.min}); }
// 3. the HUD picture and the guns follow the damage
const H=await p.evaluate(async()=>{const G=__game,h=G.hero,c=document.getElementById('hud'),x=c.getContext('2d'),f=()=>__simFrame({w:390,h:844,dt:1/60,sub:1,scale:.5}),px=o=>[...x.getImageData(195+o,74,1,1).data].slice(0,3),fire=()=>{const s=[0,0],n=new Set(G.sh);G.firing=true;for(let i=0;i<60;i++){__simSkip(1/60);for(const q of G.sh)if(!n.has(q)){n.add(q);s[q.x0<h.x?0:1]++;}}G.firing=false;return s;};
  __fly(1);G.auto=false;h.ta=22;const out={};out.gunsSound=fire();await f();out.sound=[px(-24),px(24)];G.parts.L=1;G.partT.L=-9;out.gunsDamaged=fire();await f();out.damaged=[px(-24),px(24)];G.parts.L=2;out.gunsLost=fire();await f();out.lost=[px(-24),px(24)];return out;});
say('HUD: the left wing changes colour, the right does not',H.damaged[0].join()!==H.sound[0].join()&&H.lost[0].join()!==H.damaged[0].join()&&H.damaged[1].join()===H.sound[1].join(),H);
say('guns: half rate when damaged, silent when lost',Math.abs(H.gunsDamaged[0]*2-H.gunsDamaged[1])<=2&&H.gunsLost[0]===0&&H.gunsLost[1]>5,{sound:H.gunsSound,damaged:H.gunsDamaged,lost:H.gunsLost});
// 4. the whole level on the autopilot, drawing a frame every quarter second
const A=await p.evaluate(async()=>{const G=__game,h=G.hero,T=__terrain;__fly(0);let min=9,bad=0;for(let i=0;i<80*60&&G.mode==='play';i++){__simSkip(1/60);if(![h.x,h.a,h.z,h.roll,h.pitch,h.yaw].every(Number.isFinite))bad++;if(h.alive){const s=T.TS();for(const q of __ship.points())min=Math.min(min,q[3]-T.floorH(q[1],s+q[2]));}if(i%15===0)await __simFrame({w:390,h:844,dt:0,sub:1,scale:.4});}
  return {t:+G.t.toFixed(1),mode:G.mode,alive:h.alive,parts:{...G.parts},hull:G.hull,min:+min.toFixed(2),bad,score:G.score};});
say('autopilot flies the whole level',A.t>60&&A.mode==='end'&&A.alive&&A.bad===0&&A.min>-.1,A);
say('no page errors',errs.length===0,errs.slice(0,4));
await b.close();process.exit(ok?0:1);
