// The true page at four phone sizes, with real taps on the pause button and on both switches (VIEW and GUNS).
// It is the game chat's own look before a hand-over: it saves a picture of a flight in each view and of the pause panel at every size,
// and fails on a page error or on a tap that did not take.  The independent messy tests (messy_test.mjs) are the thorough ones.
//   node peregrine/tests/sizes_test.mjs            pictures in /tmp/sizes (OUT=<folder>), software drawing
//   CHROME=<path> ANGLE=metal NOSANDBOX=0 node ... on a real chip (a Mac)
import {createRequire} from 'module';import {fileURLToPath} from 'url';import path from 'path';import fs from 'fs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..'),puppeteer=createRequire(ROOT+'/toolkit/')('puppeteer-core');
const OUT=process.env.OUT||'/tmp/sizes',PAGE=process.env.PAGE||path.join(ROOT,'peregrine/game/index.html'),ANGLE=process.env.ANGLE||'swiftshader';fs.mkdirSync(OUT,{recursive:true});
const args=['--use-gl=angle','--use-angle='+ANGLE,'--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-webgl','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'];
if(ANGLE==='swiftshader')args.push('--enable-unsafe-swiftshader');else args.push('--enable-gpu');if(process.env.NOSANDBOX!=='0')args.push('--no-sandbox');
const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,args});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;
for(const [w,h,d] of [[375,667,2],[393,852,3],[430,932,3],[844,390,3]]){
  const p=await b.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:d,hasTouch:true});const errs=[],T=16;p.on('pageerror',e=>errs.push(e.message));
  await p.evaluateOnNewDocument(()=>{try{localStorage.removeItem('peregrine.view');localStorage.removeItem('peregrine.guns');}catch(e){}});
  await p.goto('file://'+PAGE+'#q='+(process.env.FULL?'high':'low')+'&gpucheck&live='+T);
  const read=()=>p.evaluate(()=>{const G=window.__game;if(!G)return null;const on=q=>{const e=document.querySelector(q);return e?e.getAttribute('aria-checked'):null;};
    return {t:+G.t.toFixed(1),mode:G.mode,alive:G.hero.alive,paused:!!G.paused,look:G.look,view:G.view,guns:G.guns,high:on('[data-look="HIGH"]'),level:on('[data-look="LEVEL"]'),lock:on('[data-guns="lock"]')};}).catch(()=>null);
  let st=null;for(let i=0;i<120;i++){await wait(1000);st=await read();if(st&&st.t>T+1.2)break;}
  const say=[],want=(ok,what)=>{if(!ok){say.push('FAIL '+what);bad++;}};want(st&&st.mode==='play'&&st.alive,'flying at '+T+' s');
  await p.evaluate(()=>{const e=document.getElementById('gpucheck');if(e)e.style.display='none';});await p.screenshot({path:`${OUT}/size_${w}x${h}_LEVEL.png`});
  await p.tap('#pause').catch(e=>errs.push('tap pause: '+e.message));await wait(600);let s=await read();want(s&&s.paused,'pause button pauses');
  await p.tap('[data-look="HIGH"]').catch(e=>errs.push('tap HIGH: '+e.message));await wait(300);s=await read();want(s&&s.look==='HIGH'&&s.high==='true'&&s.level==='false'&&s.view==='chaseHIGH','VIEW: HIGH chosen, shown and in force '+JSON.stringify(s));
  await p.tap('[data-guns="lock"]').catch(e=>errs.push('tap ON LOCK: '+e.message));await wait(300);s=await read();want(s&&s.guns==='lock'&&s.lock==='true','GUNS: ON LOCK chosen and shown');
  await p.screenshot({path:`${OUT}/size_${w}x${h}_pause.png`});
  await p.tap('#resume').catch(e=>errs.push('tap RESUME: '+e.message));await wait(1500);s=await read();want(s&&!s.paused&&s.mode==='play'&&s.view==='chaseHIGH','RESUME flies on in HIGH');
  await p.screenshot({path:`${OUT}/size_${w}x${h}_HIGH.png`});
  await p.tap('#pause').catch(e=>errs.push('tap pause 2: '+e.message));await wait(600);await p.tap('[data-look="LEVEL"]').catch(e=>errs.push('tap LEVEL: '+e.message));await wait(300);s=await read();want(s&&s.look==='LEVEL'&&s.view==='chase'&&s.level==='true','back to LEVEL');
  const kept=await p.evaluate(()=>{try{return [localStorage.getItem('peregrine.view'),localStorage.getItem('peregrine.guns')];}catch(e){return null;}});want(kept&&kept[0]==='LEVEL'&&kept[1]==='lock','choices kept for the next visit '+JSON.stringify(kept));
  want(!errs.length,'page errors: '+errs.join('; ').slice(0,300));console.log(w+'x'+h+'@'+d,say.length?say.join(' | '):'ok',JSON.stringify(s));await p.close(); }
await b.close();console.log(bad?'# '+bad+' failed':'# all four sizes ok');process.exit(bad?1:0);
