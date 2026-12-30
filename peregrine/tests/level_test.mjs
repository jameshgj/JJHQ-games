// The whole level flown by a person's thumb (thumb_pilot.js), guns firing, three times with different dice.  Can it be finished?  What hit the ship, and where?
// usage: node peregrine/tests/level_test.mjs      (SEEDS=1,2,3; exit code 1 when fewer than two of three flights finish, or a page error)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE);await p.waitForFunction('window.__ready===true',{timeout:120000});await p.evaluate(fs.readFileSync(path.join(here,'thumb_pilot.js'),'utf8'));
let won=0,n=0;for(const seed of (process.env.SEEDS||'1,2,3').split(',').map(Number)){ const r=await p.evaluate(seed=>{ const G=__game,h=G.hero,T=__terrain;__fly(0,false,seed*37);const P=__pilot(seed*101),dmg=[],down={};let was='',wing=0,kills=0;
    for(let i=0;i<90*60&&G.mode==='play';i++){ if(h.alive)P.step();G.firing=true;const f0=G.fo.slice();__simSkip(1/60);if(G.kills>kills){kills=G.kills;for(const e of f0)if(!G.fo.includes(e)&&e.hp<=0)down[e.kind]=(down[e.kind]||0)+1;}
      const st=G.parts.L+''+G.parts.R+G.parts.E+G.hull;if(st!==was){if(was){if(G.parts.L+''+G.parts.R!==was.slice(0,2))wing++;dmg.push(Math.round(T.TS())+' m '+st+' '+(G.dmg?G.dmg.why:''));}was=st;} }
    return {finished:h.alive&&G.mode==='end',at:Math.round(T.TS()),seconds:+G.t.toFixed(1),hitsTaken:G.took,scouts:G.kills,down,wingHits:wing,hull:G.hull,shield:G.shield,why:h.alive?'':G.why,score:G.score,dmg}; },seed);
  n++;if(r.finished)won++;console.log('flight',seed,JSON.stringify(r)); }
const ok=won>=Math.ceil(n*2/3)&&!errs.length;console.log((ok?'PASS ':'FAIL ')+won+' of '+n+' finished',errs.slice(0,3));await b.close();process.exit(ok?0:1);
