// Runs the chase demo in a headless browser at phone size, steps the game by hand and saves pictures.
// Usage: node chase_test.mjs <url> <outdir> <label:seconds[:job]> ...     (job is pressed when that moment is reached)
import puppeteer from 'puppeteer-core';
const [url, out, ...shots] = process.argv.slice(2);
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2});
const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url, {waitUntil: 'load'}); await new Promise(r => setTimeout(r, 1500));
const ok = await p.evaluate(() => !!(window.__demo && window.__demo.band)); console.log('started', ok);
let t = 0;
for (const s of shots) {
  const [label, sec, job] = s.split(':'); const target = parseFloat(sec);
  await p.evaluate((dt, job) => { const G = window.__demo; G.auto = job === 'auto'; G.lastTouch = performance.now(); let n = Math.round(dt * 60); for (let i = 0; i < n; i++) window.__step(1 / 60); if (job && job !== 'auto' && job !== 'none') window.__use(job); }, target - t, job || 'none'); t = target;
  await new Promise(r => setTimeout(r, 350)); await p.screenshot({path: out + '/' + label + '.png'});
  console.log(label, JSON.stringify(await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), camZ: Math.round(G.camZ), alive: G.band.filter(x => x.alive).length, haz: G.haz.map(h => h.state), say: G.say}; })));
}
if (errs.length) console.log('CONSOLE', errs.slice(0, 12).join('\n'));
await b.close();
