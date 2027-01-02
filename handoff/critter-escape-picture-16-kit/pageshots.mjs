// Eight stills of the packed page at phone size (390 x 844, scale 2), each taken at a moment found from the game's own state.
// usage: node pageshots.mjs <pack folder> <out folder> [level folder]      (level folder: for demo.js, default the game's own)
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url'; import fs from 'node:fs';
import {FIRST, SECOND} from './moments.mjs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, level = '/home/claude/work/critter/levels/over-the-ice'] = process.argv.slice(2);
if (!pack || !out) { console.error('usage: node pageshots.mjs <pack folder> <out folder> [level folder]'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const demo = fs.readFileSync(path.join(level, 'demo.js'), 'utf8').replace('export default', 'return');
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=over-the-ice';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
const errors = [], record = {};
let missed = 0;
async function open() {
  const p = await b.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true, isMobile: true});
  await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
  p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_FAILED|ERR_BLOCKED/.test(m.text() + (m.location().url || ''))) errors.push('console: ' + m.text().slice(0, 200)); });
  p.on('pageerror', (e) => errors.push('page error: ' + e.message.slice(0, 200)));
  await p.goto(url, {waitUntil: 'load'});
  await p.waitForFunction('window.__demo && window.__demo.view && window.__showMe && getComputedStyle(document.getElementById("loading")).display === "none" && (!window.__demo.loading || window.__demo.loading.level === "here")', {timeout: 60000});
  return p;
}
// step the page's time until the condition holds, at most `max` seconds of page time; `give` also does the demo's build and tunnel
const until = (p, cond, give, max = 200) => p.evaluate((cond, give, max) => {
  const f = new Function('G', 'return ' + cond), G = window.__demo;
  for (let t = 0; t < max; t += 1 / 30) {
    if (f(G)) return true;
    if (G.over && !(G.parting || []).length) break;
    if (give) for (const s of window.__sol) {
      if (window.__done[s.key]) continue;
      const l = G.lems.find((x) => x.alive && x.state !== 'dead' && s.when(x, G));
      if (l) { G.job = s.job; if (window.__give(l, s.job)) window.__done[s.key] = true; G.job = null; }
    }
    window.__qaStep(1 / 30);
  }
  return false;
}, cond, give, max);
async function shot(p, m) {
  if (m.cam) await p.evaluate(([x, y]) => { const G = window.__demo; G.camHold = 1e12; G.zoomed = true; G.cam = {x, y, z: 2.05}; G.camTo = {...G.cam}; window.__qaStep(0.001); }, m.cam);
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, door: +(G.door ?? 0).toFixed(2), stuck: !!G.stuck, lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + '@' + Math.round(l.x) + ',' + Math.round(l.y) + (l.dir > 0 ? '>' : '<')).join(' ')}; });
  await p.screenshot({path: path.join(out, 'shot' + m.n + '.jpg'), type: 'jpeg', quality: 90});
  record[m.n] = s; console.log('shot', m.n, JSON.stringify(s));
  if (m.cam || m.pre) await p.evaluate(() => { window.__demo.camHold = 0; });
}
async function run(p, list, give) {
  for (const m of list) {
    // pre: the page's own opening view is kept as it was at that moment (it closes in on the band after 3.2 s)
    if (m.pre && await until(p, m.pre, give)) await p.evaluate(() => { const G = window.__demo; G.camHold = 1e12; G.camTo = {...G.cam}; });
    if (await until(p, m.cond, give)) await shot(p, m);
    else { missed++; console.log('shot', m.n, 'NOT REACHED:', m.cond); fs.rmSync(path.join(out, 'shot' + m.n + '.jpg'), {force: true}); }
  }
}
let p = await open();
await p.evaluate(() => window.__showMe());
await run(p, FIRST, false);
await until(p, 'G.over', false, 300);
console.log('end of the demo', await p.evaluate(() => JSON.stringify({over: window.__demo.over, home: window.__demo.home, lost: window.__demo.lost, time: +window.__demo.time.toFixed(2)})));
await p.close();
p = await open();
await p.evaluate((src) => { window.__reset(false); window.__sol = new Function(src)().filter((s) => s.key === 'build' || s.key === 'tunnel'); window.__done = {}; }, demo);
await run(p, SECOND, true);
fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify(record, null, 1));
console.log('page errors', JSON.stringify(errors), 'moments missed', missed);
await b.close();
process.exit(missed || errors.length ? 1 : 0);
