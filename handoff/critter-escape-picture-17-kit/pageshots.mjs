// Eight stills of the packed page at phone size, each taken at a moment found from the game's own state.
// usage: node pageshots.mjs <packed folder> <out folder>
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url'; import fs from 'node:fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=under-the-pond';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
async function open() {
  const p = await b.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true});
  await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(url, {waitUntil: 'load'});
  await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none" && (!window.__demo.loading || window.__demo.loading.level === "here")', {timeout: 60000});
  return p;
}
// step until the condition (on G) holds, at most `max` seconds of page time
const until = (p, cond, max = 200) => p.evaluate((cond, max) => { const f = new Function('G', 'return ' + cond); const G = window.__demo; for (let t = 0; t < max; t += 0.05) { if (f(G)) return true; window.__qaStep(0.05); } return false; }, cond, max);
async function shot(p, n, cam) {
  if (cam) await p.evaluate((cam) => { const G = window.__demo, c = new Function('G', 'return ' + cam)(G); G.camHold = 1e12; G.cam = {x: c[0], y: c[1], z: 2.05}; G.camTo = {...G.cam}; window.__qaStep(0.001); }, cam);
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, door: +(G.door ?? 0).toFixed(2), lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + (l.state === 'build' ? '#' + l.q : '') + (l.state === 'exit' ? '#' + l.t.toFixed(2) + '+' + l.wave : '') + '@' + Math.round(l.x) + ',' + Math.round(l.y) + (l.dir > 0 ? '>' : '<')).join(' ')}; });
  await p.screenshot({path: path.join(out, 'shot' + n + '.jpg'), type: 'jpeg', quality: 90});
  console.log('shot', n, JSON.stringify(s));
  if (cam) await p.evaluate(() => { window.__demo.camHold = 0; });
}
let p = await open();
await p.evaluate(() => window.__showMe());
const alive = 'G.lems.filter((l) => l.alive)';
console.log(await until(p, `G.time >= 2.6 && ${alive}.length >= 3`)); await shot(p, 1);
console.log(await until(p, `${alive}.some((l) => l.state === 'guard') && ${alive}.filter((l) => l.state === 'walk' && l.dir < 0 && l.x < 214).length >= 3`)); await shot(p, 2, '[272, 430]');
console.log(await until(p, `${alive}.some((l) => l.state === 'slant' && l.y > 478)`)); await shot(p, 3, `[${alive}.find((l) => l.state === 'slant').x + 40, ${alive}.find((l) => l.state === 'slant').y - 30]`);
console.log(await until(p, `${alive}.some((l) => l.state === 'tunnel' && l.x > 140)`)); await shot(p, 4, `[${alive}.find((l) => l.state === 'tunnel').x, ${alive}.find((l) => l.state === 'tunnel').y - 30]`);
console.log(await until(p, `${alive}.some((l) => l.state === 'build' && l.q >= 6)`)); await shot(p, 5, `[${alive}.find((l) => l.state === 'build').x + 10, 520]`);
console.log(await until(p, `!${alive}.some((l) => l.state === 'build') && G.door > 0.95 && ${alive}.filter((l) => l.state === 'walk' && l.x > 335 && l.y < 546 && l.y > 500).length >= 4`)); await shot(p, 6, '[405, 515]');
console.log(await until(p, `${alive}.some((l) => l.state === 'exit' && l.t > l.wave + 1.06 && l.t < l.wave + 1.13)`)); await shot(p, 7, '[420, 505]');
console.log(await until(p, 'G.over', 300)); console.log('end', await p.evaluate(() => JSON.stringify({home: window.__demo.home, lost: window.__demo.lost, time: window.__demo.time})));
await p.close();
p = await open();
await p.evaluate(() => window.__reset(false));
console.log(await until(p, `G.time > 5 && ${alive}.some((l) => (l.state === 'fall' && l.y > 454 && l.x > 320) || (l.state === 'dead' && l.how === 'water'))`, 40)); await shot(p, 8, '[325, 440]');
await b.close();
