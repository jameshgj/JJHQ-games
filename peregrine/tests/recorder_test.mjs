// The flight recorder and the pacing, in a real page with real touches.  A fake window.claude.use('db') catches what is written.
// (a) a store that answers: the document's shape, size, writes one at a time, the trace turned back into the thumb's path; (b) no claude at all, a store that never answers, one that answers null, one that throws, one that refuses
// every write: the game must fly on and nothing may throw; (c) the graphics context taken away and given back; (d) the pacer on its own, with made-up frame times.
// usage: node peregrine/tests/recorder_test.mjs      (exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
let ok=true;const say=(n,pass,x)=>{console.log((pass?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));if(!pass)ok=false;},wait=ms=>new Promise(r=>setTimeout(r,ms));
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const FAKE=kind=>{ window.__sets=[];window.__open=0;window.__overlap=0;if(kind==='none')return;
  const db={doc:p=>({set:d=>{const s=JSON.stringify(d);if(window.__open)window.__overlap++;window.__open++;window.__sets.push({p,size:s.length,d:JSON.parse(s)});return new Promise((y,n)=>setTimeout(()=>{window.__open--;kind==='refuse'?n(new Error('refused')):y();},150));}})};
  window.claude={use:n=>{window.__asked=(window.__asked||0)+1;if(kind==='throws')throw new Error('no');if(kind==='never')return new Promise(()=>{});if(kind==='null')return Promise.resolve(null);return new Promise(y=>setTimeout(()=>y(db),kind==='slow'?2500:50));}}; };
async function open(kind){ const p=await b.newPage(),errs=[];await p.setViewport({width:200,height:430,deviceScaleFactor:1,hasTouch:true,isMobile:true});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.evaluateOnNewDocument(FAKE,kind);await p.goto((/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE)+'#q=low&chase');await p.waitForFunction('window.__ready===true',{timeout:120000});return {p,errs}; }
const fly=async(p,ms)=>{ await p.tap('#start');await wait(400);const t=Date.now();let x=100,y=300;await p.touchscreen.touchStart(x,y);let n=0;while(Date.now()-t<ms){x+=n%8<4?6:-6;y+=n%2?1:-1;n++;await p.touchscreen.touchMove(x,y);await wait(30);}await p.touchscreen.touchEnd();return x-100; };
// (a)
{ const {p,errs}=await open('slow');await fly(p,5000);await wait(300);
  const peek=await p.evaluate(()=>{const G=__game,d=__rec.peek();return {d,x:G.hero.x,err:__rec.error,on:__rec.connected};});
  say('recording without a word from the player',peek.on&&!peek.err&&peek.d&&peek.d.frames.n>5&&peek.d.input.eventsPerSec>1,{err:peek.err,frames:peek.d&&peek.d.frames,input:peek.d&&peek.d.input});
  const thumb=await p.evaluate(async()=>{ // one drag of 37 pixels, unpacked again
    const cv=document.getElementById('gl'),ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:77,clientX:x,clientY:y,bubbles:true})),un=()=>{const d=__rec.peek().trace,s=atob(d.data);let x=0,y=0;const i8=v=>v>127?v-256:v;for(let i=0;i<d.n;i++){x+=i8(s.charCodeAt(i*9+2))/2;y+=i8(s.charCodeAt(i*9+3))/2;}const k=(d.n-1)*9,w=s.charCodeAt(k+4)|s.charCodeAt(k+5)<<8;return {x,y,ship:(w>32767?w-65536:w)/100,n:d.n,len:s.length};},f=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const a=un();ev('pointerdown',50,200);ev('pointermove',150,190);ev('pointermove',87,183);await f();await f();ev('pointerup',87,183);await f();const z=un();return {dx:z.x-a.x,dy:z.y-a.y,ship:z.ship,real:__game.hero.x,whole:z.len===z.n*9}; });
  say('the trace gives the thumb back',thumb.dx===37&&thumb.dy===-17&&thumb.whole&&Math.abs(thumb.ship-thumb.real)<6,thumb);
  await p.evaluate(()=>{__game.hero.x=0;__terrain.GATES[0]&&0;});
  await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));});await wait(800);
  const sets=await p.evaluate(()=>({sets:__sets,overlap:__overlap,asked:__asked})),L=sets.sets[sets.sets.length-1]||{d:{}},d=L.d;
  const need=['v','build','at','view','end','ua','screen','chip','settings','frames','input','steady','flight','trace'];
  say('leaving the page writes the document',/^flights\/[a-z0-9-]+$/.test(L.p||'')&&d.end==='left'&&need.every(k=>d[k]!==undefined)&&d.frames.hist.reduce((x,y)=>x+y,0)===d.frames.n&&sets.asked===1,{path:L.p,writes:sets.sets.length,asked:sets.asked,end:d.end,missing:need.filter(k=>d[k]===undefined),settings:d.settings,steady:d.steady});
  // a full 40 s at 60 frames a second, then a death: the largest document there can be
  const big=await p.evaluate(async()=>{ const G=__game,n0=__sets.length;let t=performance.now();for(let i=0;i<2700;i++){__rec.frame(17,1/60);if(i%40===0)G.dmg={head:'LEFT WING DAMAGED',why:'clipped a boulder on the canyon wall, number '+i,st:1,t:0};}G.hero.alive=false;G.why='You flew head-on into the canyon wall.';const cost=(performance.now()-t)/2700;__rec.frame(17,0);G.mode='end';__rec.frame(17,0);await new Promise(r=>setTimeout(r,900));const l=__sets[__sets.length-1];return {cost:+cost.toFixed(4),writes:__sets.length-n0,size:l.size,end:l.d.end,why:l.d.why,events:l.d.flight.events.length,frames:l.d.trace.n,overlap:__overlap,err:__rec.error}; });
  say('the longest flight stays under 40 KB and ends as it ended',big.size<40000&&big.end==='died'&&big.frames>2200&&big.events>40&&big.overlap===0&&!big.err&&big.cost<.2,big);
  say('no page errors with a store',errs.length===0,errs.slice(0,3));await p.close(); }
