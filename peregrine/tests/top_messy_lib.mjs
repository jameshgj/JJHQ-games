// Shared by top_messy_test.mjs and top_messy_probe.mjs: the version seen from above (../game/TOPDOWN.md), real touches and reads of the live state.
// The browser and its switches are messy_lib's (CHROME, ANGLE, NOSANDBOX).  PAGE=<index.html> tests another copy, FULL=1 draws at full size.
// It knows the page only through its DOM and test hooks.
import {launch,PAGE,wait,here} from './messy_lib.mjs';
export {launch,PAGE,wait,here};
export const SMALL=process.env.FULL?'':'#q=low&mp=.01';

// before the page's own scripts: count listeners, timers and frame callbacks, hold the frame rate (__tm_fps), note where the fingers are, listen to the sound
function watch(){
  const N=window.__tm_n={listen:0,timeout:0,interval:0,raf:0,errors:0};const seen=new WeakMap();
  const add=EventTarget.prototype.addEventListener,rem=EventTarget.prototype.removeEventListener,cap=o=>typeof o==='boolean'?o:!!(o&&o.capture);
  EventTarget.prototype.addEventListener=function(t,f,o){if(f&&(this===window||this===document||(this.nodeType===1&&this.isConnected))){let m=seen.get(this);if(!m)seen.set(this,m=new Map());const k=t+':'+cap(o);let s=m.get(k);if(!s)m.set(k,s=new Set());if(!s.has(f)){s.add(f);N.listen++;}}return add.call(this,t,f,o);};
  EventTarget.prototype.removeEventListener=function(t,f,o){const s=seen.get(this)?.get(t+':'+cap(o));if(s&&s.delete(f))N.listen--;return rem.call(this,t,f,o);};
  const T=new Set(),I=new Set(),R=new Set(),st=window.setTimeout,ct=window.clearTimeout,si=window.setInterval,ci=window.clearInterval;
  window.setTimeout=function(f,ms,...a){const id=st.call(window,typeof f==='function'?(...b)=>{T.delete(id);N.timeout=T.size;f(...b);}:f,ms,...a);T.add(id);N.timeout=T.size;return id;};
  window.clearTimeout=id=>{T.delete(id);N.timeout=T.size;ct.call(window,id);};
  window.setInterval=(f,ms,...a)=>{const id=si.call(window,f,ms,...a);I.add(id);N.interval=I.size;return id;};window.clearInterval=id=>{I.delete(id);N.interval=I.size;ci.call(window,id);};
  const raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window);window.__tm_raf=raf;window.__tm_fps=0;let last=0;const live=new Map();let nid=1;
  window.requestAnimationFrame=cb=>{const id=nid++;const f=t=>{if(window.__tm_fps&&t!==last&&t-last<1000/window.__tm_fps-3){live.set(id,raf(f));return;}last=t;live.delete(id);N.raf=live.size;cb(t);};live.set(id,raf(f));N.raf=live.size;return id;};
  window.cancelAnimationFrame=id=>{if(live.has(id)){caf(live.get(id));live.delete(id);N.raf=live.size;}};
  const F=window.__tm_f=new Map();for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])add.call(window,t,e=>{if(t==='pointerup'||t==='pointercancel')F.delete(e.pointerId);else F.set(e.pointerId,[e.clientX,e.clientY]);if(t!=='pointermove')(window.__tm_ev=window.__tm_ev||[]).push([t,e.target.id||e.target.nodeName]);},true);
  const an=[],oc=AudioNode.prototype.connect,ctxs=new Map();
  AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){let a=ctxs.get(d.context);if(!a){a=d.context.createAnalyser();a.fftSize=2048;oc.call(a,d);ctxs.set(d.context,a);an.push(a);}return oc.call(this,a,...r);}return oc.call(this,d,...r);};
  window.__tm_rms=()=>an.map(a=>{if(a.context.state!=='running')return 0;const v=new Float32Array(a.fftSize);a.getFloatTimeDomainData(v);return +Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length).toFixed(5);});
}

