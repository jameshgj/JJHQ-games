// As burrow_look, plus a hole dug down through the soil from the lower gallery.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2, hasTouch: true}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await p.waitForFunction('window.__demo && window.__demo.lems && window.__reset', {timeout: 60000});
const info = await p.evaluate(() => { const G = window.__demo; window.__reset(false); const S = (n) => { for (let i = 0; i < n * 50; i++) window.__step(0.02); };
  const until = (f, max) => { for (let i = 0; i < max * 50; i++) { const l = G.lems.find(f); if (l) return l; window.__step(0.02); } return null; }, inA = (x) => x.alive && x.state === 'walk' && x.y > 280 && x.y < 330;
  G.counts.build = 3; G.counts.glide = 10; G.counts.slant = 2; G.counts.tunnel = 3; G.counts.dig = 5;
  let l = until(x => inA(x) && x.dir > 0 && x.x > 296 && x.x < 302, 60); window.__give(l, 'dig');
  let s = until(x => inA(x) && x.dir > 0 && x.x > 182 && x.x < 190, 20); if (s) window.__give(s, 'slant');
  s = until(x => inA(x) && x.dir > 0 && x.x > 60 && x.x < 70, 20); if (s) window.__give(s, 'build');
  const d2 = until(x => x.alive && x.state === 'walk' && x.y > 495 && x.y < 530 && x.x > 332 && x.x < 340, 40); if (d2) window.__give(d2, 'dig');
  const t2 = until(x => x.alive && x.state === 'walk' && x.y > 495 && x.y < 530 && x.dir > 0 && x.x > 425, 20); if (t2) window.__give(t2, 'tunnel');
  S(17); G.paused = true; G.zoomed = true; G.camTo = {x: 250, y: 360, z: 2.05}; G.cam = {x: 250, y: 360, z: 2.05}; return {d2: d2 ? d2.state + ' ' + Math.round(d2.x) + ',' + Math.round(d2.y) : null, t2: t2 ? t2.state + ' ' + Math.round(t2.x) + ',' + Math.round(t2.y) : null, say: G.say}; });
console.log(JSON.stringify(info));
await new Promise(r => setTimeout(r, 700)); await p.screenshot({path: 'out/burrow_look_a.png'});
await p.evaluate(() => { const G = window.__demo; G.camTo = {x: 360, y: 640, z: 2.05}; G.cam = {x: 360, y: 640, z: 2.05}; }); await new Promise(r => setTimeout(r, 500)); await p.screenshot({path: 'out/burrow_look_b.png'});
// let it run on: do the ones in the soil hole come out by the door?
const end = await p.evaluate(() => { const G = window.__demo; G.paused = false; for (let i = 0; i < 60 * 50 && !G.over; i++) window.__step(0.02); return {over: G.over, home: G.home, lost: G.lost, time: Math.round(G.time), say: G.say, where: G.lems.filter(x => x.alive).map(x => x.state + ' ' + Math.round(x.x) + ',' + Math.round(x.y)).join(' ; ')}; });
console.log(JSON.stringify(end)); await p.evaluate(() => { const G = window.__demo; G.camTo = {x: 360, y: 800, z: 2.05}; G.cam = {x: 360, y: 800, z: 2.05}; document.getElementById('end').style.display = 'none'; }); await new Promise(r => setTimeout(r, 500)); await p.screenshot({path: 'out/burrow_look_c.png'});
if (errs.length) console.log('ERRORS', errs.join(' | ')); await b.close();