// (b)
for(const kind of ['none','never','null','throws','refuse']){ const {p,errs}=await open(kind);await fly(p,1500);const r=await p.evaluate(async()=>{const G=__game,t0=G.t;await new Promise(r=>setTimeout(r,1200));window.dispatchEvent(new Event('pagehide'));await new Promise(r=>setTimeout(r,300));return {mode:G.mode,moved:G.t-t0,err:__rec.error,writes:__sets.length};});
  say('claude '+kind+': the flight goes on',r.mode==='play'&&r.moved>0&&!r.err&&errs.length===0,{...r,errs:errs.slice(0,2)});await p.close(); }
// (c)
{ const {p,errs}=await open('none');await fly(p,800);const lum=()=>p.evaluate(async()=>{__pace&&0;const cv=document.getElementById('gl'),c=document.createElement('canvas');c.width=50;c.height=100;const x=c.getContext('2d');await new Promise(r=>requestAnimationFrame(r));__draw();x.drawImage(cv,0,0,50,100);const a=x.getImageData(0,0,50,100).data;let s=0;for(let i=0;i<a.length;i+=4)s+=a[i]+a[i+1]+a[i+2];return +(s/15000).toFixed(2);});
  const before=await lum(),st=await p.evaluate(async()=>{const e=__engine.gl.getExtension('WEBGL_lose_context');window.__e0=__engine;e.loseContext();await new Promise(r=>setTimeout(r,500));const held=__game.paused,t=__game.t;e.restoreContext();return {held,t};});
  await p.waitForFunction('window.__restored===1',{timeout:120000});await p.tap('#resume');await wait(1200);const after=await lum(),z=await p.evaluate(()=>({t:__game.t,mode:__game.mode,paused:__game.paused,fresh:__engine!==window.__e0,err:__engine.gl.getError(),lost:__engine.gl.isContextLost()}));
  say('graphics taken away and given back: the same flight goes on',st.held&&z.fresh&&!z.paused&&!z.lost&&z.err===0&&z.t>=st.t&&z.t<st.t+4&&before>5&&Math.abs(after-before)<before*.4,{before,after,...st,...z});
  say('no page errors around it',errs.filter(e=>!/context/i.test(e)).length===0,errs.slice(0,3));
  // hidden for ten seconds: the game may not leap
  const leap=await p.evaluate(()=>{const P=Flight.pacer({gl:()=>__engine.gl,fixed:'low',apply(){}});return [P.step(10000,'play'),P.step(16.7,'play')];});say('a long gap moves the game one small step',leap[0]<=.05&&leap[1]<=.05,leap);
  // (d)
  const D=await p.evaluate(()=>{ const fake={bindFramebuffer(){},readPixels(){}},mk=()=>{const got=[];const P=Flight.pacer({gl:()=>fake,fixed:'',apply:s=>got.push([s.level,+s.mp.toFixed(2)])});return {P,got};},timed=(P,ms)=>{const real=performance.now,q={t:0};performance.now=()=>q.t;let i=0;while(P.asks&&i++<60){P.time(()=>{q.t+=ms;});P.step(16.7,'title');}performance.now=real;for(let j=0;j<50;j++)P.step(16+j%2,'title');};
    const out={};for(const ms of [1,4,9.5,16,30,300]){const {P,got}=mk();timed(P,ms);out[ms]=got;}
    const {P,got}=mk();timed(P,9.5);const n0=got.length;for(let i=0;i<1200;i++)P.step(i%3?16.7:33.4,'play');const one=got.length-n0;P.step(16.7,'end');const between=got.length-n0-one;const m=mk();timed(m.P,9.5);const c=m.got.length;for(let i=0;i<3000;i++)m.P.step(i%60?16.7:33.4,'play');let sum=0,worst=0;for(let i=0;i<600;i++){const d=m.P.step(i%3?17:16,'play');sum+=d;worst=Math.max(worst,Math.abs(d*1000-1000/60));}
    return {choices:out,lateSteps:one,between,rareLate:m.got.length-c,rounded:{sum:+sum.toFixed(3),worst:+worst.toFixed(2)}}; });
  say('the pacer: slower chips get less, never more',(()=>{const v=[1,4,9.5,16,30].map(k=>D.choices[k][0]),o={high:2,medium:1,low:0};return v.every((q,i)=>q&&(!i||o[q[0]]<o[v[i-1][0]]||(q[0]===v[i-1][0]&&q[1]<=v[i-1][1])))&&D.choices[300][0][0]==='low';})(),D.choices);
  say('late frames: one step in a flight, one more between flights, none for a rare late frame',D.lateSteps===1&&D.between===1&&D.rareLate===0,D);
  say('a clock rounded to 1 ms gives even steps',D.rounded.worst<.6&&Math.abs(D.rounded.sum-10)<.1,D.rounded);await p.close(); }
await b.close();process.exit(ok?0:1);
