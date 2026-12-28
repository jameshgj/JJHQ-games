import puppeteer from 'puppeteer-core';
import fs from 'fs';
const args=JSON.parse(process.argv[2]||'{}');
const out=process.argv[3]||'out.png';
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:3600000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();
p.on('console',m=>console.log('[page]',m.text()));
p.on('pageerror',e=>console.log('[pageerror]',e.message));
// PAGE picks the harness: a path or URL. Default is the cutaway renderer beside this script.
const pg=process.env.PAGE||new URL('./photoreal/index.html',import.meta.url).href;
await p.goto(/^(file|https?):/.test(pg)?pg:'file://'+pg);
await p.waitForFunction('window.__ready===true',{timeout:60000});
const t=Date.now();
const list=Array.isArray(args)?args:[args];
for(let i=0;i<list.length;i++){
  const a=list[i];const o=a.out||(list.length>1?out.replace(/(\.\w+)$/,'_'+i+'$1'):out);
  const url=await p.evaluate(async(a)=>{try{return await window.__render(a);}catch(e){return 'ERR '+e.message;}},a);
  if(url.startsWith('ERR')){console.log(url);break;}
  fs.writeFileSync(o,Buffer.from(url.split(',')[1],'base64'));
  console.log('saved',o,(Date.now()-t)/1000,'s');
}
await b.close();
