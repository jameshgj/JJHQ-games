// As pageshots.mjs, but with the page's zoom button pressed first so that the whole level is in view, as a player sees it after the opening look.
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const [pack, out, ...ts] = process.argv.slice(2);
const times = ts.map(Number);
const url = pathToFileURL(path.resolve(pack, 'index.html')).href + '?qa=1&level=home-before-dark';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 3, hasTouch: true});
await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
await p.goto(url, {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 60000});
await p.evaluate(() => window.__showMe());
await p.evaluate(() => window.__qaStep(0.5));
const z0 = await p.evaluate(() => JSON.stringify(window.__demo.view));
await p.click('#zoom'); await p.evaluate(() => { for (let k = 0; k < 20; k++) window.__qaStep(0.1); });
const z1 = await p.evaluate(() => JSON.stringify(window.__demo.view));
console.log('view before', z0, 'after zoom press', z1);
let now = 2.5;
for (const t of times) {
  await p.evaluate((d) => { for (let k = 0; k < Math.round(d / 0.1); k++) window.__qaStep(0.1); }, t - now); now = t;
  const s = await p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), lems: G.lems.filter((l) => l.alive).map((l) => l.id + ':' + l.state + '@' + Math.round(l.x) + ',' + Math.round(l.y)).join(' ')}; });
  await p.screenshot({path: path.join(out, 'pagewide_t' + String(t).padStart(2, '0') + '.png')});
  console.log('page time', t, JSON.stringify(s));
}
await b.close();
