// Stills of the packed page playing Level 10's own demo, to look at the low passage, the shaft's lip and the burrow by eye.
// usage: node pageshots.mjs <packed folder> <out folder> [t1 t2 ...]   (seconds of page time after the demo starts)
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, ...ts] = process.argv.slice(2);
const times = ts.length ? ts.map(Number) : [4, 6, 8, 11, 14];
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=home-before-dark';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 3, hasTouch: true});
await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
await p.goto(url, {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 60000});
await p.evaluate(() => window.__showMe());
let now = 0;
for (const t of times) {
  await p.evaluate((d) => { for (let k = 0; k < Math.round(d / 0.1); k++) window.__qaStep(0.1); }, t - now); now = t;
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + '@' + Math.round(l.x) + ',' + Math.round(l.y)).join(' ')}; });
  await p.screenshot({path: path.join(out, 'page_t' + String(t).padStart(2, '0') + '.png')});
  console.log('page time', t, JSON.stringify(s));
}
await b.close();
