// How steady the chase view is under a person's thumb, not a script's.  Human-like thumb traces arrive as pointer events at 60 or 120 a second with
// irregular timing, over regular and irregular frames; the ship's and the camera's movements are measured frame to frame.
// usage: node peregrine/tests/feel_test.mjs      (PAGE=<index.html> to test another copy; REPORT=1 prints the table and never fails; exit code 1 when a pass mark is missed)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE);await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.evaluate(()=>{
  const G=__game,h=G.hero,cv=document.getElementById('gl'),T=__terrain,C=__scene.cam,D=Math.PI/180;__engine.frame=()=>{};const kept=[...T.ROCKS.near];window.__rocksBack=()=>{T.ROCKS.near.clear();for(const [k,v] of kept)T.ROCKS.near.set(k,v);};      // some cases below take the loose rock away; those that need it put it back
                          // nothing is drawn: only the game, the camera and the HUD run
  const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const ramp=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);},lin=(t,a,b,w=.35)=>{const u=Math.max(0,Math.min(b-a,t-a)),L=b-a,s=v=>v<w?v*v/(2*w):v-w/2;return (u<L-w?s(u):L-w-Math.max(0,s(L-u))+(0))/(L-w);};   // lin: constant speed with soft ends
  // the intended path in pixels: [across, up], and when the thumb is down
  const PLAN={ mixed:{T:20,at:t=>[60*lin(t,3,6)-55*ramp(t,8,8.35)-70*lin(t,14.8,17.8),45*ramp(t,10.4,10.8)-45*ramp(t,11.3,11.7)],up:[[13.4,14.2]],rest:[[1.2,3],[7.2,8],[9.8,10.4],[13,13.4],[18.9,20]],steady:[[4.1,5.6],[15.9,17.4]]},
    canyon:{T:13.4,at:t=>[45*lin(t,3,6)-45*ramp(t,8,8.35),-40*ramp(t,.1,1)],up:[],rest:[[2,3],[7.2,8],[9.8,13]],steady:[[4.1,5.6]]},                                                   // the guns are firing (a finger is down), and when they take a slab off a block the game shakes the picture on purpose: frames with a meant shake are left out below
    low:{T:20,at:t=>[60*lin(t,3,6)-55*ramp(t,8,8.35)-70*lin(t,14.8,17.8),0],up:[[13.4,14.2]],rest:[[1.2,3],[7.2,8],[9.8,13.4],[18.9,20]],steady:[[4.1,5.6],[15.9,17.4]]},
    flick:{T:3,at:t=>[150*ramp(t,.5,.65),0],up:[],rest:[],steady:[]} };
  const proj=(x,y,z)=>{const cp=Math.cos(C.pitch*D),sp=Math.sin(C.pitch*D),cr=Math.cos(C.roll*D),sr=Math.sin(C.roll*D),f=422/Math.tan(C.fov*D/2),w=(C.yaw||0)*D,p=x-(C.x||0),q=y-C.y,a=p*Math.cos(w)-q*Math.sin(w),b=p*Math.sin(w)+q*Math.cos(w),c=z-C.h,F=b*cp+c*sp,u=-b*sp+c*cp;return [195+f*(a*cr+u*sr)/F,422-f*(u*cr-a*sr)/F,F];};window.__proj=proj;
  window.__feel=async o=>{ const P=PLAN[o.plan],r=rng(o.seed||7),q=rng(99),ev=[],fr=[];
    // thumb: the plan, a tremor of a pixel or two at 8 to 12 Hz that comes and goes, and a slow creep; coordinates as the screen reports them
    const ph=[0,1,2,3,4,5].map(()=>q()*6.28),amp=o.tremor==null?1:o.tremor,tr=(t,k)=>amp*(.75+.45*Math.sin(t*1.3+ph[k]))*(.8*Math.sin(6.283*8.7*t+ph[k+1])+.6*Math.sin(6.283*11.3*t+ph[k+2]))+amp*.8*Math.sin(t*.9+ph[k+3]),step=o.hz>90?1/3:1,rd=v=>Math.round(v/step)*step;
    let t=.02;const off=t=>P.up.some(u=>t>=u[0]&&t<u[1]);ev.push([t,'pointerdown']);let was=false;
    while(t<P.T){ t+=1/o.hz*(1+(r()-.5)*.7);const u=off(t);if(u&&!was)ev.push([t,'pointerup']);else if(!u&&was)ev.push([t,'pointerdown']);else if(!u)ev.push([t,'pointermove']);was=u; }
    t=0;while(t<P.T){ const d=o.fps?1/o.fps:[.016,.016,.025,.033][(r()*4)|0];t+=d;fr.push([t,d]); }
    __fly(0);G.encI=99;/* no enemies: a hit shakes the picture on purpose */G.auto=false;G.firing=false;if(o.rock)__rocksBack();else T.ROCKS.near.clear();G.scroll=G.s0+(o.s||20);h.x=h.tx=T.canyonAt(T.TS()).D>.2?T.canyonAt(T.TS()).c:0;h.a=h.ta=o.a||30;if(h.sx!==undefined)h.sx=h.x;if(h.sa!==undefined)h.sa=h.a;h.vx=h.va=0;for(let i=0;i<40;i++){G.scroll-=1.2;await __simFrame({w:390,h:844,dt:1/60,sub:1,scale:.1});}
    const out=[];let i=0,home=[210,560],base=[0,0];
    for(const [t,d] of fr){ for(;i<ev.length&&ev[i][0]<=t;i++){ const [et,ty]=ev[i],w=P.at(et);if(ty==='pointerdown'&&et>.1){home=[150,600];base=w;}
        const X=rd(home[0]+w[0]-base[0]+tr(et,0)),Y=rd(home[1]-w[1]+base[1]+tr(et,2));G.paused=false;cv.dispatchEvent(new PointerEvent(ty,{pointerId:5,pointerType:'touch',clientX:X,clientY:Y,bubbles:true,cancelable:true}));G.paused=true; }
      await __simFrame({w:390,h:844,dt:d,sub:1,scale:.1});if(!h.alive)break;const m=__ship.pose(),s=proj(m.x,m.y,m.z),hw=(C.yaw||0)*D,hz=proj((C.x||0)+1e7*Math.sin(hw),C.y+1e7*Math.cos(hw),C.h);
      out.push([t,d,h.x,h.a,m.roll,m.pitch,m.yaw,C.roll,C.pitch,C.x,C.h,s[0],s[1],hz[1],m.z,m.z-T.floorH(h.x,T.TS()),C.yaw||0,G.shake||0]); }
    return {out,rest:P.rest,steady:P.steady,alive:h.alive,dmg:Object.values(G.parts).some(v=>v)&&G.parts}; }; });