// reads, added once the page is up
function helpers(){
  const G=__game,$=i=>document.getElementById(i),E=__engine,T=__terrain;
  window.__tm_rect=()=>{const r=$('gl').getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height};};
  const css=(x,y,z)=>{const v=E.project(x,y,z),r=__tm_rect();return [r.l+v[0]*r.w/E.cam.W,r.t+v[1]*r.h/E.cam.H,v[2]];};window.__tm_css=css;
  // the ship: its centre and the box of its true outline as it stands now, CSS px
  window.__tm_ship=()=>{const h=G.hero,c=css(h.x,h.y,h.z),P=__ship.points().map(q=>css(q[1],q[2],q[3]));return {x:c[0],y:c[1],l:Math.min(...P.map(v=>v[0])),r:Math.max(...P.map(v=>v[0])),t:Math.min(...P.map(v=>v[1])),b:Math.max(...P.map(v=>v[1]))};};
  // points of the level true outline that are inside rock (the hitting shape stays level, TF8)
  window.__tm_over=()=>{const s=T.TS(),h=G.hero,k=[h.roll,h.pitch];h.roll=h.pitch=0;__ship.pose&&__ship.pose();let n=0;for(const q of __ship.points())if(T.floorH(q[1],s+q[2])>q[3])n++;h.roll=k[0];h.pitch=k[1];__ship.pose&&__ship.pose();return n;};
  window.__tm_shown=e=>{e=typeof e==='string'?document.querySelector(e):e;if(!e)return false;const r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.visibility==='hidden'||c.display==='none'||+c.opacity===0)return false;}return true;};
  window.__tm_state=()=>{const h=G.hero,s=__tm_ship(),r=__tm_rect();return {mode:G.mode,paused:!!G.paused,top:!!G.top,t:+G.t.toFixed(3),m:Math.round(T.TS()),x:+s.x.toFixed(2),y:+s.y.toFixed(2),l:+s.l.toFixed(1),r:+s.r.toFixed(1),alive:h.alive,hull:G.hull,shield:G.shield,score:G.score,hits:G.nHits,bolts:G.sh.length,why:G.why||'',pic:r,peace:!!G.peace,
    broken:T.STACKS.filter(k=>k[11]&&k[5]).length,panel:__tm_shown('#paused'),card:__tm_shown('#end'),title:__tm_shown('#title'),pauseBtn:__tm_shown('#pause')};};
  // one record a frame, taken after the page's own frame has run.  stepped: the game's clock moved since the record before
  window.__tm_rec=null;window.__tm_record=(fn)=>{const L=window.__tm_rec=[];let was=null;const step=()=>{if(window.__tm_rec!==L)return;const e=[...__tm_f.values()][0];(window.__tm_fps?f=>f():f=>setTimeout(f,0))(()=>{if(window.__tm_rec!==L)return;const f=[...__tm_f.values()][0],s=__tm_ship(),h=G.hero,stepped=was!==null&&G.t!==was;was=G.t;const o={ex:e?e[0]:null,ey:e?e[1]:null,stepped,now:performance.now(),t:G.t,x:s.x,y:s.y,l:s.l,r:s.r,top:s.t,fx:f?f[0]:null,fy:f?f[1]:null,roll:h.roll,pitch:h.pitch,vy:h.vy,alive:h.alive,hits:G.nHits,hull:G.hull,paused:!!G.paused,mode:G.mode,over:h.alive&&G.mode==='play'?__tm_over():0};if(fn)fn(o);L.push(o);});(window.__tm_fps?requestAnimationFrame:__tm_raf)(step);};(window.__tm_fps?requestAnimationFrame:__tm_raf)(step);};
  window.__tm_stop=()=>{const L=window.__tm_rec||[];window.__tm_rec=null;return L;};
  // what is drawn on #hud in one frame: each painted op with its box in CSS px
  const C=CanvasRenderingContext2D.prototype;let path=[],log=null;const mine=c=>log&&c.canvas.id==='hud';
  const at=(c,x,y)=>{const m=c.getTransform(),r=c.canvas.getBoundingClientRect(),k=r.width/c.canvas.width;return [r.left+(m.a*x+m.c*y+m.e)*k,r.top+(m.b*x+m.d*y+m.f)*k];};
  const box=a=>[Math.min(...a.map(v=>v[0])),Math.min(...a.map(v=>v[1])),Math.max(...a.map(v=>v[0])),Math.max(...a.map(v=>v[1]))];
  const wrap=(n,f)=>{const o=C[n];C[n]=function(...a){if(mine(this))f(this,a);return o.apply(this,a);};};
  wrap('beginPath',()=>path=[]);wrap('moveTo',(c,a)=>path.push(at(c,a[0],a[1])));wrap('lineTo',(c,a)=>path.push(at(c,a[0],a[1])));wrap('quadraticCurveTo',(c,a)=>path.push(at(c,a[2],a[3])));
  wrap('arc',(c,a)=>{for(const k of [-1,1])path.push(at(c,a[0]+k*a[2],a[1]+k*a[2]));});wrap('rect',(c,a)=>path.push(at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])));wrap('roundRect',(c,a)=>path.push(at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])));
  for(const n of ['fill','stroke'])wrap(n,c=>{if(path.length&&c.globalAlpha>.02)log.push({op:n,style:String(n==='fill'?c.fillStyle:c.strokeStyle),pts:path.slice(),box:box(path)});});
  wrap('fillRect',(c,a)=>{if(c.globalAlpha>.02)log.push({op:'rect',style:String(c.fillStyle),box:box([at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])])});});
  wrap('strokeRect',(c,a)=>{if(c.globalAlpha>.02)log.push({op:'rect',style:String(c.strokeStyle),box:box([at(c,a[0],a[1]),at(c,a[0]+a[2],a[1]+a[3])])});});
  wrap('drawImage',(c,a)=>{const [x,y,w,h]=a.length>5?a.slice(5):[a[1],a[2],a[3]||a[0].width,a[4]||a[0].height];log.push({op:'image',style:'',box:box([at(c,x,y),at(c,x+w,y+h)])});});
  wrap('fillText',(c,a)=>{if(!(c.globalAlpha>.02))return;const m=c.measureText(a[0]);log.push({op:'text',text:String(a[0]),style:String(c.fillStyle),box:box([at(c,a[1]-m.actualBoundingBoxLeft,a[2]-m.actualBoundingBoxAscent),at(c,a[1]+m.actualBoundingBoxRight,a[2]+m.actualBoundingBoxDescent)])});});
  window.__tm_hud=()=>{log=[];__draw();const L=log;log=null;return L;};
}

