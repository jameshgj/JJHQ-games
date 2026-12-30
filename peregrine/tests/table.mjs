// The targeting table: both thumbs of thumb_pilot.js fly the whole level, three seeds each, in the gun modes asked for.  Prints every encounter, averaged over the seeds.
// usage: node peregrine/tests/table.mjs      (PAGE=<index.html> for another build; SEEDS=1,2,3; MODES=always,lock; WHO=casual,skilled,noaim)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html'),li=(k,d)=>(process.env[k]||d).split(',');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files']});
const p=await b.newPage();await p.setViewport({width:390,height:844,deviceScaleFactor:1});p.on('pageerror',e=>console.log('[pageerror]',e.message));
await p.goto(/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE+(process.env.CANYON==='today'?'#canyon=today':''));await p.waitForFunction('window.__ready===true',{timeout:120000});for(const f of ['thumb_pilot.js','aim_table.js'])await p.evaluate(fs.readFileSync(path.join(here,f),'utf8'));
if(process.env.TRY)await p.evaluate(process.env.TRY);
const seeds=li('SEEDS','1,2,3').map(Number),f1=v=>v.toFixed(1).padStart(7);
for(const guns of li('MODES','always,lock'))for(const who of li('WHO','casual,skilled,noaim')){ const R=[];for(const seed of seeds)R.push(await p.evaluate(o=>__aimTable(o),{seed,guns,casual:who!=='skilled',noaim:who==='noaim'}));
  console.log('\n'+who+' thumb, guns '+guns.toUpperCase()+': down '+R.map(r=>r.scouts).join(' ')+' of '+R.map(r=>r.sent).join(' ')+', hits taken '+R.map(r=>r.took).join(' ')+', nothing to shoot at '+R.map(r=>r.empty).join(' ')+' s, only behind '+R.map(r=>r.onlyBehind).join(' ')+' s, '+R.map(r=>r.finished?'finished':'LOST at '+r.at+' '+r.why).join(', '));
  console.log('            '+['front s','zone s','lock s','behind s','bolts','hits','down','took'].map(v=>v.padStart(8)).join(''));
  const T={};for(const k of [...new Set(R.flatMap(r=>Object.keys(r.en)))]){const m=q=>R.reduce((a,r)=>a+(r.en[k]?r.en[k][q]:0),0)/R.length,n=Math.max(...R.map(r=>r.en[k]?r.en[k].n:0));console.log((k+' ('+n+')').padEnd(12)+['front','zone','locked','behind','bolts','hits','down','took'].map(q=>{const v=m(q);T[q]=(T[q]||0)+v;return v.toFixed(1).padStart(8);}).join(''));}
  console.log('all'.padEnd(12)+['front','zone','locked','behind','bolts','hits','down','took'].map(q=>T[q].toFixed(1).padStart(8)).join(''));if(process.env.DMG)R.forEach(r=>console.log(JSON.stringify(r.dmg))); }
await b.close();