const run=o=>p.evaluate(o=>window.__feel(o),o);
const rate=(r,win,c,ch=1)=>{const v=[];for(let i=1;i<r.out.length;i++){const a=r.out[i-1],q=r.out[i];if(win.some(w=>a[0]>=w[0]&&q[0]<=w[1])&&!(a[17]>0||q[17]>0))v.push(Math.abs(q[c]-a[c])/q[1]);}return v;};
const jump=(r,win,c)=>{const v=[];for(let i=2;i<r.out.length;i++){const a=r.out[i-2],m=r.out[i-1],q=r.out[i];if(win.some(w=>a[0]>=w[0]&&q[0]<=w[1])&&!(a[17]>0||m[17]>0||q[17]>0))v.push(Math.abs(q[c]-m[c]-(m[c]-a[c])*q[1]/m[1]));}return v;};     // against where it was heading, so uneven frames are not counted as jumps
const rms=v=>Math.sqrt(v.reduce((a,x)=>a+x*x,0)/Math.max(1,v.length)),max=v=>v.reduce((a,x)=>Math.max(a,x),0),f=(v,n=2)=>v.toFixed(n).padStart(6);
const at=(r,t)=>{const o=r.out;let i=o.findIndex(q=>q[0]>=t);if(i<1)i=1;const a=o[i-1],q=o[i],u=(t-a[0])/(q[0]-a[0]);return [a[2]+(q[2]-a[2])*u,a[3]+(q[3]-a[3])*u];};
let ok=true;const fail=[],mark=(n,v,lim)=>{const good=v<=lim;if(!good){ok=false;fail.push(n+' '+v.toFixed(2)+' > '+lim);}return good;};
console.log('degrees a second, rms/worst.  px: worst jump from frame to frame.  drift: furthest from the 60-frame run, metres');
console.log('thumb frames | REST  roll          pitch         yaw           horizon roll  ship px  horizon px | STEADY roll    horizon roll  ship px | drift');
const W={},keep=(k,v)=>{W[k]=Math.max(W[k]||0,v);};
const CASES=[];for(const hz of [60,120])for(const fps of [60,120,30,0])CASES.push({hz,fps});for(const [hz,fps] of [[120,60],[120,0]])CASES.push({hz,fps,rock:1,s:1240,a:22,plan:'canyon'});
for(const [hz,fps] of [[120,60],[60,30],[120,0]])CASES.push({hz,fps,a:5,low:1,plan:'low'});                    // and at cruising height, 5 m, where the lumps of the ground are close
const ref={};
for(const c of CASES){ const r=await run({plan:'mixed',...c});if(!r.alive||r.dmg){console.log('ship hit something',c,r.dmg);ok=false;fail.push('ship hit something');}
  const R=r.rest,S=r.steady,v=[4,5,6,7].map(k=>rate(r,R,k)),st=[4,7].map(k=>rate(r,S,k)),tw=rate(r,R,16),px=Math.max(max(jump(r,R,11)),max(jump(r,R,12))),hp=max(jump(r,R,13)),spx=Math.max(max(jump(r,S,11)),max(jump(r,S,12)));
  let drift=0;const key=c.hz+(c.rock?'r':c.low?'l':'');if(c.fps===60)ref[key]=r;else if(ref[key])for(let t=.5;t<r.out.at(-1)[0]-.3;t+=.1){const a=at(ref[key],t),q=at(r,t);drift=Math.max(drift,Math.hypot(a[0]-q[0],a[1]-q[1]));}
  console.log(`${String(c.hz).padStart(4)}  ${String(c.fps||'mixed').padStart(5)}${c.rock?'*':c.low?'_':' '} |     `+v.map(x=>f(rms(x))+'/'+f(max(x),1)).join(' ')+`  ${f(px)}   ${f(hp)}    |      ${f(rms(st[0]))}/${f(max(st[0]),1)} ${f(rms(st[1]))}/${f(max(st[1]),1)} ${f(spx)}  | ${f(drift)}`);
  ['roll','pitch','yaw','horizon'].forEach((n,i)=>{keep('rest '+n+' rms',rms(v[i]));keep('rest '+n+' worst',max(v[i]));});keep('rest turn rms',rms(tw));keep('rest turn worst',max(tw));keep('turn jerk',max(jump(r,[[.6,99]],16)));keep('rest ship px',px);keep('rest horizon px',hp);keep('steady roll rms',rms(st[0]));keep('steady horizon rms',rms(st[1]));keep('steady ship px',spx);keep('drift m',drift);const rf=r.out.filter(q=>R.some(w=>q[0]>=w[0]&&q[0]<=w[1]));keep('rest frames left out',rf.filter(q=>q[17]>0).length/Math.max(1,rf.length)); }
