// Prints floor heights of the level for a list of [x, yHint] points, plus the standard "moment" line-up.
import puppeteer from 'puppeteer-core';
const pts=JSON.parse(process.argv[2]||'[]');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();
await p.goto(new URL('./photoreal/index.html',import.meta.url).href);
await p.waitForFunction('window.__ready===true',{timeout:60000});
const out=await p.evaluate((pts)=>{const L=LevelKit.build();return {floors:pts.map(a=>[a[0],L.floorBelow(a[0],a[1])]),moment:window.__moment(),layout:{entrance:L.layout.entrance,exit:L.layout.exit,stairs:L.layout.stairs,water:L.layout.water}};},pts);
console.log(JSON.stringify(out));
await b.close();
