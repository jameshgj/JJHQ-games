// Shared by messy_test.mjs and messy_fuzz.mjs: the browser, a page that watches itself, real fingers (CDP touch events) and reads of the live state.
// It knows the page only through its DOM and test hooks.  The picture is drawn small (the page's own #q=low&mp=.06) so that frames come quickly; FULL=1 draws it full size.  PAGE=<index.html> tests another copy.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
export const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core');
export const PAGE='file://'+(process.env.PAGE||path.join(here,'../game/index.html'));
export const wait=ms=>new Promise(r=>setTimeout(r,ms));
// on a real graphics chip: ANGLE=metal (or d3d11, gl, vulkan) draws with the chip instead of in software, NOSANDBOX=0 keeps Chrome's sandbox
const chip=process.env.ANGLE&&process.env.ANGLE!=='swiftshader';
export const launch=()=>puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,
  args:[...(process.env.NOSANDBOX==='0'?[]:['--no-sandbox']),'--use-gl=angle',...(chip?['--use-angle='+process.env.ANGLE,'--enable-gpu']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});

// runs in the page before its own scripts: listens to sound, the 2D HUD, pointer events, lost pictures and GL objects.  It changes nothing the game does.
function watch(){
  const A=window.__au={an:[],started:0,ended:0};const oc=AudioNode.prototype.connect,seen=new Map();
  AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){let a=seen.get(d.context);if(!a){a=d.context.createAnalyser();a.fftSize=2048;oc.call(a,d);seen.set(d.context,a);A.an.push(a);}return oc.call(this,a,...r);}return oc.call(this,d,...r);};
  const st=AudioScheduledSourceNode.prototype.start;AudioScheduledSourceNode.prototype.start=function(...a){A.started++;this.addEventListener('ended',()=>A.ended++);return st.apply(this,a);};
  window.__audio=()=>A.an.map(a=>{const v=new Float32Array(a.fftSize);a.getFloatTimeDomainData(v);return {state:a.context.state,rms:a.context.state==='running'?+Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length).toFixed(5):0};});
  window.__glN={};const G2=WebGL2RenderingContext.prototype;for(const k of ['Buffer','Texture','Framebuffer','Program','VertexArray','Renderbuffer']){const c=G2['create'+k],d=G2['delete'+k];G2['create'+k]=function(...a){__glN[k]=(__glN[k]||0)+1;return c.apply(this,a);};G2['delete'+k]=function(o){if(o)__glN[k]--;return d.call(this,o);};}
  const P=CanvasRenderingContext2D.prototype;window.__hud=null;          // set to [] to record what is drawn on #hud, in CSS pixels of the canvas
  const add=(c,n,pts,label)=>{if(!window.__hud||c.canvas.id!=='hud'||c.globalAlpha<.05)return;const m=c.getTransform(),k=c.canvas.width/(c.canvas.clientWidth||1),q=pts.map(([x,y])=>[(m.a*x+m.c*y+m.e)/k,(m.b*x+m.d*y+m.f)/k]);__hud.push({n,l:Math.min(...q.map(a=>a[0])),t:Math.min(...q.map(a=>a[1])),r:Math.max(...q.map(a=>a[0])),b:Math.max(...q.map(a=>a[1])),text:label});};
  const wrap=(n,f)=>{const o=P[n];P[n]=function(...a){f(this,a);return o.apply(this,a);};};
  for(const n of ['fillRect','strokeRect','rect','roundRect'])wrap(n,(c,[x,y,w,h])=>add(c,n,[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]));
  for(const n of ['fillText','strokeText'])wrap(n,(c,[t,x,y])=>{const w=c.measureText(t);add(c,n,[[x-w.actualBoundingBoxLeft,y-w.actualBoundingBoxAscent],[x+w.actualBoundingBoxRight,y+w.actualBoundingBoxDescent]],String(t));});
  // what is stroked on #hud while __path is a list: the aim marks are drawn there.  One entry per stroke, in CSS pixels of the picture.
  window.__path=null;let cur={pts:[],arc:false};
  const pt=(c,x,y)=>{const m=c.getTransform(),k=c.canvas.width/(c.canvas.clientWidth||1);return [(m.a*x+m.c*y+m.e)/k,(m.b*x+m.d*y+m.f)/k,(Math.abs(m.a)+Math.abs(m.b))/k];};
  const rec=(n,f)=>{const o=P[n];P[n]=function(...a){if(window.__path&&this.canvas.id==='hud')f(this,a);return o.apply(this,a);};};
  rec('beginPath',()=>{cur={pts:[],arc:false};});for(const n of ['moveTo','lineTo'])rec(n,(c,[x,y])=>cur.pts.push(pt(c,x,y)));
  rec('arc',(c,[x,y,r])=>{const q=pt(c,x,y),R=r*q[2];cur.arc=true;cur.pts.push([q[0]-R,q[1]-R],[q[0]+R,q[1]+R]);});
  rec('stroke',c=>{const v=cur.pts;if(v.length)__path.push({style:String(c.strokeStyle),arc:cur.arc,l:Math.min(...v.map(a=>a[0])),t:Math.min(...v.map(a=>a[1])),r:Math.max(...v.map(a=>a[0])),b:Math.max(...v.map(a=>a[1]))});});
  window.__readyAt=null;const rd=()=>{if(window.__ready===true)__readyAt=performance.now();else setTimeout(rd,20);};rd();
  window.__ev=[];for(const t of ['pointerdown','pointerup','pointercancel','click','contextmenu','visibilitychange','webglcontextlost','selectstart','dblclick'])addEventListener(t,e=>{const r={t,at:e.timeStamp,id:e.pointerId,on:e.target.id||e.target.nodeName,x:Math.round(e.clientX||0),y:Math.round(e.clientY||0),vis:document.visibilityState,label:document.getElementById('start')?.textContent,e};__ev.push(r);if(__ev.length>400)__ev.shift();},true);
  window.__events=()=>__ev.splice(0).map(({e,...r})=>({...r,prevented:e.defaultPrevented}));
}
// reads and steps, added once the page is up
function helpers(){
  const G=__game,$=i=>document.getElementById(i),D=Math.PI/180;
  window.__shown=e=>{e=typeof e==='string'?$(e):e;if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>0;};
  window.__S=()=>{const h=G.hero;return {mode:G.mode,paused:G.paused,t:G.t,scroll:G.scroll,s:G.scroll-G.s0,x:h.x,a:h.a,tx:h.tx,ta:h.ta,roll:h.roll,edge:G.edge,alive:h.alive,hull:G.hull,shield:G.shield,score:G.score,firing:G.firing,fired:G.fired,guns:G.guns,encI:G.encI,kills:G.kills,why:G.why,
    panel:__shown('paused'),card:__shown('end'),title:__shown('title'),pauseBtn:__shown('pause')};};
  window.__dump=()=>JSON.stringify(G,(k,v)=>typeof v==='number'&&!isFinite(v)?'!'+v:typeof v==='function'?undefined:v);
  window.__nan=()=>{const bad=[];for(const [o,n] of [[G,'game'],[G.hero,'hero'],[__scene.cam,'cam']])for(const [k,v] of Object.entries(o))if(typeof v==='number'&&!isFinite(v))bad.push(n+'.'+k+'='+v);return bad;};
  // the ship's outline projected with the camera the page exposes, in CSS pixels of the picture; then rock under any of its points
  window.__shipBox=()=>{const C=__scene.cam,cv=$('gl'),W=cv.clientWidth,H=cv.clientHeight,f=(H/2)/Math.tan(C.fov*D/2),cp=Math.cos(C.pitch*D),sp=Math.sin(C.pitch*D),cr=Math.cos(C.roll*D),sr=Math.sin(C.roll*D),w=(C.yaw||0)*D;let l=1e9,t=1e9,r=-1e9,b=-1e9,rock=0;const s=__terrain.TS();
    for(const [,x,y,z] of __ship.points()){const p=x-(C.x||0),q=y-C.y,a=p*Math.cos(w)-q*Math.sin(w),bb=p*Math.sin(w)+q*Math.cos(w),c=z-C.h,F=bb*cp+c*sp,u=-bb*sp+c*cp,X=F<1?NaN:W/2+f*(a*cr+u*sr)/F,Y=F<1?NaN:H/2-f*(u*cr-a*sr)/F;if(!isFinite(X+Y))return {bad:1,W,H};l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Y);b=Math.max(b,Y);rock=Math.max(rock,__terrain.floorH(x,s+y)-z);}
    return {l:Math.round(l),t:Math.round(t),r:Math.round(r),b:Math.round(b),W,H,rock:+rock.toFixed(2),on:l>=-.5&&t>=-.5&&r<=W+.5&&b<=H+.5};};
  // __fly leaves the game held (paused, no panel): a test that flies on from there must let it go
  window.__go=(t,auto)=>{__fly(t,auto);G.paused=false;};
  // staging for checks about fingers alone: the ship is held over the open ground before the canyon, with no enemies, so nothing but a finger can move it
  // where: metres into the level (default 5, the open ground), or 'here'
  window.__quiet=(on,where)=>{cancelAnimationFrame(window.__qr);window.__qat=null;if(!on)return;const at=window.__qat=where==='here'?G.scroll:G.s0+(where===undefined?5:where),hold=()=>{G.scroll=at;G.encI=99;G.fo.length=0;window.__qr=requestAnimationFrame(hold);};hold();};
  // the two aim marks as drawn in the frame made now: far is the ring (a stroke with an arc, blue, or green when it has locked), near the four corner brackets
  window.__marks=()=>{window.__path=[];__draw();const v=window.__path;window.__path=null;
    const rgb=c=>c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):(c.match(/[\d.]+/g)||[0,0,0]).map(Number),lit=s=>{const [r,g,b]=rgb(s.style);return g>=170&&g>r;},blue=s=>/rgba\(160, 225, 255/.test(s.style),
      far=v.find(s=>s.arc&&lit(s)&&s.r-s.l<90),small=far?v.slice(v.indexOf(far)+1).filter(s=>!s.arc&&lit(s)&&s.r-s.l<80&&s.b-s.t<80):[],near=far?small.find(blue)||small[0]:null,c=$('gl').getBoundingClientRect();
    const box=s=>s&&{l:+(s.l+c.left).toFixed(1),t:+(s.t+c.top).toFixed(1),r:+(s.r+c.left).toFixed(1),b:+(s.b+c.top).toFixed(1)};return {far:box(far),near:box(near),W:innerWidth,H:innerHeight,picture:[c.left,c.top,c.right,c.bottom].map(Math.round)};};
  // which way the nose points on the screen: degrees from straight up, to the right positive; and the ship's middle
  window.__screen=()=>{const C=__scene.cam,cv=$('gl'),W=cv.clientWidth,H=cv.clientHeight,f=(H/2)/Math.tan(C.fov*D/2),cp=Math.cos(C.pitch*D),sp=Math.sin(C.pitch*D),cr=Math.cos(C.roll*D),sr=Math.sin(C.roll*D),w=(C.yaw||0)*D;
    const pr=([,x,y,z])=>{const p=x-(C.x||0),q=y-C.y,a=p*Math.cos(w)-q*Math.sin(w),bb=p*Math.sin(w)+q*Math.cos(w),c=z-C.h,F=bb*cp+c*sp,u=-bb*sp+c*cp;return [W/2+f*(a*cr+u*sr)/F,H/2-f*(u*cr-a*sr)/F];};
    const v=__ship.points(),b=__shipBox();
    // the line of the nose carried on to the mark's own depth (the third number __aim.px() returns, taken to be depth along the camera): where the nose points on the screen
    // nose and tail on the centreline (the points whose distance from it is 0), so a yawed or banked outline is not lopsided
    const mid=v.filter(a=>a[4]===0),N=mid.reduce((a,b)=>b[2]>a[2]?b:a),T=mid.reduce((a,b)=>b[2]<a[2]?b:a),dep=([,x,y,z])=>{const p=x-(C.x||0),q=y-C.y,bb=p*Math.sin(w)+q*Math.cos(w);return bb*cp+(z-C.h)*sp;},at=k=>[0,N[1]+k*(N[1]-T[1]),N[2]+k*(N[2]-T[2]),N[3]+k*(N[3]-T[3])],m=__aim.px(),k=(m[2]-dep(N))/(dep(at(1))-dep(N)),P=pr(at(k));
    return {aimX:+P[0].toFixed(1),aimY:+P[1].toFixed(1),nose:+(Math.atan2(pr(N)[0]-pr(T)[0],pr(T)[1]-pr(N)[1])/D).toFixed(1),cx:(b.l+b.r)/2,cy:(b.t+b.b)/2,yaw:+G.hero.yaw.toFixed(1),pitch:+G.hero.pitch.toFixed(1)};};
  // game time without drawing, the camera moved after every step as a drawn frame would
  window.__adv=(sec,fn)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){if(G.paused||G.mode!=='play')break;__simSkip(1/60-1e-7,1/60);if(window.__qat!==null&&window.__qat!==undefined){G.scroll=window.__qat;G.encI=99;G.fo.length=0;}__aimCam();if(fn&&fn(i)===false)break;}return __S();};
}
export async function open(browser,o={}){
  const ctx=await browser.createBrowserContext(),p=await ctx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  await p.setViewport({width:o.w||390,height:o.h||844,deviceScaleFactor:o.dsf||1,hasTouch:true,isMobile:true});
  await p.evaluateOnNewDocument(watch);
  const c=await p.createCDPSession();
  const load=async(hash=process.env.FULL?'':'#q=low&mp=.06',ready=true)=>{await p.goto('about:blank');await p.goto(PAGE+(hash?hash+'&chase':'#chase'),{waitUntil:'domcontentloaded'});if(ready){await p.waitForFunction('window.__ready===true',{timeout:300000,polling:200});await p.evaluate(helpers);}};
  // Chrome hands touch moves to the page with the next frame, and frames are slow here: every touch waits two frames before anything is read
  const frames=()=>p.evaluate(()=>new Promise(r=>{const f=window.__raf||requestAnimationFrame;document.hidden?r():f.call(window,()=>f.call(window,()=>r()));}));
  // fingers: id -> [x,y].  Chrome turns these into the same pointer events a touch screen gives.
  const F=new Map(),pts=ids=>ids.map(id=>({id,x:F.get(id)[0],y:F.get(id)[1]})),send=async(type,ids)=>{await c.send('Input.dispatchTouchEvent',{type,touchPoints:pts(ids)});await frames();};
  const hand={F,
    async down(id,x,y){F.set(id,[x,y]);await send('touchStart',[...F.keys()]);},
    async move(id,x,y){F.set(id,[x,y]);await send('touchMove',[...F.keys()]);},
    async drag(id,x,y,n=6){const [x0,y0]=F.get(id);for(let i=1;i<=n;i++){await hand.move(id,x0+(x-x0)*i/n,y0+(y-y0)*i/n);await wait(30);}},
    async up(id){if(!F.has(id))return;await send('touchEnd',[id]);F.delete(id);},
    async cancel(){await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});F.clear();await frames();},
    async all(){for(const id of [...F.keys()])await hand.up(id);},
    // a tap sent without waiting for the page: for a page that is still busy loading
    raw(x,y){const a=c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:70,x,y}]}),b=c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{id:70,x,y}]});return Promise.all([a,b]).catch(()=>{});},
    async tap(x,y,id=90){await hand.down(id,x,y);await hand.up(id);} };
  const centre=sel=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e||!__shown(e))return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},sel);
  const tap=async(sel,id=90)=>{const q=await centre(sel);if(!q)throw new Error('not on screen: '+sel+' '+JSON.stringify(await p.evaluate(()=>[__S(),__shown('paused'),__shown('end'),__events().slice(-6).map(e=>e.t+':'+e.on)])).replace(/"/g,''));await hand.tap(q[0],q[1],id);await wait(120);return q;};
  const S=()=>p.evaluate(()=>__S()),adv=sec=>p.evaluate(s=>__adv(s),sec);
  // another tab in front, as when another app is opened: the page really gets visibilitychange
  let other=null;const hide=async()=>{other=await ctx.newPage();await other.goto('about:blank');await other.bringToFront();await wait(400);},show=async()=>{await p.bringToFront();if(other){await other.close();other=null;}await wait(400);};
  return {p,c,ctx,errs,frames,load,hand,centre,tap,S,adv,hide,show};
}