console.log('* past the walls and blocks of the real canyon.   _ at cruising height');
const arrive=async c=>{const r=await run({plan:'flick',tremor:0,...c}),x0=at(r,.45)[0],x1=at(r,2.95)[0],t=k=>r.out.find(q=>q[0]>.5&&(q[2]-x0)/(x1-x0)>=k)[0]-.5;return {metres:+(x1-x0).toFixed(1),'first 10%':+t(.1).toFixed(3),half:+t(.5).toFixed(3),'90%':+t(.9).toFixed(3),peakBank:Math.round(max(r.out.map(q=>Math.abs(q[4])))),peakRollRate:Math.round(max(rate(r,[[0,3]],4))),overshoot:+(max(r.out.map(q=>q[2]))-x1).toFixed(2)};};
const F={};for(const fps of [60,120,30])F[fps]=await arrive({hz:120,fps});console.log('a flick of 150 px in 0.15 s, seconds to arrive',JSON.stringify(F));
// pass marks.  A resting thumb: ship and horizon still to about a degree a second, nothing on the screen jumping by a visible amount (a third of a pixel at phone size)
for(const n of ['roll','pitch','yaw'])mark('rest '+n+' rms',W['rest '+n+' rms'],1);mark('rest horizon rms',W['rest horizon rms'],.3);for(const n of ['roll','pitch','yaw'])mark('rest '+n+' worst',W['rest '+n+' worst'],3);mark('rest horizon worst',W['rest horizon worst'],1);
mark('rest turn worst',W['rest turn worst'],6);mark('turn jerk',W['turn jerk'],.05);mark('rest ship px',W['rest ship px'],.35);        // the camera's own turning is meant, so its speed may be a few degrees a second, but it never twitches
mark('rest horizon px',W['rest horizon px'],.35);mark('steady roll rms',W['steady roll rms'],3);mark('steady horizon rms',W['steady horizon rms'],1);mark('steady ship px',W['steady ship px'],.5);mark('drift m',W['drift m'],1);mark('rest frames left out',W['rest frames left out'],.1);   // a shake the game means (the guns take a slab off a block, a hit) is not unsteady flying: those frames are left out of the marks, and they must stay few
for(const k in F){mark('flick 90% s',F[k]['90%'],1);mark('flick 10% s',F[k]['first 10%'],.3);mark('flick overshoot',F[k].overshoot,1.2);}
// the ground: a thumb eased down over 4 s and then held still never sinks into it, a dive that is meant still touches it, and the warning comes first
const say=(n,good,x)=>{console.log((good?'ok   ':'MISS ')+n+' '+JSON.stringify(x));if(!good){ok=false;fail.push(n);}};
const low=await p.evaluate(()=>{const G=__game,h=G.hero,T=__terrain,go=(x,s,a)=>{__fly(0);G.encI=99;G.auto=false;T.ROCKS.near.clear();G.scroll=G.s0+s;h.x=h.tx=x;h.a=h.ta=a;h.vx=h.va=0;},o={still:[],dive:[]};
  for(const x of [-30,-10,10,30]){ go(x,20,9);G.dmgWhy=null;let min=99,mean=0,n=0,pull=0,worst=0,pp=0;for(let i=0;i<60*12&&h.alive;i++){if(i<240)h.ta=9-7.5*i/240;__simSkip(1/60);if(i>30){min=Math.min(min,h.z-.6-T.floorH(h.x,T.TS()));mean+=h.gap;n++;if(G.dmg)G.dmgWhy=G.dmg.why;if(h.pull>0)pull++;worst=Math.max(worst,Math.abs(h.pitch-pp)*60);}pp=h.pitch;}o.still.push({x,min:+min.toFixed(2),mean:+(mean/n).toFixed(1),hull:G.hull,why:G.dmgWhy||null,alive:h.alive,pull,pitchRate:Math.round(worst)}); }
  for(const s of [40,220,480]){ go(0,s,18);let warn=null,hit=null;for(let i=0;i<60*4&&h.alive&&hit===null;i++){h.ta=h.a-10;__simSkip(1/60);if(warn===null&&h.pull>0)warn=G.t;if(G.parts.H||!h.alive)hit=G.t;}o.dive.push({s,hit:hit!==null,warned:hit&&warn?+(hit-warn).toFixed(2):null}); }
  o.dust=[14,9,7,4,2].map(g=>{go(0,300,20);let v=0;for(let i=0;i<30;i++){h.a=h.ta=T.floorH(h.x,T.TS())+.6+g-(h.z-h.a);h.va=0;__simSkip(1/60);v=G.du.length;}return [g,v];});return o;});
