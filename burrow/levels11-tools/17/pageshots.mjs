// Stills of the packed page playing this level's own solution, at phone size. The list of levels is the lead's, so the level
// is packed in a scratch copy of the game, standing in for Level 9's folder.
// usage: node pageshots.mjs <packed folder> <out folder> <overview 0|1> <t1,t2,...>
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, wide, ts] = process.argv.slice(2), times = ts.split(',').map(Number);
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=long-way-round';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
const p = await b.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true});
await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
await p.goto(url, {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 60000});
await p.evaluate(() => window.__showMe());
let now = 0;
for (const t of times) {
  await p.evaluate((d) => { for (let k = 0; k < Math.round(d / 0.1); k++) window.__qaStep(0.1); }, t - now); now = t;
  if (+wide) { await p.evaluate(() => document.getElementById('zoom')?.click()); await p.evaluate(() => { for (let k = 0; k < 12; k++) window.__qaStep(0.001); }); }
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + '@' + Math.round(l.x) + ',' + Math.round(l.y)).join(' ')}; });
  await p.screenshot({path: path.join(out, 'page_' + (+wide ? 'w' : 'n') + String(t).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 85});
  console.log(t, JSON.stringify(s));
}
await b.close();
