// Close look at the three ways one can be lost: too far a drop onto snow, onto dry earth, and into the pool. One row of frames each.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const cases = [['snow', 200, 262, 286], ['dust', 400, 800, 824], ['water', 250, 822, 838]];
for (const [name, x, y, cy] of cases) {
  await p.evaluate((x, y, cy, name) => { const G = window.__demo; window.__reset(false); for (let i = 0; i < 60; i++) window.__film(1 / 30); const l = G.lems[0]; l.x = x; l.y = y; l.state = 'fall'; l.fall = name === 'water' ? 0 : 400; l.gliding = false; l.glide = false;
    G.camHold = 1e12; G.zoomed = true; G.cam = {x, y: cy, z: 3.2}; G.camTo = {x, y: cy, z: 3.2}; }, x, y, cy, name);
  for (let i = 0, n = 0; i < 48; i++) { const st = await p.evaluate(() => { window.__film(1 / 30); const l = window.__demo.lems[0]; return l.state + ' ' + l.how; }); if (i % 4 === 1) { await p.screenshot({path: `${out}/${name}_${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90, clip: {x: 45, y: 250, width: 300, height: 300}}); n++; } if (i === 47) console.log(name, st); }
}
console.log(errs.join(' | ')); await b.close();