say('thumb held still low down for 8 s: never touches, no false warning',low.still.every(q=>q.alive&&q.hull===4&&q.min>.5&&q.pull<30),low.still);say('a dive that is meant touches, warned at least half a second before',low.dive.every(q=>q.hit&&q.warned>=.5),low.dive);say('dust: none at 14 m, a trail at 7 and at cruising height, twice as thick at 2',low.dust[0][1]===0&&low.dust[2][1]>0&&low.dust[3][1]>low.dust[2][1]&&low.dust[4][1]>2*low.dust[2][1],low.dust);
// the whole level, by the autopilot, by four players who throw the ship about close to the rock and by a human-like thumb at cruising height, at 60, 30 and 17 frames a second, enemies on; then the same in the
// mock-up of the taller, closer canyon, enemies off (their paths are not cleared there).  Every point of the ship's outline stays inside the screen with the camera's margin, in every frame, also just after a
// crash; and rock hides the ship from the camera as little as can be.
await p.evaluate(fs.readFileSync(path.join(here,'thumb_pilot.js'),'utf8'));
const level=o=>p.evaluate(({who,fps,canyon})=>{const G=__game,h=G.hero,T=__terrain,C=__scene.cam,D=1/fps,K=60/fps;__rocksBack();__canyon(canyon);__fly(0,true,fps);if(canyon)G.encI=99;G.auto=who==='autopilot';G.edge=0;const TP=who==='thumb'?__pilot(77):null;
    let edge=99,worst=null,up=99,hid=0,n=0,yaw=0,down=0,far=0,near=99,q=9,run=0,longest=0,lost=0,wide=0,under=0,low=0,late=0,pop=0,pt=0,swim=0,lx=null;const rnd=()=>{q=q*16807%2147483647;return q/2147483647;};let tx=0,ta=24,nx=0;
    for(let i=0;i<80*60&&G.mode==='play';i+=K){ const s=T.TS(),c=T.canyonAt(s+60);G.inv=9;h.invH=h.invE=h.invL=h.invR=9;if(!h.alive){lost++;h.alive=true;G.hull=4;G.spd=1;G.endT=0;h.a=h.ta=60;h.va=h.vx=0;lx=null;}              // whoever hits rock is put back above it, and measured from the next frame on
      if(TP){for(late+=K;late>=1;late--)TP.step();}
      else if(who!=='autopilot'){ if(i>=nx){nx=i+(who==='slalom'?70:who==='right wall'?160:35+60*rnd());tx=who==='slalom'?(tx>0?-1:1)*22:who==='right wall'?30+14*rnd():-38+76*rnd();ta=who==='low and wild'?3+30*rnd():5+16*rnd();G.edge=who==='low and wild'&&rnd()<.2?(rnd()<.5?-1:1):0;}
        let X=c.D>.2?c.c+tx:tx;if(who==='round the blocks'){const k=T.STACKS.find(k=>!k[5]&&k[7]!==undefined&&k[0]>s-60&&k[0]<s+320);X=k?k[7]:c.c;ta=14;}let clear=X,bad=1;for(let k=0;k<40&&bad;k++){clear=X+(k&1?1:-1)*Math.ceil(k/2)*4;bad=0;for(const e of [-9,0,9])for(let y=-10;y<=(who==='round the blocks'?115:150);y+=5)if(T.trkH(clear+e,s+y)>1.5&&T.floorH(clear+e,s+y)>h.z-4){bad=1;break;}}h.tx=clear;h.ta=bad?h.a+16:ta;if(bad)G.edge=0; }
      __simSkip(D/2,D);__draw();if(!h.alive)continue;n++;yaw=Math.max(yaw,Math.abs(C.yaw||0));down=Math.max(down,-C.pitch);wide=Math.max(wide,C.fov);const d=Math.hypot(C.x-h.x,C.y);far=Math.max(far,d);near=Math.min(near,d);
      let l=99;for(const p of __ship.points()){ const a=__proj(p[1],p[2],p[3]),m=a[2]<2?-99:Math.min(a[0],390-a[0]),v=a[2]<2?-99:Math.min(a[1],844-a[1]);l=Math.min(l,m);up=Math.min(up,v);if(m<edge){edge=m;worst=[Math.round(T.TS()),p[0],Math.round(h.roll),+d.toFixed(1),Math.round(C.fov)];} }
      low=Math.max(low,h.gap<7?1:0);under=Math.max(under,T.floorH(C.x,T.TS()+C.y)-C.h);if(lx!==null){pop=Math.max(pop,Math.abs((C.h-h.z)-lx[0])/D);swim=Math.max(swim,Math.abs(C.x-h.x-lx[1])/D);}lx=[C.h-h.z,C.x-h.x];
      let b=0;for(let u=.15;u<=1&&!b;u+=.05)if(T.floorH(h.x+(C.x-h.x)*u,T.TS()+C.y*u)>h.z+.3+(C.h-h.z-.3)*u)b=1;hid+=b;run=b?run+1:0;longest=Math.max(longest,run); }
    const r={who,fps,canyon,to:Math.round(T.TS()),crashes:lost,edgePct:+(edge/3.9).toFixed(2),upDownPct:+(up/8.44).toFixed(1),worst,hiddenPct:+(100*hid/n).toFixed(2),longestHidden:+(longest*D).toFixed(2),yaw:+yaw.toFixed(1),steepest:+down.toFixed(1),widest:+wide.toFixed(0),camera:[+near.toFixed(1),+far.toFixed(1)],underground:+under.toFixed(2),riseFall:Math.round(pop),aside:Math.round(swim)};__canyon(0);if(TP)G.edge=0;return r;},o);
