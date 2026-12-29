// Saves the level's raw mask textures (t0, t1: 960 x 2080 RGBA) for offline terrain rendering.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();
await p.goto(new URL('./photoreal/index.html',import.meta.url).href);
await p.waitForFunction('window.__ready===true',{timeout:60000});
const out=await p.evaluate(()=>{const L=LevelKit.build();const enc=(a)=>{let s='';const n=a.length;for(let i=0;i<n;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);};
  return {w:L.w,h:L.h,t0:enc(L.t0),t1:enc(L.t1),layout:L.layout};});
fs.writeFileSync(process.argv[2]+'/level_t0.bin',Buffer.from(out.t0,'base64'));fs.writeFileSync(process.argv[2]+'/level_t1.bin',Buffer.from(out.t1,'base64'));
fs.writeFileSync(process.argv[2]+'/level_layout.json',JSON.stringify({w:out.w,h:out.h,layout:out.layout}));console.log('saved',out.w,out.h);
await b.close();
