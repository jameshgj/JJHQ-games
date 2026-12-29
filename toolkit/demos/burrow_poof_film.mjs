// Films what losing one looks like, in real play, as two shots saved to one frame folder:
//   1. a player digs with no seeds handed out, and the followers walk on to the long drop
//   2. the level's own solution with the builder left out, so the gliders walk on into the pool
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out, scale = '1.25'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: parseFloat(scale)}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
let n = 0; const shot = async () => { await p.screenshot({path: `${out}/f_${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92}); n++; };
// shot 1
await p.evaluate(() => { window.__reset(false); });
for (let i = 0, on = 0, tail = 0; i < 24 * 90; i++) {
  const st = await p.evaluate((dt) => { const G = window.__demo; window.__film(dt); const l = G.lems, a = l[0];
    const d = l.find(x => x.alive && x.state === 'walk' && x.y > 280 && x.y < 330 && x.dir > 0 && x.x > 296 && x.x < 304); if (d && G.counts.dig === 3 && d.id === 0) { window.__give(d, 'glide'); window.__give(d, 'dig'); }
    const low = l.filter(x => x.alive && x.y > 560 && x.x < 200).sort((p, q) => q.y - p.y)[0];                    // the camera waits at the foot of the long drop once anyone is on the way down it
    G.zoomed = true; G.camTo = {x: 158, y: 800, z: 2.2}; if (!low) G.cam = {x: 158, y: 800, z: 2.2};
    return {low: low ? low.y : 0, lost: G.lost, over: G.over}; }, 1 / 24);
  if (st.low > 640) on = 1; if (on) await shot(); if (st.lost >= 4 || st.over) tail++; if (tail > 34 || n > 24 * 12) break;
}
const cut = n;
// shot 2
await p.evaluate(() => { const G = window.__demo; window.__reset(true); G.script.build = true; });
for (let i = 0, on = 0, tail = 0; i < 24 * 120; i++) {
  const st = await p.evaluate((dt) => { const G = window.__demo; window.__film(dt); const lead = G.lems.filter(x => x.alive && x.y > 800).sort((a, b) => b.x - a.x)[0];
    if (lead) { G.camHold = 1e12; G.camTo = {x: 196, y: 832, z: 2.4}; }
    return {lead: lead ? lead.x : 0, lost: G.lost, over: G.over}; }, 1 / 24 / 1.7);
  if (st.lead > 150) on = 1; if (on) await shot(); if (st.lost >= 3 || st.over) tail++; if (tail > 40 || n - cut > 24 * 11) break;
}
console.log('frames', n, 'cut at', cut, errs.join(' | ')); await b.close();
