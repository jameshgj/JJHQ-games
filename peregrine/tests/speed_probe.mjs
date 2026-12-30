// How fast the picture goes.  The camera is flown over the whole level at cruising height, one finger's worth of stillness, nothing drawn, and the ground is followed through the camera's own numbers.
// (a) flow: px/s, at 390x844, of ground points as they cross the lines 60% and 85% of the way down, straight behind the ship's line and a quarter of the width to each side (median, and tenth to ninetieth part)
// (b) edges: separate things at least 8 px wide that cross the line 75% down, each second: stones and blocks (ROCKS.list), and craters where the page has them; the longest time with none
// (c) eye height over the ground, and speed over eye height
// usage: node peregrine/tests/speed_probe.mjs      (PAGE=<index.html>, HASH=#view=R4)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});p.on('pageerror',e=>console.log('[pageerror]',e.message));
await p.goto('file://'+PAGE+(process.env.HASH||''));await p.waitForFunction('window.__ready===true',{timeout:300000});
console.log((process.env.HASH||'(default view)')+' '+PAGE);
const r=await p.evaluate(()=>{ const G=__game,h=G.hero,T=__terrain,C=__scene.cam,D=Math.PI/180,W=390,H=844,dt=1/60;__fly(0,false);G.auto=false;const flow={},edges=[],eye=[],v=[];let lastS=null,none=0,worst=0,since=0,t=0;
  const med=(a,q)=>{a.sort((x,y)=>x-y);return a.length?+a[Math.min(a.length-1,a.length*q|0)].toFixed(0):null;};
  const cam=()=>({x:C.x,s:T.TS()+C.y,h:C.h,p:C.pitch*D,w:(C.yaw||0)*D,r:C.roll*D,f:(H/2)/Math.tan(C.fov*D/2)});
  const proj=(c,x,s,z)=>{const a0=x-c.x,b0=s-c.s,a=a0*Math.cos(c.w)-b0*Math.sin(c.w),b=a0*Math.sin(c.w)+b0*Math.cos(c.w),d=z-c.h,F=b*Math.cos(c.p)+d*Math.sin(c.p),u=-b*Math.sin(c.p)+d*Math.cos(c.p),R=Math.cos(c.r),S=Math.sin(c.r);return F<1?null:[W/2+c.f*(a*R+u*S)/F,H/2-c.f*(u*R-a*S)/F,F];};
  // the ground point behind a place in the picture: march down the ray
  const ray=(c,X,Y)=>{const a=(X-W/2)/c.f,u=(H/2-Y)/c.f,cr=Math.cos(c.r),sr=Math.sin(c.r),a2=a*cr-u*sr,u2=a*sr+u*cr,fw=Math.cos(c.p)-u2*Math.sin(c.p),up=Math.sin(c.p)+u2*Math.cos(c.p),dx=a2*Math.cos(c.w)+fw*Math.sin(c.w),ds=-a2*Math.sin(c.w)+fw*Math.cos(c.w);if(up>-.01)return null;for(let k=1;k<400;k+=.5+k*.01){const x=c.x+dx*k,s=c.s+ds*k,z=c.h+up*k;if(z<=T.floorH(x,s))return [x,s,T.floorH(x,s)];}return null;};
  const things=T.ROCKS.list.filter(q=>!q.wall).map(q=>({x:q.x,s:q.s,z:null,w:q.size*.8,q}));if(T.pit){for(let s=12;s<8100;s+=2)for(let x=-60;x<=60;x+=2){const q=T.canyonAt(s),X=q.c+x;if(q.D>.5&&Math.abs(x)>q.w-8)continue;const c=T.pit(X,s);if(c<-1.2&&c<=T.pit(X+2,s)&&c<=T.pit(X-2,s)&&c<=T.pit(X,s+2)&&c<=T.pit(X,s-2))things.push({x:X,s,w:9});}}
  things.sort((a,b)=>a.s-b.s);const end=__terrain.TS.length,seen=new Set();let i0=0,frames=0;
  for(let i=0;i<100*60&&G.mode==='play';i++){ G.encI=99;G.fo.length=0;G.inv=9;G.shield=5;for(const k of ['L','R','E','H'])G.parts[k]=0;G.hull=4;const s0=T.TS(),c=T.canyonAt(s0+20).c;h.tx=c;h.ta=5;for(const g of T.GATES)if(s0>g.s-125&&s0<g.s+30)h.tx=g.x+(g.x>c?-26:26);
    const A=cam();__simSkip(dt-1e-7,dt);__aimCam();const B=cam();t+=dt;frames++;if(!h.alive)return {lost:Math.round(T.TS()),why:G.why};if(i<30)continue;
    eye.push(B.h-T.floorH(B.x,B.s));v.push((T.TS()-s0)/dt);
    if(i%4===0)for(const Y of [.6,.85])for(const X of [.25,.5,.75]){const g=ray(A,X*W,Y*H);if(!g)continue;const q=proj(B,...g);if(q)(flow[Y]=flow[Y]||[]).push(Math.hypot(q[0]-X*W,q[1]-Y*H)/dt);}
    let n=0;while(i0<things.length&&things[i0].s<B.s-5)i0++;for(let k=i0;k<things.length&&things[k].s<B.s+160;k++){const o=things[k];if(seen.has(o))continue;if(o.z==null)o.z=T.relief(o.x,o.s);const q=proj(B,o.x,o.s,o.z+(o.q&&o.q.z0||0)*0+(T.groundAt?Math.max(0,T.groundAt(o.x,o.s)):0));if(q&&q[1]>.75*H){seen.add(o);if(q[0]>0&&q[0]<W&&o.w*B.f/q[2]>=8)n++;}}
    edges.push(n);if(n){worst=Math.max(worst,since);since=0;}else since+=dt; }
  const sp=v.reduce((a,b)=>a+b,0)/v.length;return {metres:Math.round(T.TS()),seconds:+t.toFixed(1),speed:+sp.toFixed(0),flow60:[.1,.5,.9].map(q=>med(flow[.6],q)),flow85:[.1,.5,.9].map(q=>med(flow[.85],q)),edgesPerSecond:+(edges.reduce((a,b)=>a+b,0)/edges.length*60).toFixed(1),longestWithNone:+Math.max(worst,since).toFixed(2),eye:[.1,.5,.9].map(q=>med(eye.slice(),q)),speedOverEye:+(sp/med(eye.slice(),.5)).toFixed(1)}; });
console.log(JSON.stringify(r));await b.close();
