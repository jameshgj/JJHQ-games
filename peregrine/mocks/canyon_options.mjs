// Stills for the canyon board: the canyon in the build (0) and the deep one (#canyon=deep), the same two moments, the default camera, drawn by the real game.  The mock-up canyons 1 and 2 of 29 December are gone: the deep one replaced them.
// usage: OUT=<dir> node peregrine/mocks/canyon_options.mjs     prints, for each, how much of the picture is sky (rays marched against the rock that is hit), the clear floor in wingspans and how much of the floor is in shadow
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=path.join(here,'../game/index.html'),OUT=process.env.OUT||'.';fs.mkdirSync(OUT,{recursive:true});
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:1200000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:585,height:1266,deviceScaleFactor:1});p.on('pageerror',e=>console.log('[pageerror]',e.message));
await p.goto('file://'+PAGE+'#q=high');await p.waitForFunction('window.__ready===true',{timeout:120000});
for(const n of (process.env.N||'0,deep').split(','))for(const [m,s0,off,a] of [[1,1950,-6,15],[2,3150,-4,15]]){
  const r=await p.evaluate(async(n,s0,off,a)=>{ __canyon(n);__fly(0);const G=__game,h=G.hero,T=__terrain,C=__scene.cam;G.auto=false;G.toastT=0;for(const k of ['earth','edge','rock','slab'])G.told[k]=1;G.encI=99;G.fo.length=0;G.t=20;
    const at=T.canyonAt(s0);G.scroll=G.s0+s0-60;h.x=h.tx=h.sx=at.c+off;h.a=h.ta=h.sa=a;h.vx=h.va=0;for(let i=0;i<50;i++){h.x=h.tx=h.sx=at.c+off;h.vx=0;G.inv=1;G.scroll-=1.2-60/50;__simSkip(1/60);G.scroll-=1.2;}
    G.scroll=G.s0+s0;const url=await __simFrame({w:585,h:1266,dt:1/600,sub:1,scale:1});
    const D=Math.PI/180,cp=Math.cos(C.pitch*D),sp=Math.sin(C.pitch*D),cr=Math.cos(C.roll*D),sr=Math.sin(C.roll*D),yw=(C.yaw||0)*D,f=633/Math.tan(C.fov*D/2);let sky=0,N=0,S=T.TS();const F0=C.pitch,shares=[];for(const dp of [0,-6]){sky=N=0;const cp=Math.cos((F0+dp)*D),sp=Math.sin((F0+dp)*D);
    for(let j=0;j<1266;j+=14)for(let i=0;i<585;i+=14){ const X=(i-292.5)/f,Y=(633-j)/f,u=Y*cr+X*sr,r=X*cr-Y*sr;let d=[r,cp-u*sp,sp+u*cp];const cy=Math.cos(yw),sy=Math.sin(yw);d=[d[0]*cy+d[1]*sy,d[1]*cy-d[0]*sy,d[2]];const l=Math.hypot(...d);N++;let hit=0;
      for(let t=3;t<2600;t*=1.012){t+=.4;const x=C.x+d[0]/l*t,y=C.y+d[1]/l*t,z=C.h+d[2]/l*t;if(z>400)break;if(T.floorH(Math.max(-255,Math.min(255,x)),S+y)>z){hit=1;break;}}if(!hit)sky++; }shares.push(Math.round(100*sky/N)); }
    let wd=[],lit=0,ln=0,top=[];for(let s=1500;s<4300;s+=10){ const c=T.canyonAt(s),z=T.relief(c.c,s)+12;let L=0,R=0;while(L<150&&T.floorH(c.c-L,s)<z)L+=1;while(R<150&&T.floorH(c.c+R,s)<z)R+=1;wd.push(L+R);for(let x=c.c-c.w;x<c.c+c.w;x+=4){ln++;lit+=T.litAt(x,s);}
      for(const q of [-1,1]){let m=0;for(let e=0;e<150;e+=3)m=Math.max(m,T.groundAt(c.c+q*(c.w+e),s));top.push(m);} }
    wd.sort((x,y)=>x-y);top.sort((x,y)=>x-y);return {url,sky:shares[0],skyTilted6:shares[1],cam:[C.x,C.y,C.h,C.pitch,C.roll,C.fov].map(v=>+v.toFixed(1)),alive:h.alive,parts:{...G.parts},spans:+(wd[wd.length>>1]/13.2).toFixed(1),spansTight:+(wd[wd.length*.1|0]/13.2).toFixed(1),wall:+top[top.length>>1].toFixed(0),shadow:+(100-100*lit/ln).toFixed(0),blocks:T.ROCKS.list.length}; },n,s0,off,a);
  fs.writeFileSync(`${OUT}/c${n}_${m}.jpg`,Buffer.from(r.url.split(',')[1],'base64'));delete r.url;console.log(n,m,JSON.stringify(r)); }
await b.close();
