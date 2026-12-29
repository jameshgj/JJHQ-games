// A posed still from a playable page: start its seeded autopilot, run to a game time, clear the sky, place the
// enemies you list and save one frame. For judging sprite art close to the camera without waiting for a wave.
// usage: PAGE=<index.html> OUT=<still.jpg> [T=2] [W=390 H=844 SCALE=2] [NOHUD=1] node closeup.mjs '[{"type":"dart","x0":-5,"y":70,"amp":0}, ...]'
// The page must expose window.__simInit, __simFrame, __game and __spawn (see peregrine/game/game.js).
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const list=JSON.parse(process.argv[2]||'[]'),T=+(process.env.T||2),W=+(process.env.W||390),H=+(process.env.H||844),S=+(process.env.SCALE||2);
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:W,height:H,deviceScaleFactor:1});
p.on('pageerror',e=>console.log('[pageerror]',e.message));
const pg=process.env.PAGE;await p.goto((/^(file|https?):/.test(pg)?pg:'file://'+pg)+'#film');
await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.evaluate(()=>window.__simInit());
const fr=dt=>p.evaluate(async a=>{try{return await window.__simFrame(a);}catch(e){return 'ERR '+e.message;}},{w:W,h:H,dt,sub:1,scale:S,nohud:!!process.env.NOHUD});
for(let t=0;t<T;t+=1/30)await fr(1/30);
await p.evaluate(l=>{const G=window.__game;G.en.length=0;G.es.length=0;G.sh.length=0;for(const o of l)window.__spawn(Object.assign({kind:'weave',amp:0,hold:1e9,fire:1e9},o));},list);
const url=await fr(0.0001);
if(url.startsWith('ERR'))console.log(url);else fs.writeFileSync(process.env.OUT||'closeup.jpg',Buffer.from(url.split(',')[1],'base64'));
await b.close();
