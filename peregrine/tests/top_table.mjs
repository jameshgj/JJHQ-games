// The thumb table of the battles (../game/TOPDOWN.md, TB13): six seeds for each of three thumbs, the whole level flown without drawing.
// The thumbs are described in top_thumbs.js: casual (0.33 s late, 5 m aim error, dodges 7 in 10), still (never moves), skilled (0.15 s, 1.2 m, dodges everything).
// usage: node peregrine/tests/top_table.mjs     (PAGE= another copy; SEEDS=1,2; WHO=casual,still,skilled; OUT=<file> also saves the table; SPEED=<m/s> tries another level speed)
// Targets (TB13): casual downs 60 to 85 percent, is hit 2 to 5 times, finishes at least 5 flights of 6.  still is lost before the heavy (24 s).  skilled downs 85 percent or more and is hit at most once on average.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const here=path.dirname(fileURLToPath(import.meta.url)),puppeteer=createRequire(path.join(here,'../../toolkit/'))('puppeteer-core'),PAGE=process.env.PAGE||path.join(here,'../game/index.html');
const URL0=/^(file|https?):/.test(PAGE)?PAGE:'file://'+PAGE,SEEDS=(process.env.SEEDS||'1,2,3,4,5,6').split(',').map(Number),WHO=(process.env.WHO||'casual,still,skilled').split(',');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:900000,
  args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true,isMobile:true});
await p.goto(URL0+'#q=low&mp=.06'+(process.env.SPEED?'&speed='+process.env.SPEED:''));await p.waitForFunction('window.__ready===true',{timeout:300000});
await p.addScriptTag({content:fs.readFileSync(path.join(here,'top_thumbs.js'),'utf8')});
const lines=[],say=s=>{lines.push(s);console.log(s);},pc=v=>Math.round(v*100)+'%';
say('thumb    seed  downed/of    hits  best chain  whole flights  capsules  heavy       skull  ended');
const sum={};
for(const who of WHO){ const rows=[];
  for(const seed of SEEDS){
    const r=await p.evaluate((who,seed)=>{__flyTop(0,'still',seed);const step=__thumb(who,seed),G=__game;let big=null;for(let i=0;i<75*60&&G.mode==='play';i++){big=big||G.tf.find(e=>e.role==='heavy');step(1/60);__simSkip(1/60-1e-9);if(__tally().skull.reached)break;      // the table is the canyon's: a flight stops at the cut (the fight is top_skull_test's)
        if(!G.hero.alive){__simSkip(2.5);break;}}
      const q=__tally();q.heavy=big&&big.hp<=0?big.pass:0;return q;},who,seed);
    const lostAt=r.alive?null:+r.t.toFixed(1);rows.push({...r,lostAt});
    say(`${who.padEnd(8)} ${String(seed).padStart(4)}  ${String(r.downed).padStart(3)}/${r.total} ${pc(r.downed/r.total).padStart(4)}  ${String(r.hits).padStart(4)}  ${String(r.best).padStart(10)}  ${String(r.whole).padStart(13)}  ${String(r.caps).padStart(8)}  ${(r.heavy?'pass '+r.heavy:'got away').padEnd(10)}  ${(r.skull.reached?'yes':'no').padEnd(5)}  ${r.alive?(r.skull.reached||r.mode==='end'?'finished':'still flying at '+r.t.toFixed(1)):'lost at '+(lostAt-1.8).toFixed(1)+' s: '+r.why}`); }
  const d=rows.map(r=>r.downed/r.total),h=rows.map(r=>r.hits),fin=rows.filter(r=>r.alive&&(r.skull.reached||r.mode==='end')).length,lost=rows.filter(r=>!r.alive).map(r=>+(r.lostAt-1.8).toFixed(1));
  sum[who]=`SUMMARY ${who}: downed ${pc(d.reduce((a,c)=>a+c,0)/d.length)} (${pc(Math.min(...d))} to ${pc(Math.max(...d))}), hit ${(h.reduce((a,c)=>a+c,0)/h.length).toFixed(1)} times (${Math.min(...h)} to ${Math.max(...h)}), finished ${fin} of ${rows.length}${lost.length?', lost at '+lost.join(', ')+' s':''}; heavy downed in ${rows.filter(r=>r.heavy).length} of ${rows.length} (pass 1: ${rows.filter(r=>r.heavy===1).length}, pass 2: ${rows.filter(r=>r.heavy===2).length}); reached the skull ${rows.filter(r=>r.skull.reached).length} of ${rows.length}`; }
for(const who of WHO)say(sum[who]);
if(errs.length)say('PAGE ERRORS: '+errs.slice(0,5).join(' | '));
if(process.env.OUT)fs.writeFileSync(process.env.OUT,lines.join('\n')+'\n');
await b.close();process.exit(errs.length?1:0);
