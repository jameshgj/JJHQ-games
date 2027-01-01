// Checks a packed page opened straight from disk: from its start card every level plays its own solution ("Show me") to all ten home,
// also with the speed button at 4x (which does not change the demo's pace), rapid and one-by-one level switching leaves nothing behind, film mode still works, and there are no console
// errors but the blocked web font. Time is moved with __qaStep (?qa=1). Works for any number of levels from two up: the build's own list
// (T2), which must keep the order of engine/levels.js and start with the ten of A6.
// Usage: node tests/check_packed.mjs <packed folder> [--http]
// --http serves the folder from inside the test and opens that address; without it the page is opened from disk (with
// TAPS 2.6 a level's pictures are fetched from files beside the page, LD3, which a page from disk may not be allowed to do).
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url'; import fs from 'node:fs'; import http from 'node:http';
import {LISTED, numberOf, barOf} from './lib/levels.mjs';
// the level list is the build's own (the pack writes it into index.html); the order is judged against A6 below
const listed = /\bnames = (\[[^\]]*\]);/.exec(fs.readFileSync(path.resolve(process.argv[2], 'index.html'), 'utf8'));
if (!listed) { console.error('no level list found in the build\'s index.html'); process.exit(2); }
const LEVELS = JSON.parse(listed[1]);
const A6 = ['Dig Down', 'Stand Guard', 'Soft Landing', 'Turn Back', 'First Snow', 'Up and Over', 'Hold the Line', 'Two Ways Down', 'The Long Way Round', 'Home Before Dark'];
const LEVEL = Object.fromEntries(LEVELS.map((n) => [n, JSON.parse(fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../levels', n, 'level.json'), 'utf8'))]));
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
// --http: the build served from inside this test instead of opened from disk (with TAPS 2.6 a level's pictures are fetched
// from files beside the page, LD3, which a page opened from disk may not be allowed to do)
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream'};
async function serve(dir) {
  const server = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
    if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, {'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'content-length': fs.statSync(f).size}); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); server.unref();
  return {server, url: 'http://127.0.0.1:' + server.address().port + '/index.html'};
}
const DIR = path.resolve(process.argv[2]), SERVED = process.argv.includes('--http') ? await serve(DIR) : null;
const base = SERVED ? SERVED.url : pathToFileURL(path.join(DIR, 'index.html')).href, url = base + '?qa=1';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1, hasTouch: true});
const errs = [], font = (s) => s.includes('fonts.googleapis.com'); let bad = 0;
p.on('console', (m) => { if (m.type() === 'error' && !font(m.location().url || '')) errs.push(m.text() + ' ' + (m.location().url || '')); }); p.on('pageerror', (e) => errs.push('PAGE ' + e.message));
await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) || (SERVED && r.url().startsWith(new URL('.', base).href)) ? r.continue() : r.abort()));
const check = (ok, what) => { console.log((ok ? 'ok    ' : 'FAIL  ') + what); if (!ok) bad++; };
// (and, with TAPS 2.6, until the level's picture is here: before that Play does nothing, LD3)
const idle = 'getComputedStyle(document.getElementById("loading")).display === "none" && (!window.__demo?.loading || window.__demo.loading.level === "here")';
const ready = () => p.waitForFunction('window.__demo && window.__demo.view && ' + idle, {timeout: 60000});
const at = (name) => p.waitForFunction('window.__demo.level?.text.name === ' + JSON.stringify(name) + ' && ' + idle, {timeout: 60000});
const state = () => p.evaluate(() => { const G = window.__demo; return {name: G.level.text.name, card: G.card?.kind ?? null, time: G.time, home: G.home, lost: G.lost, lems: G.lems.length, parts: G.parts.length + G.clouds.length + G.rings.length, auto: G.auto, paused: G.paused, over: G.over, total: G.level.total}; });
const press = (sel) => p.click(sel);
const step = (s) => p.evaluate((s) => window.__qaStep(s), s);
// "Show me" on the start card, then the demo to its end: at most five minutes of page time
const play = async (faster) => {
  await p.evaluate(() => window.__showMe());
  if (faster) { await step(3); await press('#fast'); await press('#fast'); }
  const r = await p.evaluate(() => { const G = window.__demo; for (let i = 0; i < 600 && !G.over; i++) window.__qaStep(0.5); return {name: G.level.text.name, card: G.card?.kind, over: G.over, home: G.home, lost: G.lost, total: G.level.total, words: document.getElementById('cardText').textContent}; });
  return r;
};
// 2.4: the start card gives number, name and pass mark and no opening words; "Lesson" nowhere; no Finish in play
const words = () => p.evaluate(() => ({all: document.title + ' ' + document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[title],[alt]')].map((e) => ['aria-label', 'title', 'alt'].map((a) => e.getAttribute(a) ?? '').join(' ')).join(' '), card: document.getElementById('card').innerText, finish: [...document.querySelectorAll('#finish')].filter((e) => e.getBoundingClientRect().width > 1 && getComputedStyle(e).visibility !== 'hidden').length, line: window.__demo.drawn?.line, say: window.__demo.say}));
const card24 = async (name) => {
  const w = await words(), level = Object.values(LEVEL).find((l) => l.text.name === name), t = level.text, no = numberOf(level);
  const bad = [t.start, t.lostHint].flatMap((x) => String(x).split(/(?<=\.)\s+/)).map((x) => x.trim()).filter((x) => x.length > 12 && w.all.includes(x));
  check(w.card.includes('Level ' + no) && w.card.includes(name) && /\b(8|eight)\b/i.test(w.card.replace('Level ' + no, '')) && !bad.length, 'start card: "Level ' + no + '", name, pass mark, no opening words (' + JSON.stringify(w.card.replace(/\s+/g, ' ')) + ')');
  check(!/lesson/i.test(w.all) && !w.finish, name + ': the word "Lesson" nowhere, no Finish button');
};
const report = (r, what) => check(r.over && r.home === r.total && r.card === 'watched' && /That is one way\./.test(r.words), what + r.name + ': home ' + r.home + ' of ' + r.total + ', lost ' + r.lost);

await p.goto(url, {waitUntil: 'load'}); await ready();
const first = await state();
check(first.card === 'start' && first.paused && !first.auto && first.time === 0, 'opens on a start card, nothing playing');
const arrows = await p.evaluate(() => getComputedStyle(document.getElementById('next')).display !== 'none');
check(arrows, 'arrows are shown');
const names = [first.name];
for (;;) {       // go round once to learn the levels, playing each, then again with Faster pressed during the demo
  await card24((await state()).name);
  report(await play(false), '');
  const was = (await state()).name;
  await press('#next'); await p.waitForFunction('window.__demo.level.text.name !== ' + JSON.stringify(was) + ' && ' + idle);
  await press('#prev'); await at(was);
  report(await play(true), 'with the speed at 4x, ');
  await press('#next'); await p.waitForFunction('window.__demo.level.text.name !== ' + JSON.stringify(was) + ' && ' + idle);
  const s = await state();
  check(s.card === 'start' && s.time === 0 && s.lems === 0 && s.parts === 0 && !s.over && !s.auto, 'starts clean: ' + s.name);
  if (s.name === names[0]) break;
  names.push(s.name);
}
const want = LEVELS.map((n) => LEVEL[n].text.name);
check(names.join() === want.join() && LEVELS.join() === LISTED.filter((n) => LEVELS.includes(n)).join() && want.slice(0, 10).join() === A6.slice(0, want.length).join(),
  LEVELS.length + ' levels, all reached by the arrows, in the list\'s order, the first ten those of A6: ' + names.join(', '));
// the demo keeps its own pace whatever the speed button says
const pace = async (presses) => { await press('#next'); await at(names[1]); await press('#prev'); await at(names[0]); await p.evaluate(() => window.__showMe()); for (let k = 0; k < presses; k++) await press('#fast'); await step(10); return (await state()).time; };
const paces = [await pace(0), await pace(1), await pace(2)];
check(paces.every((t) => Math.abs(t - paces[0]) < 1e-9 && t > 0), 'demo pace with the speed button at 1x, 2x, 4x: ' + paces.map((t) => t.toFixed(2)).join(' / '));
await press('#next'); await at(names[1]); await press('#prev'); await at(names[0]);
// five switches one after another, each in the middle of the demo, then as many more as it takes to be back on the first level
let i = 0;
const busy = async () => { await p.evaluate(() => window.__showMe()); await step(8); };
for (const id of ['next', 'next', 'prev', 'next', 'next']) {
  await busy(); await press('#' + id); i = (i + (id === 'next' ? 1 : -1) + names.length) % names.length; await at(names[i]);
}
while (i !== 0) { await busy(); await press('#next'); i = (i + 1) % names.length; await at(names[i]); }
check((await state()).name === names[0], 'five switches and the way round end on the first level');
report(await play(false), 'after five switches, ');
// quick taps without waiting for any level to load: the last one asked for wins. Two more than a full round, so it does not end where it began
const taps = names.length + 2;
await p.evaluate((n) => { for (let k = 0; k < n; k++) document.getElementById('next').click(); }, taps);
await at(names[taps % names.length]); await new Promise((ok) => setTimeout(ok, 1500));
check((await state()).name === names[taps % names.length], taps + ' quick taps land on ' + names[taps % names.length]);
// one button press does one thing: listeners have not piled up
await press('#cardA');
const toggles = await p.evaluate(() => { const b = document.getElementById('pause'); b.click(); const a = window.__demo.paused; b.click(); return [a, window.__demo.paused, [...document.querySelectorAll('#tray .job')].map((j) => j.dataset.job).join()]; });
check(toggles[0] === true && toggles[1] === false && toggles[2] === barOf(LEVEL[LEVELS[taps % names.length]]).join(), 'pause toggles once per press; the job bar holds the jobs of the level in hand, ' + names[taps % names.length] + ': ' + toggles[2]);
// the address can name the level
await p.goto(url + '&level=stand-guard', {waitUntil: 'load'}); await ready();
check((await state()).name === 'Stand Guard', 'level= in the address');
await press('#cardA'); await step(3);
const playing = await words();
check(!playing.finish && playing.say === '' && playing.line === null, 'in play with nothing to say: the line is empty and hidden, no Finish ("' + playing.say + '", ' + JSON.stringify(playing.line) + ')');
// film mode goes straight into the demo and is moved by __film
await p.goto(base + '?level=dig-down&film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function" && ' + idle, {timeout: 60000});
const f = await p.evaluate(() => { const G = window.__demo; for (let i = 0; i < 9000 && !G.over; i++) window.__film(1 / 30); return {home: G.home, total: G.level.total, over: G.over}; });
check(f.over && f.home === f.total, 'film mode plays the demo: home ' + f.home + ' of ' + f.total);
check(!errs.length, 'console errors: ' + (errs.length ? errs.join(' | ') : 'none'));
await b.close(); SERVED?.server.close(); process.exit(bad ? 1 : 0);