export async function open(browser,o={}){
  const ctx=await browser.createBrowserContext(),p=await ctx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push('page: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text());});
  let size=o.size||[393,852];
  const view=async(w,h)=>{size=[w,h];await p.setViewport({width:w,height:h,deviceScaleFactor:1,hasTouch:true,isMobile:true});};await view(...size);
  await p.evaluateOnNewDocument(watch);
  const c=await p.createCDPSession();
  // Chrome hands a touch move to the page with the next frame: every touch waits two frames before anything is read.  A hidden page draws no frames.
  const frames=(n=2)=>p.evaluate(n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();document.hidden?r():f();}),n);
  const F=new Map(),pts=()=>[...F].map(([id,q])=>({id,x:q[0],y:q[1]}));
  const send=async(type,list)=>{await c.send('Input.dispatchTouchEvent',{type,touchPoints:list});};
  const hand={F,
    async down(id,x,y,n=2){F.set(id,[x,y]);await send('touchStart',pts());await frames(n);},
    async move(id,x,y,n=2){F.set(id,[x,y]);await send('touchMove',pts());await frames(n);},
    // a drag from where the finger is, `step` px at a time, `n` frames after each
    async drag(id,x,y,step=14,n=2){const [x0,y0]=F.get(id),k=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/step));for(let i=1;i<=k;i++)await hand.move(id,x0+(x-x0)*i/k,y0+(y-y0)*i/k,n);},
    // a finger that never pauses for the page: a move every `ms`, sent without waiting for the one before (as a real screen reports a moving finger)
    async stream(id,x,y,step=30,ms=45){const [x0,y0]=F.get(id),k=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/step)),all=[];for(let i=1;i<=k;i++){F.set(id,[x0+(x-x0)*i/k,y0+(y-y0)*i/k]);all.push(send('touchMove',pts()));await wait(ms);}await Promise.all(all);},
    async up(id,n=2){if(!F.has(id))return;const q=F.get(id);F.delete(id);await send('touchEnd',[{id,x:q[0],y:q[1]}]);await frames(n);},
    async cancel(n=2){F.clear();await send('touchCancel',[]);await frames(n);},
    async all(){for(const id of [...F.keys()])await hand.up(id);},
    async tap(x,y,id=90){await hand.down(id,x,y,1);await hand.up(id,1);await frames(2);} };
  const load=async(hash=SMALL,peace=true)=>{await hand.all().catch(()=>F.clear());await p.goto('about:blank');await p.goto(PAGE+hash,{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true',{timeout:300000,polling:100});await p.evaluate(helpers);if(peace)await p.evaluate(()=>__peace(true));};
  const centre=sel=>p.evaluate(sel=>{if(!__tm_shown(sel))return null;const r=document.querySelector(sel).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},sel);
  const tap=async(sel,id=90)=>{const q=await centre(sel);if(!q)throw new Error('not on screen: '+sel+' '+JSON.stringify(await p.evaluate(()=>({mode:__game.mode,paused:__game.paused}))));await hand.tap(q[0],q[1],id);return q;};
  const S=()=>p.evaluate(()=>__tm_state()),top=()=>p.evaluate(()=>__top());
  // __peace must hold after every start: set it again if not, and say so
  let lostPeace=0;const peace=()=>p.evaluate(()=>{if(__game.peace)return 0;__peace(true);return 1;}).then(v=>lostPeace+=v);
  const start=async(fps=0,hash)=>{fpsNow=fps;await load(hash);await p.evaluate(f=>__tm_fps=f,fps);await tap('#start');await p.waitForFunction('__game.mode==="play"',{timeout:120000,polling:50});await peace();await frames(2);};
  // put the run at s metres of the level; still: the level stands, so that a place on the picture can be measured.
  // It is flown there with __simSkip (no drawing), never jumped: a jump of the level's clock can throw the ship into a rock it never met.  A place behind needs a new flight.
  let fpsNow=0;const at=async(s,still)=>{if(await p.evaluate(s=>__terrain.TS()>s+2,s))await start(fpsNow);
    await p.evaluate(s=>{const G=__game,f=G.hero.fire,h=[G.hull,G.hullMax];G.paused=true;G.spd=1;G.hullMax=G.hull=999;let i=0;while(__terrain.TS()<s-1&&i++<20000&&G.mode==='play'&&G.hero.alive)__simSkip(Math.min(1/60,(s-__terrain.TS())/125)-1e-9);[G.hull,G.hullMax]=h;G.hero.fire=f>100?f:G.hero.fire;},s);
    const ok=await p.evaluate(still=>{const G=__game;G.spd=still?0:1;G.paused=false;return G.hero.alive&&G.mode==='play';},still);if(!ok)throw new Error('the ship was lost on the way to '+s+' m');await frames(3);};
  // wait until `sec` of game time have passed in the page's own loop
  const play=async sec=>{const t=await p.evaluate(()=>__game.t);await p.waitForFunction((t)=>__game.t>=t||__game.mode!=='play'||__game.paused,{timeout:600000,polling:50},t+sec);};
  let other=null;const hide=async()=>{other=await ctx.newPage();await other.goto('about:blank');await other.bringToFront();await wait(400);},show=async()=>{await p.bringToFront();if(other){await other.close();other=null;}await wait(400);};
  return {p,c,ctx,errs,view,frames,hand,load,start,at,play,centre,tap,S,top,hide,show,peace,get size(){return size;},get lostPeace(){return lostPeace;}};
}
