import puppeteer from 'puppeteer-core';
import fs from 'fs';
const N=+process.argv[2]||96, fps=24, dir=process.env.FILM_DIR||'/home/claude/work/out/film';
fs.mkdirSync(dir,{recursive:true});
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();
p.on('pageerror',e=>console.log('[pageerror]',e.message));
const pg=process.env.PAGE||new URL('./photoreal/index.html',import.meta.url).href;
await p.goto(/^(file|https?):/.test(pg)?pg:'file://'+pg);
await p.waitForFunction('window.__ready===true',{timeout:60000});
await p.evaluate(()=>window.__simInit());
// SIM_SKIP fast-forwards a game page before filming; SIM_ARGS (JSON) is merged into each frame's arguments
if(process.env.SIM_SKIP)await p.evaluate(s=>window.__simSkip&&window.__simSkip(s),+process.env.SIM_SKIP);
const extra=JSON.parse(process.env.SIM_ARGS||'{}');
const t=Date.now();
for(let i=0;i<N;i++){
  const url=await p.evaluate(async(a)=>{try{return await window.__simFrame(a);}catch(e){return 'ERR '+e.message;}},{look:0,w:540,h:1170,ss:2,exposure:0.62,dt:1/fps,period:N/fps,tile:1300,...extra});
  if(url.startsWith('ERR')){console.log(url);break;}
  fs.writeFileSync(`${dir}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(url.split(',')[1],'base64'));
  if(i%12===0)console.log('frame',i,(Date.now()-t)/1000);
}
await b.close();
