// Close look at one going into the pool: drops a walker over the water and saves the frames that follow.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
await p.evaluate(() => { const G = window.__demo; window.__reset(false); for (let i = 0; i < 90; i++) window.__film(1 / 30); const l = G.lems[0]; l.x = 250; l.y = 822; l.state = 'fall'; l.fall = 0; G.camHold = 1e12; G.zoomed = true; G.cam = {x: 250, y: 838, z: 3.2}; G.camTo = {x: 250, y: 838, z: 3.2}; });
for (let i = 0; i < 36; i++) { await p.evaluate(() => window.__film(1 / 30)); if (i % 3 === 0) await p.screenshot({path: `${out}/w_${String(i / 3).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90, clip: {x: 45, y: 250, width: 300, height: 300}}); }
console.log('done', errs.join(' | ')); await b.close();
