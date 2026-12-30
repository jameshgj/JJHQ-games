// Can a person's thumb bring down a weaving scout?  thumb_pilot.js chases one scout at a time for three seconds of fire; printed with the aim help on and off.
// usage: node peregrine/tests/aim_test.mjs      (exit code 1 on failure)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE);await p.waitForFunction('window.__ready===true',{timeout:120000});await p.evaluate(fs.readFileSync(path.join(here,'thumb_pilot.js'),'utf8'));
const run=(help,k,nw)=>p.evaluate((help,k,nw)=>{ const G=__game,h=G.hero,T=__terrain,F=__foes,out=[];
  for(let n=0;n<12;n++){ __fly(0,false,20+n);F.FOE3.help=help;G.encI=99;G.fo.length=0;const s0=[3560,4150,4400,4640][n%4];G.scroll=G.s0+s0;const c=T.canyonAt(s0);h.x=h.tx=h.sx=c.c+(n%3-1)*8;h.a=h.ta=h.sa=24;h.vx=h.va=0;G.inv=99;
    F.flight('pass');const e=G.fo[n%3];G.fo.length=0;G.fo.push(e);const g=T.relief(c.c,s0);Object.assign(e,{x:h.x+(n%2?14:-14),s:s0+48,z:g+34,v:[0,100,0],u:[0,0,1],st:'jink',t:0,jt:.45,sg:n%2?1:-1,X:null,plan:0});G.cap=null;
    const P=__pilot(100+n,{k,nw});let fired=0,at=null,f0=null,lean=0;for(let i=0;i<60*4.2&&at===null;i++){ if(!G.fo.includes(e)){at=i/60;break;}P.step();if(f0===null&&i>=24)f0=G.fired;G.firing=i>=24;h.alive=true;G.inv=9;e.gone=0;__simSkip(1/60);if(i>=24&&i<204){fired=G.fired-f0;}if(i===203&&e.hp>0)break; }
    out.push({hit:(10-Math.max(0,e.hp)),fired,down:at===null?null:+(at-.4).toFixed(1)}); }
  return out; },help,k,nw);
const sum=(n,o)=>{const f=o.reduce((a,x)=>a+x.fired,0),h=o.reduce((a,x)=>a+x.hit,0),d=o.filter(x=>x.down!==null&&x.down<=3.05);const r={help:n,bolts:f,hitRate:+(h/f).toFixed(3),downIn3s:d.length+' of '+o.length,seconds:o.map(x=>x.down)};console.log(JSON.stringify(r));return {rate:h/f,down:d.length,n:o.length};};
let ok=true;if(process.env.SWEEP)for(const nw of [0,.2,.4])for(const k of [2,4,7,11]){console.log('k',k,'nose',nw);sum(0,await run(0,k,nw));}
const off=sum('off',await run(0)),on=sum('on',await run(1));if(on.down<9||off.down>on.down||errs.length)ok=false;
console.log(ok?'PASS with the help a thumb brings down a weaving scout in about three seconds':'FAIL',errs.slice(0,3));await b.close();process.exit(ok?0:1);
