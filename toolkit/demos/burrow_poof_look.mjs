// Close look at losing one: a player digs without gliders, the crowd reaches the long drop, and the frames around the first loss on soil and the first in the pool are saved.
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
// the scene: one glider goes ahead and builds nothing, the rest follow a dug hole with no seeds
await p.evaluate(() => { const G = window.__demo; window.__reset(false); G.lastTouch = 1e12; });
let dug = false, shots = {fall: 0, water: 0}, lostBefore = 0, mode = null, left = 0, gl = false;
for (let i = 0; i < 30 * 120; i++) {
  const st = await p.evaluate((dt) => { const G = window.__demo; window.__film(dt); const l = G.lems;
    const d = l.find(x => x.alive && x.state === 'walk' && x.y > 280 && x.y < 330 && x.dir > 0 && x.x > 296 && x.x < 304); let dugNow = false;
    if (d && G.counts.dig === 3) { window.__give(d, 'glide'); window.__give(d, 'dig'); dugNow = true; }
    const dead = l.filter(x => x.state === 'dead' && x.alive).map(x => ({how: x.how, x: x.x, y: x.y, t: x.t})); return {dugNow, lost: G.lost, dead, over: G.over, t: G.time}; }, 1 / 30);
  if (st.dead.length && !mode) { const d = st.dead.find(x => shots[x.how] === 0); if (d) { mode = d.how; left = 30; await p.evaluate((d) => { const G = window.__demo; G.camHold = 1e12; G.zoomed = true; G.cam = {x: d.x, y: d.y - 22, z: 3.2}; G.camTo = {x: d.x, y: d.y - 22, z: 3.2}; }, d); } }
  if (mode && left > 0) { if (left % 2 === 0) { await p.screenshot({path: `${out}/${mode}_${String(shots[mode]).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90, clip: {x: 45, y: 250, width: 300, height: 300}}); shots[mode]++; } left--; if (left === 0) mode = null; }
  if (st.over || (shots.fall >= 15 && shots.water >= 15)) break;
}
console.log(JSON.stringify(shots), errs.join(' | ')); await b.close();
