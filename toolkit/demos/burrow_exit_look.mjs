// Close look at leaving by the door: plays the self-playing run with the camera held on the door and saves a frame every tenth of a second around each arrival.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out, zoom = '3.2'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
let shots = 0, seen = 0;
for (let i = 0; i < 30 * 70; i++) {
  const st = await p.evaluate((dt, z) => { const G = window.__demo; window.__film(dt); G.camHold = 1e12; G.cam = {x: 404, y: 826, z}; G.camTo = {x: 404, y: 826, z}; document.getElementById('end').style.opacity = 0.0;
    return {t: G.time, over: G.over, home: G.home, ex: G.lems.filter(x => x.alive && x.state === 'exit').length, near: G.lems.filter(x => x.alive && x.y > 820 && x.x > 372).length, door: G.door}; }, 1 / 30, parseFloat(zoom));
  if ((st.ex > 0 || st.door > 0.02) && i % 3 === 0 && shots < 96) { await p.screenshot({path: `${out}/e_${String(shots).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88, clip: {x: 0, y: 150, width: 390, height: 520}}); shots++; }
  if (st.over && seen++ > 20) break;
}
console.log('shots', shots, errs.join(' | ')); await b.close();
