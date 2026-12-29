// Checks that the lemming who completes the level waves before going in, and saves a close picture of that moment.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2] + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
let got = null, waves = [];
for (let i = 0; i < 30 * 70 && !got; i++) {
  const st = await p.evaluate((dt) => { const G = window.__demo; window.__film(dt); G.camHold = 1e12; G.cam = {x: 404, y: 826, z: 3.2}; G.camTo = {x: 404, y: 826, z: 3.2};
    const e = G.lems.filter(x => x.alive && x.state === 'exit').map(x => ({id: x.id, t: +x.t.toFixed(2), wave: x.wave})); return {home: G.home, e, over: G.over}; }, 1 / 30);
  for (const e of st.e) if (e.wave > 0 && !waves.includes(e.id)) waves.push(e.id);
  const w = st.e.find(e => e.wave > 0 && e.t > 0.4 && e.t < 0.5); if (w) { await p.screenshot({path: 'out/wave_look.png', clip: {x: 60, y: 300, width: 300, height: 300}}); got = {home: st.home, exiting: st.e}; }
  if (st.over) break;
}
console.log(JSON.stringify({got, waves}), errs.join(' | ')); await b.close();
