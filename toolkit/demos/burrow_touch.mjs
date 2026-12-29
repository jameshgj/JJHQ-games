// Plays the digging demo by hand in a headless browser: real taps on a job and on a lemming, then other jobs by rule, to check the controls and the digging family.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1, hasTouch: true}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await p.waitForFunction('window.__demo && window.__demo.lems', {timeout: 60000});
const adv = (s) => p.evaluate((s) => { const G = window.__demo; G.auto = false; G.lastTouch = performance.now(); for (let i = 0; i < s * 50; i++) window.__step(0.02); }, s);
await p.evaluate(() => { window.__demo.auto = false; window.__demo.lastTouch = performance.now(); }); await adv(7.5);
// a real tap on the Glide button, then on the first lemming
const glide = await p.$('#tray button:nth-child(6)'); await glide.tap(); await new Promise(r => setTimeout(r, 120));
const pos = await p.evaluate(() => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), l = G.lems[0]; return {x: c.left + (l.x - v.x0) * v.z / v.dpr, y: c.top + (l.y - 14 - v.y0) * v.z / v.dpr, job: G.job}; });
await p.touchscreen.tap(pos.x, pos.y); await new Promise(r => setTimeout(r, 150));
console.log('armed job', pos.job, 'after tap:', JSON.stringify(await p.evaluate(() => { const G = window.__demo; return {glide0: G.lems[0].glide, left: G.counts.glide, sel: G.sel, say: G.say}; })));
// tunnel into the gallery's right wall, slant from the middle, dig over the ice slab (must refuse), build on the gallery floor
const r = await p.evaluate(() => { const G = window.__demo, out = {}; const w = () => G.lems.filter(x => x.alive && x.state === 'walk' && x.y > 280 && x.y < 330);
  let a = w().find(x => x.x > 90 && x.x < 140); out.digOverIce = a ? window.__give(a, 'dig') : 'none'; for (let i = 0; i < 100; i++) window.__step(0.02); out.digState = a ? a.state + ' y' + Math.round(a.y) : ''; out.say = G.say;
  a = w().find(x => x.dir > 0 && x.x > 180); out.slant = a ? window.__give(a, 'slant') : 'none'; const sl = a; a = w().find(x => x !== sl); out.build = a ? window.__give(a, 'build') : 'none'; const bu = a;
  for (let i = 0; i < 600; i++) window.__step(0.02); out.slantNow = sl ? sl.state + ' ' + Math.round(sl.x) + ',' + Math.round(sl.y) : ''; out.buildNow = bu ? bu.state + ' q' + bu.q + ' ' + Math.round(bu.x) + ',' + Math.round(bu.y) : '';
  a = w().find(x => x.dir > 0); out.tunnel = a ? window.__give(a, 'tunnel') : 'none'; const tu = a; for (let i = 0; i < 500; i++) window.__step(0.02); out.tunnelNow = tu ? tu.state + ' ' + Math.round(tu.x) + ',' + Math.round(tu.y) : '';
  out.counts = G.counts; out.alive = G.lems.filter(x => x.alive).length; out.lost = G.lost; return out; });
console.log(JSON.stringify(r)); await new Promise(r => setTimeout(r, 400)); await p.screenshot({path: 'out/burrow_touch.png'});
if (errs.length) console.log('ERRORS', errs.join(' | ')); await b.close();
