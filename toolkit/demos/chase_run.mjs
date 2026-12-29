// Plays the chase demo through on its own clock (it plays itself), logs what happens and saves a picture every so often.
// Usage: node chase_run.mjs <url> <outdir> [seconds] [picture every n seconds] [auto 1|0]
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out, secs = '60', every = '3', auto = '1'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1});
const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const fps = 30, n = Math.round(parseFloat(secs) * fps); let last = '';
for (let i = 0; i < n; i++) {
  const st = await p.evaluate((dt, auto) => { const G = window.__demo; if (!auto) { G.auto = false; G.lastTouch = 1e12; } window.__film(dt);
    return {t: +G.time.toFixed(1), camZ: Math.round(G.camZ), n: G.band.filter(x => x.alive).length, haz: G.haz.map(h => h.state).join(','), say: G.say, over: G.over, owl: !!G.owl, hold: G.hold}; }, 1 / fps, auto === '1');
  const key = st.haz + '|' + st.say + '|' + st.n + '|' + st.over + '|' + st.owl + '|' + st.hold;
  if (key !== last) { console.log((i / fps).toFixed(1) + 's', JSON.stringify(st)); last = key; }
  if (i % Math.round(parseFloat(every) * fps) === 0) await p.screenshot({path: out + '/r_' + String(Math.round(i / fps)).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 85});
}
if (errs.length) console.log('CONSOLE', [...new Set(errs)].slice(0, 10).join('\n'));
await b.close();