if(process.env.FAST){console.log(fail);console.log(JSON.stringify(W));await b.close();process.exit(0);}
const LV=[];for(const canyon of [0,2])for(const fps of [60,30,17])for(const who of ['autopilot','thumb','slalom','right wall','low and wild','round the blocks']){const q=await level({who,fps,canyon});LV.push(q);console.log(JSON.stringify(q));}
const L0=LV.filter(q=>!q.canyon),each=(k,L=LV)=>L.map(q=>q[k]);
say('the whole ship on the screen with 5% to spare each side, every frame, whoever flies, 60, 30 and 17 frames a second, both canyons',LV.every(q=>q.edgePct>=4.9&&q.upDownPct>=5&&q.to>5400),{edge:each('edgePct'),upDown:each('upDownPct')});
say('and it was tested against real rock: the camera had to close in or rise',LV.some(q=>q.camera[0]<22),each('camera').map(q=>q[0]));say('the camera itself is never in the ground',LV.every(q=>q.underground<.3),each('underground'));
say('turns into the bends, 12 degrees at most',LV.every(q=>q.yaw<=12.01)&&LV[0].yaw>6,each('yaw'));say('rock hides the ship for under half a second at a time',LV.every(q=>q.longestHidden<.5),each('longestHidden'));
if(errs.length){ok=false;fail.push(errs[0]);}
console.log('worst of all cases',JSON.stringify(Object.fromEntries(Object.entries(W).map(([k,v])=>[k,+v.toFixed(2)]))));console.log(ok?'PASS all marks':'FAIL '+fail.join('; '));
await b.close();process.exit(ok||process.env.REPORT?0:1);
