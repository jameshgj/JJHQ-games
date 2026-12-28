// Drive a playable page headless: load it, run its seeded autopilot (window.__simInit / __simFrame), save stills at the
// given game times and print the game state. usage: PAGE=<index.html> OUT=<dir> node play.mjs 3,9,18
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const OUT=process.env.OUT||'.';
const times=(process.argv[2]||'3,9,18,28,40,62').split(',').map(Number);
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});
p.on('console',m=>{const t=m.text();if(!/GL Driver/.test(t))console.log('[page]',t);});
p.on('pageerror',e=>console.log('[pageerror]',e.message));
const pg=process.env.PAGE;await p.goto((/^(file|https?):/.test(pg)?pg:'file://'+pg)+'#film');
await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.screenshot({path:OUT+'/g_title.png'});
await p.evaluate(()=>window.__simInit());
let t=0;if(process.env.SIM_SKIP){t=await p.evaluate(s=>window.__simSkip(s),+process.env.SIM_SKIP);}const dt=1/30;const t0=Date.now();
for(const T of times){
  let url='';
  while(t<T){ url=await p.evaluate(async(a)=>{try{return await window.__simFrame(a);}catch(e){return 'ERR '+e.message+' '+e.stack;}},{w:390,h:844,dt,sub:2,scale:1}); t+=dt; if(url.startsWith('ERR')){console.log(url);break;} }
  if(url.startsWith('ERR'))break;
  fs.writeFileSync(`${OUT}/g_${String(T).padStart(2,'0')}.jpg`,Buffer.from(url.split(',')[1],'base64'));
  const st=await p.evaluate(()=>{const G=window.__game;return {t:+G.t.toFixed(1),mode:G.mode,score:G.score,hull:G.hull,en:G.en.length,es:G.es.length,sp:G.sp.length,kills:G.kills,fired:G.fired,landed:G.landed,boss:G.boss?G.boss.hp:null};});
  console.log(JSON.stringify(st),((Date.now()-t0)/1000).toFixed(1)+'s');
}
await b.close();
