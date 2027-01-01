// phone screenshots of the packed page playing this level's own solution. usage: node shots.mjs <pack folder> <out folder> [WxH]
// The pack is a scratch copy of the game in which this level stands in for home-before-dark (the last level of the list).
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url'; import fs from 'node:fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, size = '390x844'] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
fs.mkdirSync(out, {recursive: true});
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: w, height: h, deviceScaleFactor: 2, hasTouch: true});
await p.goto(pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=home-before-dark', {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && window.__demo.level && (!window.__demo.loading || window.__demo.loading.level === "here")', {timeout: 60000});
console.log(await p.evaluate(() => window.__demo.level.text.name));
await p.screenshot({path: path.join(out, '0_start.png')});
await p.evaluate(() => window.__showMe());
let t = 0; const at = (s) => p.evaluate((s) => { const G = window.__demo; let n = 0; while (G.time < s && !G.over && n++ < 4000) window.__qaStep(0.05); return [G.time, G.home, G.lost]; }, s);
for (const [s, name] of [[4, '1_out'], [9.6, '2_guard'], [12, '3_gliding'], [23, '4_building'], [32, '5_tunnel'], [42, '6_landing'], [60, '7_home']]) {
  const r = await at(s); await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); await p.screenshot({path: path.join(out, name + '.png')}); console.log(name, r.map((v) => +v.toFixed(1)).join(' '));
}
await b.close();
