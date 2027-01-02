// Twelve stills of the packed page at phone size, each the first time its condition on the game's state holds.
// usage: node pageshots.mjs <packed folder> <out folder>
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url'; import fs from 'node:fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=last-light';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
async function open() {
  const p = await b.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true});
  await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
  p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  await p.goto(url, {waitUntil: 'load'});
  await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none" && (!window.__demo.loading || window.__demo.loading.level === "here")', {timeout: 60000});
  return p;
}
// A = the living, S = number 0. cond and cam are expressions of G, A, S, h (the first of A that the condition means)
const pre = 'const A = G.lems.filter((l) => l.alive), S = G.lems.find((l) => l.id === 0); ';
const M = {
  1: ['G.time >= 5', '[360, 320]'],
  2: ['A.filter((l) => l.x > 235 && l.x < 320 && l.y > 345 && l.y < 410).length >= 3', '[272, 350]'],
  3: ['S && S.alive && S.gliding && S.y >= 400', '[S.x + 20, S.y]'],
  4: ['S && S.state === "build" && S.q >= 4 && S.x > 60 && S.x < 130 && S.y > 420 && S.y < 505', '[S.x + 20, S.y - 20]'],
  5: ['S && S.state === "tunnel" && S.x > 138 && S.x < 160 && Math.abs(S.y - 490) < 15', '[S.x + 15, S.y - 15]'],
  6: ['A.some((l) => l.state === "build" && l.q >= 3 && l.x > 170 && l.x < 245 && l.y > 480 && l.y < 550)', '[205, 500]'],
  7: ['A.filter((l) => l.id > 0 && l.state === "fall" && l.x > 215 && l.x < 245 && l.y > 420 && l.y < 500).length >= 1 && G.time > 55', '[195, 450]'],
  8: ['A.some((l) => l.state === "guard" && Math.abs(l.y - 632) < 8 && l.x > 360) && A.filter((l) => l.state !== "guard" && l.x > 340 && Math.abs(l.y - 632) < 30).length >= 2', '[385, 620]'],
  9: ['A.some((l) => l.state === "slant" && l.y > 662 && l.x > 200 && l.x < 290)', '[245, 640]'],
  10: ['A.some((l) => l.state === "guard" && Math.abs(l.y - 812) < 8 && l.x < 130) && A.filter((l) => l.state === "walk" && l.dir > 0 && l.y > 790 && l.y < 822 && l.x > 95 && l.x < 300).length >= 3', '[120, 790]'],
  11: ['A.some((l) => l.state === "exit" && l.t > l.wave + 1.06 && l.t < l.wave + 1.13)', '[358, 790]'],
  13: ['G.time >= 10', null],
  14: ['A.some((l) => l.id === 5 && l.state === "fall" && l.x < 130 && l.y > 430 && l.y < 490)', '[90, 420]'],
  12: ['G.time > 3 && A.some((l) => l.state === "fall" && l.x < 130 && l.y > 400 && l.y < 520)', '[110, 370]'],
};
async function shot(p, n) {
  if (M[n][1]) await p.evaluate((pre, cam) => { const G = window.__demo, c = new Function('G', pre + 'return ' + cam)(G); G.camHold = 1e12; G.cam = {x: c[0], y: c[1], z: 2.05}; G.camTo = {...G.cam}; window.__qaStep(0.001); }, pre, M[n][1]);
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + (l.gliding ? '~' : '') + (l.state === 'build' ? '#' + l.q : '') + '@' + Math.round(l.x) + ',' + Math.round(l.y) + (l.dir > 0 ? '>' : '<')).join(' ')}; });
  await p.screenshot({path: path.join(out, 'shot' + n + '.jpg'), type: 'jpeg', quality: 90});
  console.log('shot', n, JSON.stringify(s));
  await p.evaluate(() => { window.__demo.camHold = 0; });
}
// step until one of the wanted moments holds (or the level is over), take it, go on
async function run(p, want, max = 300) {
  while (want.length) {
    const n = await p.evaluate((pre, list, max) => { const G = window.__demo; const fs = list.map(([k, c]) => [k, new Function('G', pre + 'return !!(' + c + ')')]); for (let t = 0; t < max; t += 0.05) { for (const [k, f] of fs) if (f(G)) return k; if (G.over) return null; window.__qaStep(0.05); } return null; }, pre, want.map((k) => [k, M[k][0]]), max);
    if (n === null) break;
    await shot(p, n); want.splice(want.indexOf(n), 1);
  }
  if (want.length) console.log('NOT REACHED', want.join(' '));
}
const only = process.argv.slice(4).map(Number), pick = (l) => (only.length ? l.filter((k) => only.includes(k)) : l);
let p = await open();
await p.evaluate(() => window.__showMe());
await run(p, pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]));
console.log('end', await p.evaluate(() => JSON.stringify({home: window.__demo.home, lost: window.__demo.lost, time: window.__demo.time, over: !!window.__demo.over})));
await p.close();
if (pick([12]).length) { p = await open(); await p.evaluate(() => window.__reset(false)); await run(p, [12], 40); await p.close(); }
if (pick([13]).length) { p = await open(); await p.evaluate(() => { window.__showMe(); window.__demo.wide = true; }); await run(p, [13], 40); console.log('view', await p.evaluate(() => JSON.stringify(window.__demo.cam))); await p.close(); }
if (pick([14]).length) { p = await open(); await p.evaluate(() => window.__reset(false)); await run(p, [14], 60); }
await b.close();
