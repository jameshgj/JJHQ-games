// Stills of a playable page at exact game times, flown by its seeded autopilot: for judging a move frame by frame
// (a filmstrip) or for grabbing clean frames to paint mock-ups over.
// usage: PAGE=<index.html> OUT=<dir> [W=390 H=844 SCALE=1] [NOHUD=1] node strip.mjs "12.6:15:0.1"     a still every 0.1 s from 12.6 s to 15 s
//        PAGE=<index.html> OUT=<dir> node strip.mjs "9,23.5,67"                                         stills at those times
// Saves f_<time>.jpg and prints the game state at each. The page must expose window.__simInit, __simFrame and __simSkip.
// Time between stills is fast-forwarded without drawing, so a still late in the level costs seconds, not minutes.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const arg=process.argv[2]||'5',W=+(process.env.W||390),H=+(process.env.H||844),S=+(process.env.SCALE||1),out=process.env.OUT||'.';
let times=[];
if(arg.includes(':')){const [a,b,c]=arg.split(':').map(Number);for(let t=a;t<=b+1e-6;t+=c)times.push(+t.toFixed(3));}else times=arg.split(',').map(Number);
fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();await p.setViewport({width:W,height:H,deviceScaleFactor:1});
p.on('pageerror',e=>console.log('[pageerror]',e.message));
const pg=process.env.PAGE;await p.goto((/^(file|https?):/.test(pg)?pg:'file://'+pg)+'#film');
await p.waitForFunction('window.__ready===true',{timeout:120000});
await p.evaluate(()=>window.__simInit());
const frame=dt=>p.evaluate(async a=>{try{return await window.__simFrame(a);}catch(e){return 'ERR '+e.message+' '+(e.stack||'').slice(0,300);}},{w:W,h:H,dt,sub:Math.max(1,Math.round(dt*60)),scale:S,nohud:!!process.env.NOHUD});
let now=0;
for(const t of times){
  const gap=t-now-0.2;if(gap>0.02){now=await p.evaluate(s=>window.__simSkip(s),gap);}
  const dt=Math.max(t-now,1e-4),url=await frame(dt);now=t;
  if(url.startsWith('ERR')){console.log(t,url);break;}
  fs.writeFileSync(`${out}/f_${t.toFixed(2).padStart(6,'0')}.jpg`,Buffer.from(url.split(',')[1],'base64'));
  const st=await p.evaluate(()=>{const G=window.__game,b=G.boss;return {t:+G.t.toFixed(2),mode:G.mode,score:G.score,hull:G.hull,shield:G.shield,en:G.en.length,es:G.es.length,boss:b?{hp:b.hp,ph:b.ph,act:b.act&&b.act.k,y:+b.y.toFixed(0),z:+b.z.toFixed(0)}:null,alive:G.hero.alive};});
  console.log(JSON.stringify(st));
}
await b.close();
