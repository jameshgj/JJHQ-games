// Stills of the page playing Level 15's own demo, from a SCRATCH pack that has the level in its list (the lead puts it into the real one).
// usage: node pageshots.mjs <packed folder> <out folder> <t1,t2,...> [x,y,w,h in CSS pixels to cut out]
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, ts, clip] = process.argv.slice(2), times = ts.split(',').map(Number);
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'], protocolTimeout: 900000});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 3, hasTouch: true});
await p.goto(pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=waiting-pit', {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 60000});
await p.evaluate(() => window.__showMe());
if (process.env.WHOLE) { await p.evaluate(() => window.__qaStep(0.1)); await p.tap('#zoom'); await p.evaluate(() => window.__qaStep(0.5)); }      // WHOLE=1: the whole level in view
let now = 0;
for (const t of times) {
  await p.evaluate((d) => { for (let k = 0; k < Math.round(d / 0.05); k++) window.__qaStep(0.05); }, t - now); now = t;
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, say: G.say, lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + '@' + Math.round(l.x) + ',' + Math.round(l.y)).join(' ')}; });
  const c = clip && clip.split(',').map(Number);
  await p.screenshot({path: path.join(out, 'page_t' + String(t).padStart(2, '0') + '.png'), ...(c ? {clip: {x: c[0], y: c[1], width: c[2], height: c[3]}} : {})});
  console.log('page time', t, JSON.stringify(s));
}
await b.close();
