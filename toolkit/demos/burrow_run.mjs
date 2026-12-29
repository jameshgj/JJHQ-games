// Plays the digging game's demo through on its own clock (it plays itself), logs what happens and saves a picture every so often.
// Usage: node burrow_run.mjs <url> <outdir> [seconds] [picture every n seconds] [scale]
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out, secs = '80', every = '4', scale = '1'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: parseFloat(scale)});
const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const fps = 30, n = Math.round(parseFloat(secs) * fps); let last = '';
for (let i = 0; i < n; i++) {
  const st = await p.evaluate((dt) => { const G = window.__demo; window.__film(dt);
    return {t: +G.time.toFixed(1), home: G.home, lost: G.lost, out: G.lems.filter(x => x.alive).length, over: G.over, say: G.say, jobs: Object.values(G.counts).join(''), st: G.lems.filter(x => x.alive).map(x => x.id + x.state[0] + (x.glide ? 'g' : '') + Math.round(x.x) + ',' + Math.round(x.y)).join(' ')}; }, 1 / fps);
  const key = st.home + '|' + st.lost + '|' + st.over + '|' + st.say + '|' + st.jobs;
  if (key !== last) { console.log((i / fps).toFixed(1) + 's', JSON.stringify(st)); last = key; }
  if (i % Math.round(parseFloat(every) * fps) === 0) await p.screenshot({path: out + '/r_' + String(Math.round(i / fps)).padStart(3, '0') + '.jpg', type: 'jpeg', quality: 85});
}
if (errs.length) console.log('CONSOLE', [...new Set(errs)].slice(0, 10).join('\n'));
await b.close();
