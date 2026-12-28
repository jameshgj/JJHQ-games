// Exports the level's solid/empty grid (2-unit cells) as base64 bits, for game mock-ups.
import puppeteer from 'puppeteer-core';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();
await p.goto(new URL('./photoreal/index.html',import.meta.url).href);
await p.waitForFunction('window.__ready===true',{timeout:60000});
const out=await p.evaluate(()=>{const L=LevelKit.build();const GW=240,GH=520;const bytes=new Uint8Array(GW*GH/8);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){if(L.isSolid(i*2+1,j*2+1)){const k=j*GW+i;bytes[k>>3]|=1<<(k&7);}}
  let s='';for(const v of bytes)s+=String.fromCharCode(v);
  return {b64:btoa(s),stairs:[L.isSolid(250,838),L.isSolid(250,834),L.isSolid(300,820)],water:[L.isSolid(250,870),L.isSolid(250,900)],layout:L.layout};});
console.log(JSON.stringify(out));
await b.close();
