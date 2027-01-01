// Pictures of Level 13 in the real page (scratch pack), phone size: the demo's own taps given through the rules, whole level in view
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true});
await p.goto(pathToFileURL(path.resolve('pack/index.html')).href + '?qa=1&level=step-by-step', {waitUntil: 'load'});
await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 60000});
await new Promise((r) => setTimeout(r, 800)); await p.screenshot({path: 'look_0.png'});
await p.evaluate(() => { const c = [...document.querySelectorAll('button')].find((x) => /^play$/i.test(x.textContent.trim())); c?.click(); });
await p.evaluate(() => { for (let i = 0; i < 8; i++) window.__qaStep(0.5); });
const F = 520, out = [];
const give = (job, test) => p.evaluate((job, test) => { const G = window.__demo, f = new Function('b', 'G', 'return ' + test); for (let i = 0; i < 2400; i++) { const l = G.lems.find((x) => x.alive && x.state === 'walk' && f(x, G)); if (l) { const ok = window.__give ? window.__give(l, job) : null; return [job, l.id, Math.round(l.x), Math.round(l.y), +G.time.toFixed(1), ok]; } window.__qaStep(1 / 30); } return [job, 'never']; }, job, test);
out.push(await give('guard', 'b.dir > 0 && b.x >= 380')); out.push(await give('build', 'b.dir < 0 && b.y === 520 && b.x <= 246 && b.x > 236'));
await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__qaStep(1); }); await p.screenshot({path: 'look_1.png'});
out.push(await give('build', 'b.dir < 0 && b.y <= 493 && b.x <= 150 && b.x > 128 && !G.lems.some((l) => l.state === "build")'));
await p.evaluate(() => { for (let i = 0; i < 16; i++) window.__qaStep(1); }); await p.screenshot({path: 'look_2.png'});
console.log(JSON.stringify(out), JSON.stringify(await p.evaluate(() => { const G = window.__demo; return {t: G.time, home: G.home, lost: G.lost, counts: G.counts, give: typeof window.__give}; }))); await b.close();
