// A short film of the three ways one can be lost, close up, one after another: onto snow, onto dry earth, into the pool. Staged: a lemming is set above each spot.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1.5}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const cases = [['snow', 200, 262, 284], ['dust', 400, 796, 824], ['water', 250, 816, 838]]; let n = 0; const marks = [];
for (const [name, x, y, cy] of cases) {
  await p.evaluate((x, y, cy, name) => { const G = window.__demo; window.__reset(false); for (let i = 0; i < 48; i++) window.__film(1 / 24); const l = G.lems[0]; l.x = x; l.y = y; l.state = 'fall'; l.fall = name === 'water' ? 0 : 400; l.gliding = false; l.glide = false;
    G.camHold = 1e12; G.zoomed = true; G.cam = {x, y: cy, z: 2.9}; G.camTo = {x, y: cy, z: 2.9}; document.getElementById('talk').style.display = 'none'; document.getElementById('end').style.opacity = 0; }, x, y, cy, name);
  marks.push([name, n]);
  for (let i = 0; i < 58; i++) { await p.evaluate(() => window.__film(1 / 24)); await p.screenshot({path: `${out}/f_${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92, clip: {x: 0, y: 190, width: 390, height: 390}}); n++; }
}
fs.writeFileSync(out + '/marks.json', JSON.stringify(marks)); console.log('frames', n, errs.join(' | ')); await b.close();
