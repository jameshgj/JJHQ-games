import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox'], protocolTimeout:900000});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errors=[], net=[];
p.on('pageerror',e=>errors.push(e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text())});
p.on('request',r=>{if(!r.url().startsWith('file:'))net.push(r.url())});
await p.evaluateOnNewDocument(()=>{
  window.__n=0; window.__peak=0; const A=window.AudioContext; 
  window.AudioContext=class extends A{constructor(){super();window.__n++;window.__ctx=this}};
  const c=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(to,...r){ if(to&&to===window.__ctx?.destination&&this instanceof WaveShaperNode){
      const s=this.context.createScriptProcessor(1024,1,1); s.onaudioprocess=e=>{for(const v of e.inputBuffer.getChannelData(0))if(Math.abs(v)>window.__peak)window.__peak=Math.abs(v)};
      c.call(this,s); c.call(s,to);} return c.call(this,to,...r)};
});
await p.goto('file:///home/claude/work/out/sound/board/index.html'); await sleep(500);
console.log('contexts before tap', await p.evaluate(()=>window.__n));
console.log('safe before unlock', await p.evaluate(()=>{try{Sound.play('out');Sound.play('nope');Sound.music('A');Sound.ambience(false);Sound.mute(false);Sound.volume(.8);Sound.setStyle(1);return window.__n===0}catch(e){return e.message}}));
const reset=()=>p.evaluate(()=>window.__peak=0), peak=()=>p.evaluate(()=>window.__peak);
const n = await p.$$eval('#events button',x=>x.length);
for (const s of [1,2,3]) {
  await p.click(`[data-s="${s}"]`); await sleep(900);
  const silent=[]; let lo=1,hi=0;
  for (let i=0;i<n;i++){ const h=(await p.$$('#events button'))[i]; await reset(); await h.click(); await sleep(420);
    const v=await peak(); lo=Math.min(lo,v); hi=Math.max(hi,v); if(v<0.01) silent.push(await h.evaluate(e=>e.textContent)); await sleep(250); }
  console.log('style',s,'buttons',n,'silent',silent,'peak range',lo.toFixed(3),hi.toFixed(3));
  await sleep(4500);
}
console.log('unknown event', await p.evaluate(()=>{try{Sound.play('nope');Sound.play();Sound.music('Z');return 'ok'}catch(e){return e.message}}));
for (const t of 'ABC') for (const l of ['calm','busy','end']) { await p.click(`[data-t="${t}"][data-l="${l}"]`); await sleep(200); await reset(); await sleep(1500); const v=await peak(); console.log('tune',t,l,v.toFixed(3)); }
await p.click('#quiet'); await sleep(1500); await reset(); await sleep(600); console.log('after stop',(await peak()).toFixed(4));
await p.click('#wind'); await sleep(1800); await reset(); await sleep(800); console.log('wind',(await peak()).toFixed(3)); await p.click('#wind'); await sleep(1500);
await p.click('#mute'); await reset(); await p.click('[data-e="pass"]'); await sleep(800); console.log('muted',(await peak()).toFixed(4)); await p.click('#mute');
for (const s of [1,2,3]) { await p.click(`[data-s="${s}"]`); await sleep(900);
  await p.evaluate(()=>{window.__log=[];if(!window.__w){window.__w=1;const o=Sound.play;Sound.play=(e,a)=>{window.__log.push(e);o(e,a)}}});
  await reset(); await p.click('#scene'); await sleep(26500);
  console.log('scene',s, await p.evaluate(()=>({events:window.__log.length,kinds:new Set(window.__log).size,end:document.querySelector('#now').textContent,btn:document.querySelector('#scene').textContent})), (await peak()).toFixed(3)); }
console.log('state', await p.evaluate(()=>window.__ctx.state), 'contexts', await p.evaluate(()=>window.__n));
console.log('overflow', await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth), 'errors', errors, 'network', net);
await p.screenshot({path:'board.png',fullPage:true});
await b.close();
