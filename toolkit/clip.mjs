// Film a playable page for a few seconds of game time, frame by frame, for a short clip of a move or a fight.
// usage: PAGE=<index.html> OUT=<dir> [W=390 H=844 SCALE=1 FPS=30] [NOHUD=1] [SETUP=<file.js>] [EACH=<file.js>] node clip.mjs <start s> <length s>
// The level is fast-forwarded on its autopilot to <start>, SETUP (the body of a function, run once in the page) can then stage
// the scene, and EACH (run in the page before every frame; return a short value to have it printed) can steer it.
// Saves f_0000.jpg ... in OUT.  Then:  ffmpeg -y -framerate 30 -i OUT/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 clip.mp4
// The page must expose window.__simInit, __simFrame and __simSkip.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const start=+(process.argv[2]||0),len=+(process.argv[3]||3),W=+(process.env.W||390),H=+(process.env.H||844),S=+(process.env.SCALE||1),FPS=+(process.env.FPS||30),out=process.env.OUT||'.';
const rd=f=>f?fs.readFileSync(f,'utf8'):'';const setup=rd(process.env.SETUP),each=rd(process.env.EACH);
fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:W,height:H,deviceScaleFactor:1});
p.on('pageerror',e=>console.log('[pageerror]',e.message));
const pg=process.env.PAGE;await p.goto((/^(file|https?):/.test(pg)?pg:'file://'+pg)+'#film');
await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.evaluate(()=>window.__simInit());
if(start>0.02)await p.evaluate(s=>window.__simSkip(s),start);
if(setup)await p.evaluate(src=>{new Function(src)();},setup);
const N=Math.round(len*FPS),t0=Date.now();
for(let i=0;i<N;i++){
  const r=await p.evaluate(async(a,src)=>{try{const note=src?new Function(src)():undefined;return {url:await window.__simFrame(a),note};}catch(e){return {url:'ERR '+e.message+' '+(e.stack||'').slice(0,300)};}},
    {w:W,h:H,dt:1/FPS,sub:Math.max(1,Math.round(60/FPS)),scale:S,nohud:!!process.env.NOHUD},each);
  if(r.url.startsWith('ERR')){console.log(i,r.url);break;}
  fs.writeFileSync(`${out}/f_${String(i).padStart(4,'0')}.jpg`,Buffer.from(r.url.split(',')[1],'base64'));
  if(r.note!==undefined&&r.note!==null)console.log(i,(i/FPS).toFixed(2),JSON.stringify(r.note));
}
console.log('frames',N,'in',((Date.now()-t0)/1000).toFixed(0)+'s');
await b.close();
