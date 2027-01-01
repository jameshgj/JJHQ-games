// Phone QA of a packed build: real touches in headless Chrome at three phone sizes. It changes nothing in the game.
//   cd /home/claude/work && node critter/tests/phone_qa.mjs <part> [--build out/preview] [--out out/qa]
// Parts: play (win every level by tapping, with pictures and layout measures), wrong (a wrong move, restart, win),
//        controls ("controls 360"), chosen (lemming first), landscape, speed (frame times), load, lasting, sheet,
//        fix (menus clear of the action; --order job|lemming|every: 'every' taps the job button before every lemming),
//        v22 (job in hand, nothing slows the clock, pressed flash, speed button, pause bar, arrows; "v22 360"),
//        same (each level by taps at 1x, 2x and 4x on a stopped clock: the same result). "play 360" runs one size only.
// --levels a,b,c: the level-by-level parts (play, wrong, landscape, speed, lasting, fix, same) go over these only.
// --with26: the page has TAPS 2.6 (the start card's button reads "Loading…" for a moment; a sound button on the pause bar).
// --http: serve the build from inside the test and open that address (without it the build is opened from disk).
// Nothing a player can tap starts the demo (TAPS A2). Where a check is about watching, it is made on a second page opened
// with ?qa=1 (stopped clock) and the demo is started by the test itself, window.__showMe().
// A level opens on its start card; a job stays in hand while any are left; a win here means all ten home.
// Each part saves results_<part>.json and pictures under <out>. Jobs are only ever given by touching the screen.
// Every level's own demo.js is used only to decide when to tap and whom.
import {createRequire} from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import zlib from 'node:zlib'; import http from 'node:http';
import {spawn, execFileSync} from 'node:child_process'; import {pathToFileURL, fileURLToPath} from 'node:url';
import {levelsIn} from './lib/levels.mjs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(HERE, '..');
const argv = process.argv.slice(2), flag = (n) => { const i = argv.indexOf('--' + n); if (i >= 0) argv.splice(i, 1); return i >= 0; }, WITH26 = flag('with26'), HTTP = flag('http'), opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv.splice(i, 2)[1]; };
const BUILD = path.resolve(opt('build', '/home/claude/work/out/preview_next5')), OUT = path.resolve(opt('out', '/home/claude/work/out/qa'));
const ORDER = opt('order', 'job');       // fix part: 'job' taps the job button first, 'lemming' the lemming first, 'every' the job again before every lemming
const PICKED = opt('levels', null);       // taken out here, so that it is not read as one of the words below
const PART = argv[0] || 'play', ONLY = argv[1], ONLY2 = argv[2];
const SHOTS = path.join(OUT, 'shots'); fs.mkdirSync(SHOTS, {recursive: true});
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
const SERVED = HTTP ? await serve(BUILD) : null, URL0 = SERVED ? SERVED.url : pathToFileURL(path.join(BUILD, 'index.html')).href;
const SIZES = [[360, 640], [390, 844], [430, 932]];
const IDS = levelsIn(BUILD);       // T2: the levels the build holds, in the page's order
// --levels a,b,c: the parts that go level by level go over these only (a split run); a single level can still be the third word
const PICK = PICKED?.split(',').filter(Boolean) ?? null;
if (PICK?.some((n) => !IDS.includes(n))) { console.error('Not a level of this build: ' + PICK.filter((n) => !IDS.includes(n)).join(', ') + '. It holds: ' + IDS.join(', ')); process.exit(2); }
const RUN = PICK ? IDS.filter((n) => PICK.includes(n)) : IDS;
const NAME = Object.fromEntries(IDS.map((n) => [n, JSON.parse(fs.readFileSync(path.join(GAME, 'levels', n, 'level.json'), 'utf8')).text.name]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], extra = {};
const save = () => fs.writeFileSync(path.join(OUT, 'results_' + PART + (ONLY ? '_' + ONLY : '') + (ONLY2 ? '_' + ONLY2 : '') + (ORDER === 'job' ? '' : '_' + ORDER + 'first') + (PICK ? '_' + RUN[0] + '+' + (RUN.length - 1) : '') + '.json'), JSON.stringify({results, extra, load: os.loadavg(), when: new Date().toISOString()}, null, 1));
const check = (name, ok, detail = '') => { results.push({name, status: ok === null ? 'not testable' : ok ? 'pass' : 'fail', detail}); console.log((ok === null ? 'n/t   ' : ok ? 'ok    ' : 'FAIL  ') + name + (detail ? '  :: ' + detail : '')); save(); };
const note = (key, val) => { extra[key] = val; console.log('note  ' + key + ' ' + JSON.stringify(val)); save(); };

const browser = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 600000});

// a phone-like page. Only file:, data: and our own local server are let through, so the web font is blocked.
async function phone(w, h, {url = URL0, intercept = true, before} = {}) {
  const p = await browser.newPage();
  await p.setViewport({width: w, height: h, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  const log = [];
  const font = (s) => /fonts\.(googleapis|gstatic)\.com/.test(s);
  p.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warn') && !font(m.location().url || '') && !font(m.text())) log.push(m.type() + ': ' + m.text().slice(0, 200)); });
  p.on('pageerror', (e) => log.push('pageerror: ' + e.message));
  if (intercept) { await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):|^http:\/\/localhost:8788/.test(r.url()) || (SERVED && r.url().startsWith(new URL('.', URL0).href)) ? r.continue() : r.abort())); }
  if (before) await p.evaluateOnNewDocument(before);
  p.log = log; p.cdp = await p.createCDPSession();
  await p.goto(url, {waitUntil: 'load', timeout: 180000});
  await ready(p);
  return p;
}
const READY = 'window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"';
const ready = (p) => p.waitForFunction(READY, {timeout: 180000});
const kind = (p) => p.evaluate(() => window.__demo.card?.kind ?? null);
// LD3 (2.6): the start card's button does nothing while it reads "Loading…"
const playReady = (p) => (WITH26 ? p.waitForFunction(() => window.__demo.card?.kind !== 'start' || /^Play/.test(document.getElementById('cardA').textContent.trim()), {timeout: 60000, polling: 50}) : null);
// Z1: the opening look. A tap during it would only skip it, so it is waited out
const opened = (p) => p.waitForFunction('!window.__demo.intro', {timeout: 60000, polling: 50});
// a fresh game in the player's hands, from whatever is on the screen
async function restart(p) {
  const k = await kind(p);
  if (k === 'start') await playReady(p);
  if (k === 'start' || k === 'watched' || k === 'watching') await tap(p, '#cardA');
  else if (k === 'end') await tap(p, '#endAgain');
  else { await tap(p, '#again'); if (await kind(p) === 'leave') await tap(p, '#cardA'); }
  await opened(p);
}
// the demo, which only a tester can start, on its own page with the stopped clock
async function demoPage(w, h, id) {
  const q = await phone(w, h, {url: URL0 + '?qa=1&level=' + id});
  await playReady(q);
  await q.evaluate(() => { window.__showMe(); window.__qaStep(0); });
  return q;
}
const step = (p, s) => p.evaluate((s) => window.__qaStep(s), s);
const showMeWords = (p) => p.evaluate(() => /show\s*me/i.test(document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[title]')].map((e) => (e.getAttribute('aria-label') ?? '') + ' ' + (e.getAttribute('title') ?? '')).join(' ')));
// an arrow, answering "Leave this game?" if it is asked
async function arrow(p, id) {
  const was = await p.evaluate(() => window.__demo.level.text.name);
  await tap(p, '#' + id); if (await kind(p) === 'leave') await tap(p, '#cardA');
  await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n, {timeout: 60000}, was); await ready(p); await wait(150);
}
// the start card of the level now open
async function startCard(p) { if (await kind(p) !== 'start') { await arrow(p, 'next'); await arrow(p, 'prev'); } }
const touch = (p, type, pts) => p.cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y, id]) => ({x, y, id: id ?? 0, radiusX: 8, radiusY: 8, force: 1}))});
async function tapAt(p, x, y) { await touch(p, 'touchStart', [[x, y]]); await wait(25); await touch(p, 'touchEnd', []); }
const centre = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
async function tap(p, sel) { await tapAt(p, ...(await centre(p, sel))); await wait(60); }
const jobSel = (j) => '#tray [data-job="' + j + '"]';       // T1: the bar holds only the level's jobs
// J4: a tap that finds none left. A level's bar has no such button until one is used up, so the count is 0 for the length of the tap
async function tapNone(p, job) {
  const had = await p.evaluate((j) => { const G = window.__demo, n = G.counts[j]; G.counts[j] = 0; return n; }, job);
  await tap(p, jobSel(job));
  await p.evaluate((j, n) => { window.__demo.counts[j] = n; }, job, had);
}
const state = (p) => p.evaluate(() => { const G = window.__demo, q = (id) => document.getElementById(id);
  return {name: G.level.text.name, card: G.card?.kind ?? null, chosen: G.chosen?.id ?? null, endTitle: q('endTitle').textContent, clock: G.clock, time: G.time, home: G.home, lost: G.lost, out: G.lems.filter((b) => b.alive).length, over: G.over, auto: G.auto, paused: G.paused, speed: G.speed, job: G.job, sel: G.sel,
    counts: {...G.counts}, cam: {...G.cam}, say: G.say, need: G.level.need, total: G.level.total, wide: G.wide, zoomed: G.zoomed,
    end: getComputedStyle(q('end')).display !== 'none', zoomOn: q('zoom').classList.contains('on'), fastOn: q('fast').classList.contains('on')}; });
// where a lemming's middle is on the screen, and what is on top there
const where = (p, id) => p.evaluate((id) => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), l = G.lems.find((b) => b.id === id && b.alive); if (!l) return null;
  const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, on = x >= 0 && x < innerWidth && y >= 0 && y < innerHeight ? document.elementFromPoint(x, y) : null;
  return {x, y, onCanvas: !!on && on.id === 'view', covered: on ? (on.id || on.className || on.parentElement.id) : 'off screen'}; }, id);

// the level's own solution, put in the page only so it can say when a tap is due
async function solution(p, id) {
  const src = fs.readFileSync(path.join(GAME, 'levels', id, 'demo.js'), 'utf8').replace('export default', 'return');
  await p.evaluate((src) => { window.__sol = new Function(src)(); }, src);
}
async function gotoLevel(p, id) {
  for (let k = 0; k < IDS.length + 1; k++) {
    if (await p.evaluate(() => window.__demo.level.text.name) === NAME[id]) return;
    await arrow(p, 'next');
  }
  throw new Error('could not reach ' + id);
}
// the next step of the solution that is due: {key, job, release, id}, or {done: key} where the lemming already has that glider
const DUE = `((used) => { const G = window.__demo; for (const s of window.__sol) { if (used.includes(s.key)) continue; const b = G.lems.find((x) => x.alive && (!s.release || x.state === 'guard') && s.when(x, G)); if (b) return s.job === 'glide' && b.glide ? {done: s.key} : {key: s.key, job: s.job, release: !!s.release, id: b.id}; } return null; })`;
// a guard is sent walking by tapping it twice
async function releaseByTouch(p, id) {
  for (let k = 0; k < 3; k++) {       // a third: with a job in hand the first may give it to a walker standing on the guard (L1)
    const at = await where(p, id);
    if (!at || !at.onCanvas) return {ok: false, why: 'covered:' + (at && at.covered), at};
    const s = await p.evaluate((id) => ({chosen: window.__demo.chosen?.id, state: window.__demo.lems.find((b) => b.id === id)?.state}), id);
    if (s.state !== 'guard') break;
    if (k === 0 && s.chosen === id) continue;
    await tapAt(p, at.x, at.y); await wait(90);
  }
  const state = await p.evaluate((id) => window.__demo.lems.find((b) => b.id === id)?.state, id);
  return {ok: state !== 'guard', spent: state !== 'guard', state};
}
// one job given as a player does it: the job button, then the lemming. Says what happened.
async function giveByTouch(p, job, id, rescue = true) {
  const s0 = await state(p);
  if (ORDER === 'every' || s0.job !== job) await tap(p, jobSel(job));
  let at = await where(p, id);
  if (!at) return {ok: false, why: 'lemming gone'};
  const innerWidth0 = await p.evaluate(() => innerWidth);
  if (!at.onCanvas) {
    if (!rescue) return {ok: false, why: 'covered:' + at.covered, at};
    // what a player would have to do: pause, spread two fingers on it, drag it clear of the menu, tap it, pinch back, resume
    const under = at.covered, under0 = at;
    await tap(p, '#pause'); at = await where(p, id);
    const cx = Math.min(innerWidth0 - 60, Math.max(60, at.x)), two = async (y, from, to) => { await touch(p, 'touchStart', [[cx - from, y, 0]]); await touch(p, 'touchStart', [[cx - from, y, 0], [cx + from, y, 1]]); for (let k = 1; k <= 8; k++) { const d = from + (to - from) * k / 8; await touch(p, 'touchMove', [[cx - d, y, 0], [cx + d, y, 1]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(80); };
    await two(at.y - 40, 20, 36);
    await touch(p, 'touchStart', [[100, 450]]); for (let k = 1; k <= 8; k++) { await touch(p, 'touchMove', [[100, 450 - k * 22]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(120);
    at = await where(p, id);
    if (!at || !at.onCanvas) { await tap(p, '#pause'); return {ok: false, why: 'covered:' + under + ', still after zoom and drag', at: under0}; }
    await tapAt(p, at.x, at.y); await wait(60); await two(400, 100, 10); await two(400, 100, 10); await tap(p, '#pause');
    (p.rescues ??= []).push({job, id, under, x: Math.round(under0.x), y: Math.round(under0.y)});
  } else { await tapAt(p, at.x, at.y); await wait(50); }
  const r = await p.evaluate((id, job) => { const G = window.__demo, b = G.lems.find((x) => x.id === id); return {count: G.counts[job], sel: G.sel, say: G.say, state: b && b.state, glide: b && b.glide}; }, id, job);
  const spent = r.count < s0.counts[job];
  return {ok: spent && r.sel === id, spent, picked: r.sel, say: r.say, at, state: r.state};     // the job stays in hand while any are left
}
// play the solution. Returns {won, ...}; mid() is called once, paused, after the first tap has had a little while
async function playSolution(p, {mid, limit = 420, label = ''} = {}) {
  const used = [], misses = []; let midDone = !mid; const t0 = Date.now(); p.rescues = [];
  await p.evaluate(() => { clearInterval(window.__trk); const seen = window.__hid = {}; window.__trk = setInterval(() => { const G = window.__demo; if (G.over || G.paused || !G.view) return; const v = G.view, c = document.getElementById('view').getBoundingClientRect();
    for (const l of G.lems) { if (!l.alive) continue; const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, on = x >= 0 && x < innerWidth && y >= 0 && y < innerHeight ? document.elementFromPoint(x, y) : null;
      if (!on || on.id !== 'view') { const k = on ? (on.id || on.className || on.parentElement.id) : 'off screen'; seen[k] = +((seen[k] || 0) + 0.25).toFixed(2); } } }, 250); });
  for (;;) {
    const h = await p.waitForFunction((used, midDone, limit, DUE) => { const G = window.__demo; if (G.over) return {over: true};
      if (G.time > limit) return {timeout: true};
      const due = eval(DUE)(used); if (due) return due;
      if (!midDone && used.length && G.time - G.lastJob > 2.5) return {mid: true};
      return false; }, {polling: 'raf', timeout: 590000}, used, midDone, limit, DUE).then((x) => x.jsonValue());
    if (h.over || h.timeout) break;
    if (h.mid) { midDone = true; await mid(); continue; }
    if (h.done) { used.push(h.done); continue; }
    const r = h.release ? await releaseByTouch(p, h.id) : await giveByTouch(p, h.job, h.id);
    if (r.ok) used.push(h.key);
    else {
      const t = await p.evaluate(() => window.__demo.time);
      misses.push({key: h.key, id: h.id, t: +t.toFixed(1), ...r});
      if (r.spent && h.job !== 'glide') used.push(h.key);       // a glider that went to a neighbour: this one is still due
      else if (misses.length > 40) break;
      else await wait(60);
    }
  }
  const s = await state(p);
  return {won: s.over && s.home === s.total && s.endTitle === 'All ten home!', endTitle: s.endTitle, neededZoomAndDrag: p.rescues, lemmingSecondsHiddenByMenus: await p.evaluate(() => { clearInterval(window.__trk); return window.__hid; }), home: s.home, lost: s.lost, need: s.need, gameTime: +s.time.toFixed(1), realTime: (Date.now() - t0) / 1000, used, misses: misses.slice(0, 8), nMisses: misses.length};
}

// ------------------------------------------------------------------ layout: buttons, clipping, overlaps, what the HUD hides
const measure = (p) => p.evaluate(() => {
  const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const label = (e) => e.getAttribute('aria-label') || e.id || e.textContent.trim().slice(0, 24);
  const box = (r) => ({x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1)});
  const endUp = getComputedStyle(document.getElementById('end')).display !== 'none';
  const buttons = [...document.querySelectorAll('button')].filter(vis).map((e) => { const r = e.getBoundingClientRect(), on = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return {name: label(e), ...box(r), reachable: !!on && (on === e || e.contains(on)), disabled: e.disabled}; });
  const small = buttons.filter((b) => !b.disabled && (b.w < 39.5 || b.h < 39.5)).map((b) => b.name + ' ' + b.w + 'x' + b.h);
  const edge = buttons.filter((b) => b.x < 0.5 || b.y < 0.5 || b.r > innerWidth - 0.5 || b.b > innerHeight - 0.5).map((b) => b.name);
  const overlap = [], tight = [];
  const live = buttons.filter((b) => !endUp || b.reachable);
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], dx = Math.max(a.x - b.r, b.x - a.r), dy = Math.max(a.y - b.b, b.y - a.b);
    if (dx < -0.5 && dy < -0.5) overlap.push(a.name + ' / ' + b.name); else if (Math.max(dx, dy) < 4) tight.push(a.name + ' / ' + b.name + ' gap ' + Math.max(dx, dy).toFixed(1)); }
  const clipped = [], texts = [];
  const walk = document.createTreeWalker(document.getElementById('stage'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const s = n.textContent.trim(), e = n.parentElement; if (!s || !vis(e)) continue;
    const range = document.createRange(); range.selectNodeContents(n); const rs = [...range.getClientRects()]; if (!rs.length) continue;
    const r = {left: Math.min(...rs.map((q) => q.left)), right: Math.max(...rs.map((q) => q.right)), top: Math.min(...rs.map((q) => q.top)), bottom: Math.max(...rs.map((q) => q.bottom))};
    const holder = e.closest('button,.chip,#title,#hint span,#end div,#card,#pauseBar');
    const hr = holder.getBoundingClientRect();
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden') clipped.push('cut off (ellipsis): "' + s + '"');
    else if (r.left < hr.left - 1 || r.right > hr.right + 1 || r.top < hr.top - 2 || r.bottom > hr.bottom + 2) clipped.push('spills out of its box: "' + s.slice(0, 40) + '"');
    if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) clipped.push('off screen: "' + s.slice(0, 40) + '"');
    const on = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2), under = endUp && !e.closest('#end') && !(on && e.contains(on));
    if (!under) texts.push({s, r, e});
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i].r, b = texts[j].r;
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2 && !(endUp && (!!texts[i].e.closest('#end')) !== (!!texts[j].e.closest('#end')))) clipped.push('text on text: "' + texts[i].s.slice(0, 24) + '" / "' + texts[j].s.slice(0, 24) + '"'); }
  // step arrows against the level name beside them
  const t = document.querySelector('#title b'), rg = document.createRange(); rg.selectNodeContents(t); const tr = rg.getBoundingClientRect(), sign = (id) => { const r = document.createRange(); r.selectNodeContents(document.getElementById(id)); return r.getBoundingClientRect(); }, pr = sign('prev'), nr = sign('next');
  const arrowGap = +Math.min(tr.left - pr.right, nr.left - tr.right).toFixed(1);
  return {buttons, small, edge, overlap, tight, clipped, arrowGap, endUp,
    page: {sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight, scale: visualViewport.scale, sx: scrollX, sy: scrollY}};
});
// is the start, the door and anything the solution needs on the screen and clear of the menus, with the whole level in view?
const sights = (p) => p.evaluate(() => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), L = G.level;
  const at = (x, y) => { const sx = c.left + (x - v.x0) * v.z / v.dpr, sy = c.top + (y - v.y0) * v.z / v.dpr, on = sx >= 0 && sx < innerWidth && sy >= 0 && sy < innerHeight ? document.elementFromPoint(sx, sy) : null; return {x: Math.round(sx), y: Math.round(sy), seen: on ? (on.id === 'view' ? 'clear' : 'under ' + (on.id || on.className)) : 'off screen'}; };
  return {start: at(Math.max(0, L.spawn.x), L.spawn.y - 14), door: at(L.door.x, L.door.y - 18), shownX: [Math.round(v.x0), Math.round(v.x0 + c.width * v.dpr / v.z)], shownY: [Math.round(v.y0), Math.round(v.y0 + c.height * v.dpr / v.z)], lemmingCssPx: +(32 * v.z / v.dpr).toFixed(1)}; });
const shot = (p, name) => p.screenshot({path: path.join(SHOTS, name + '.png')});

// ------------------------------------------------------------------ parts
if (PART === 'play') {
  for (const [w, h] of SIZES) {
    if (ONLY && +ONLY !== w) continue;
    const p = await phone(w, h), tag = w + 'x' + h;
    for (const id of RUN) {
      if (ONLY2 && ONLY2 !== id) continue;
      try {
        await gotoLevel(p, id);
        await restart(p); await wait(1600); await solution(p, id);
        await tap(p, '#pause'); await shot(p, tag + '_' + id + '_1start'); note('layout ' + tag + ' ' + id + ' start', await measure(p)); note('sights ' + tag + ' ' + id, await sights(p)); await tap(p, '#pause');
        const mid = async () => { await tap(p, '#pause'); await shot(p, tag + '_' + id + '_2mid'); note('layout ' + tag + ' ' + id + ' mid', await measure(p)); await tap(p, '#pause'); };
        const r = await playSolution(p, {mid});
        await wait(400); await shot(p, tag + '_' + id + '_3end'); note('layout ' + tag + ' ' + id + ' end', await measure(p));
        check('win by tapping ' + tag + ' ' + id, r.won, JSON.stringify(r));
      } catch (e) { check('win by tapping ' + tag + ' ' + id, false, 'harness: ' + e.message); await shot(p, tag + '_' + id + '_err'); }
    }
    check('no console errors or warnings, every level one after another ' + tag, !p.log.length, p.log.join(' | '));
    await p.close();
  }
}

// a lemming that is under the "Tap here to watch the demo" button when its job is due: what does the player's tap do?
if (PART === 'cover') {
  for (const [w, h] of SIZES) {
    const p = await phone(w, h), tag = w + 'x' + h;
    await gotoLevel(p, 'level1'); await restart(p); await solution(p, 'level1');
    const used = []; let done = false;
    while (!done) {
      const d = await p.waitForFunction((used, DUE) => { const G = window.__demo; if (G.over || G.time > 150) return {stop: true}; return eval(DUE)(used) ?? false; }, {polling: 'raf', timeout: 300000}, used, DUE).then((x) => x.jsonValue());
      if (d.stop) break;
      if (d.done) { used.push(d.done); continue; }
      if (d.key !== 'build') { if ((await giveByTouch(p, d.job, d.id)).ok) used.push(d.key); continue; }
      if ((await state(p)).job !== 'build') await tap(p, jobSel('build')); const at = await where(p, d.id), a = await state(p); await shot(p, 'cover_' + tag);
      await tapAt(p, at.x, at.y); await wait(400); const b = await state(p); await shot(p, 'cover_' + tag + '_after');
      check('tapping a lemming never restarts the level ' + tag, !(b.auto && b.time < a.time), 'level1, build due: tap at ' + Math.round(at.x) + ',' + Math.round(at.y) + ' lands on "' + at.covered + '"; game time ' + a.time.toFixed(0) + ' s -> ' + b.time.toFixed(1) + ' s, self-playing ' + b.auto);
      done = true;
    }
    if (!done) check('tapping a lemming never restarts the level ' + tag, null, 'build moment not reached');
    await p.close();
  }
}

if (PART === 'wrong') {
  const WRONG = {level1: ['dig', 'b.state === "walk" && b.y > 280 && b.y < 330 && b.x > 100 && b.x < 140'], 'dig-down': ['dig', 'b.state === "walk" && b.y < 310 && b.x > 150 && b.x < 180'],
    'stand-guard': ['guard', 'b.state === "walk" && b.id === 0 && b.x > 232 && b.x < 260'], 'soft-landing': null, 'turn-back': ['slant', 'b.state === "walk" && b.y < 370 && b.dir > 0 && b.x > 225 && b.x < 250']};
  for (const [w, h] of [[390, 844]]) {
    const p = await phone(w, h);
    for (const id of RUN) {
      if (ONLY && ONLY !== id) continue;
      try {
        await gotoLevel(p, id); await restart(p); await solution(p, id);
        let did;
        if (WRONG[id]) {
          const [job, cond] = WRONG[id];
          const who = await p.waitForFunction('(() => { const b = window.__demo.lems.find((b) => b.alive && ' + cond + '); return b ? {id: b.id} : false; })()', {polling: 'raf', timeout: 120000}).then((x) => x.jsonValue());
          did = await giveByTouch(p, job, who.id); await wait(3000);
        } else {       // soft landing: they walk over the edge without a glider until the pass mark is out of reach
          await p.waitForFunction('window.__demo.over', {polling: 200, timeout: 120000}); did = {spent: true, say: 'gave no gliders'};
        }
        const a = await state(p); await wait(1000); const b = await state(p);
        await shot(p, 'wrong_' + id);
        if (b.over) { note('loss card ' + id, await measure(p)); await shot(p, 'loss_' + id); }
        check('wrong move: taken and game stays responsive ' + id, !!did.spent && (b.over || b.time > a.time + 0.5), 'said "' + b.say + '"; time ' + a.time.toFixed(1) + ' -> ' + b.time.toFixed(1) + (b.over ? '; level over (lost)' : ''));
        await restart(p);
        const c = await state(p);
        check('wrong move: restart is clean ' + id, c.time < 1.5 && !c.over && !c.auto && c.home === 0 && c.lost === 0 && !c.end, JSON.stringify({t: c.time, home: c.home, lost: c.lost, auto: c.auto}));
        const r = await playSolution(p);
        check('wrong move: then win ' + id, r.won, JSON.stringify(r));
      } catch (e) { check('wrong move ' + id, false, 'harness: ' + e.message); }
    }
    check('no console errors or warnings in the wrong-move run', !p.log.length, p.log.join(' | '));
    await p.close();
  }
}

// lemming first: how the choice is made, kept and dropped
if (PART === 'chosen') {
  const [W, H] = ONLY === '360' ? [360, 640] : [390, 844], TAG = W + 'x' + H, p = await phone(W, H);
  const info = () => p.evaluate(() => { const G = window.__demo; return {chosen: G.chosen?.id ?? -1, job: G.job, say: G.say, counts: {...G.counts}, time: G.time, clock: G.clock, auto: G.auto, paused: G.paused, start: G.level.text.start}; });
  const CH = 'Chosen. Pick a job for it.';
  const rate = async (ms = 1500) => { const a = await info(); await wait(ms); const b = await info(); return +((b.time - a.time) / (b.clock - a.clock)).toFixed(2); };       // by the page's clock, not the wall's
  const lem = (id) => p.evaluate((id) => { const b = window.__demo.lems.find((x) => x.id === id); return b && {state: b.state, glide: b.glide, alive: b.alive}; }, id);
  const tapLem = async (id) => { const at = await where(p, id); await tapAt(p, at.x, at.y); await wait(80); return at; };
  const empty = () => p.evaluate(() => { const G = window.__demo, v = G.view; for (let y = innerHeight - 190; y > 120; y -= 12) for (let x = 20; x < innerWidth - 20; x += 12) { if (document.elementFromPoint(x, y)?.id !== 'view') continue; const lx = v.x0 + x * v.dpr / v.z, ly = v.y0 + y * v.dpr / v.z; if (G.lems.every((b) => !b.alive || Math.hypot(b.x - lx, b.y - 14 - ly) > 70)) return [x, y]; } return null; });
  await gotoLevel(p, 'level1');
  const fresh = async (ms = 4500) => { await restart(p); await wait(ms); };
  let a, b, c, r1, r2, r3;
  await fresh(); r1 = await rate(); await tap(p, jobSel('glide')); r2 = await rate(); check('a job just picked does not slow the clock', r2 > 0.85 && r2 < 1.15 && r1 > 0.85 && r1 < 1.15, 'game seconds per second: ' + r1 + ' before, ' + r2 + ' after');
  await fresh(); await tapLem(0); a = await info(); r3 = await rate(); await shot(p, 'chosen_' + TAG + '_ring');
  check('tapping a lemming chooses it: ring and line', a.chosen === 0 && a.say === CH && !a.job, JSON.stringify({chosen: a.chosen, say: a.say}));
  check('choosing a lemming does not slow time', r3 > 0.85 && r3 < 1.15, String(r3));
  await tap(p, jobSel('glide')); await wait(100); b = await info();
  check('lemming first, then job: that lemming gets it at once, nothing left in hand', (await lem(0)).glide && b.counts.glide === a.counts.glide - 1 && b.chosen === -1 && !b.job, 'glide ' + a.counts.glide + ' -> ' + b.counts.glide + ', "' + b.say + '"');
  await shot(p, 'chosen_' + TAG + '_given');
  await fresh(); const c0 = (await info()).clock; await tapLem(0); const who0 = (await info()).chosen; const until = (t) => p.waitForFunction((t) => window.__demo.clock >= t, {polling: 'raf', timeout: 60000}, t); await until(c0 + 5.3); a = await info(); await until(c0 + 6.9); b = await info();
  check('the choice clears after 6 seconds', who0 >= 0 && a.chosen === who0 && b.chosen === -1 && b.say !== b.start, 'at 5.3 s chosen ' + a.chosen + ', at 6.9 s ' + b.chosen + ', line "' + b.say + '"');
  await tap(p, jobSel('glide')); c = await info(); check('after it has cleared, a job button takes the job in hand', c.job === 'glide' && c.counts.glide === b.counts.glide, 'in hand ' + c.job);
  await fresh(7500); await tap(p, '#pause'); await tapLem(0); a = await info(); await tapLem(0); b = await info();
  check('tapping the chosen lemming again lets it go', a.chosen === 0 && b.chosen === -1 && b.say !== b.start, a.chosen + ' then ' + b.chosen + ', line "' + b.say + '"');
  await tapLem(0); const e = await empty(); if (e) { await tapAt(p, ...e); await wait(80); } c = await info();
  check('tapping empty ground lets it go', !!e && c.chosen === -1 && c.say !== c.start, 'tap at ' + e + ', chosen ' + c.chosen);
  await tapLem(0); await tap(p, jobSel('climb')); b = await info();
  check('a job with none left, with a lemming chosen: says so, spends nothing', b.chosen === 0 && !b.job && b.say === 'None of those left.', '"' + b.say + '"');
  await tap(p, jobSel('glide')); await tapLem(0); a = await info(); await tap(p, jobSel('glide')); b = await info(); await shot(p, 'chosen_' + TAG + '_refused');
  check('a refused job gives the reason and spends nothing', b.counts.glide === a.counts.glide && !b.job && b.say === 'It already has a glider.' && b.chosen === 0, '"' + b.say + '", chosen ' + b.chosen);
  await tap(p, jobSel('guard')); c = await info(); check('after a refusal another job can be picked for the same lemming', c.counts.guard === b.counts.guard - 1 && (await lem(0)).state === 'guard', '"' + c.say + '"');
  check('lemming first works while paused', c.paused);
  await fresh(); await tap(p, '#pause'); await tapLem(0); await wait(6800); b = await info(); check('the 6 seconds do not pass while paused', b.chosen === 0); await tap(p, '#pause');
  await fresh(); await tapLem(0); await restart(p); a = await info(); check('start again drops the choice', a.chosen === -1);
  await wait(4500); await tapLem(0); await arrow(p, 'next'); a = await info(); check('changing level drops the choice', a.chosen === -1);
  { const q = await demoPage(W, H, 'level1'); await step(q, 6); const l0 = await q.evaluate(() => window.__demo.lems.find((x) => x.alive)?.id); const at = await where(q, l0); await tapAt(q, at.x, at.y); await wait(80); await step(q, 0);
    const d = await q.evaluate(() => ({auto: window.__demo.auto, chosen: window.__demo.chosen?.id ?? -1})); check('a tap on a lemming while watching chooses nothing', d.auto && d.chosen === -1, JSON.stringify(d)); await q.close(); }
  await gotoLevel(p, 'soft-landing'); await restart(p);
  const falling = await p.waitForFunction(() => { const b = window.__demo.lems.find((x) => x.alive && x.state === 'fall' && x.fall > 60); return b ? {id: b.id} : false; }, {polling: 'raf', timeout: 90000}).then((h) => h.jsonValue());
  await tap(p, '#pause'); await tapLem(falling.id); a = await info(); const tl = Date.now(); await tap(p, '#pause');
  await p.waitForFunction((id) => { const b = window.__demo.lems.find((x) => x.id === id); return !b.alive || b.state === 'dead'; }, {polling: 'raf', timeout: 30000}, falling.id); await wait(100); b = await info();
  check('the choice clears when the lemming is lost', a.chosen === falling.id && b.chosen === -1, 'chosen ' + a.chosen + ' -> ' + b.chosen + ' after ' + (Date.now() - tl) + ' ms');
  await gotoLevel(p, 'dig-down'); await restart(p); await solution(p, 'dig-down');
  for (const key of ['dig1', 'dig2']) { const h = await p.waitForFunction((key) => { const s = window.__sol.find((s) => s.key === key), b = window.__demo.lems.find((x) => x.alive && s.when(x, window.__demo)); return b ? {id: b.id, job: s.job} : false; }, {polling: 'raf', timeout: 90000}, key).then((x) => x.jsonValue()); await giveByTouch(p, h.job, h.id); }
  if ((await state(p)).job) await tapNone(p, (await state(p)).job);       // nothing in hand: only a job with none left does that (J2, J4)
  const near = await p.waitForFunction(() => { const G = window.__demo, D = G.level.door, b = G.lems.find((x) => x.alive && x.state === 'walk' && Math.abs(x.y - D.y) < 8 && (D.x - x.x) * x.dir > 14 && (D.x - x.x) * x.dir < 40); return b ? {id: b.id} : false; }, {polling: 'raf', timeout: 90000}).then((h) => h.jsonValue());
  await tap(p, '#pause'); await tapLem(near.id); a = await info(); await tap(p, '#pause');
  await p.waitForFunction((id) => { const b = window.__demo.lems.find((x) => x.id === id); return !b.alive || b.state === 'exit'; }, {polling: 'raf', timeout: 30000}, near.id); await wait(100); b = await info();
  check('the choice clears when the lemming gets home', a.chosen === near.id && b.chosen === -1, 'chosen ' + a.chosen + ' -> ' + b.chosen);
  check('no console errors or warnings in the lemming-first checks ' + TAG, !p.log.length, p.log.join(' | '));
  await p.close();
}

if (PART === 'controls') {
  const [W, H] = ONLY === '360' ? [360, 640] : [390, 844], X = (x) => x * W / 390, Y = (y) => y * H / 844, TAG = W + 'x' + H;
  const p = await phone(W, H);
  const rate = async (ms = 2000) => { const a = await state(p); await wait(ms); const b = await state(p); return (b.time - a.time) / (b.clock - a.clock); };
  let s, a, b;
  await gotoLevel(p, 'level1');
  s = await state(p); await wait(600); a = await state(p); check('a level waits on its start card', s.card === 'start' && s.paused && a.time === 0 && !a.auto);
  // pause
  await restart(p); await wait(500); await tap(p, '#pause'); a = await state(p); await wait(1500); b = await state(p);
  check('pause stops the game', b.paused && b.time === a.time, 'time ' + a.time.toFixed(2) + ' -> ' + b.time.toFixed(2));
  await tap(p, '#pause'); await wait(800); s = await state(p); check('resume carries on without a jump', !s.paused && s.time > b.time && s.time - b.time < 2, (s.time - b.time).toFixed(2) + ' s of game in 0.8 s');
  // speed
  await wait(5200); const r1 = await rate(); await tap(p, '#fast'); const r2 = await rate(); s = await state(p); await tap(p, '#fast'); const r3 = await rate(); await tap(p, '#fast'); const r4 = await rate();
  check('speed button: 1x, 2x, 4x and back', s.fastOn && r2 / r1 > 1.7 && r2 / r1 < 2.3 && r3 / r1 > 3.3 && r3 / r1 < 4.7 && r4 / r1 < 1.3, 'rates ' + [r1, r2, r3, r4].map((x) => x.toFixed(2)).join(' / '));
  // start again
  await restart(p); s = await state(p); check('start again mid-play', s.time < 0.5 && s.out <= 1 && !s.over && !s.auto && s.counts.glide === 10, JSON.stringify({t: s.time, out: s.out}));
  await tap(p, '#pause'); await restart(p); s = await state(p); check('start again while paused unpauses and shows the pause icon', !s.paused && await p.evaluate(() => document.getElementById('pause').getAttribute('aria-label') === 'Pause'));
  // zoom button in play
  await wait(2500); await tap(p, '#zoom'); await wait(1500); a = await state(p); await tap(p, '#zoom'); await wait(1800); b = await state(p);
  check('zoom button in and out (playing)', a.cam.z > 1.8 && a.zoomOn && b.cam.z < 1.05 && !b.zoomOn, a.cam.z.toFixed(2) + ' then ' + b.cam.z.toFixed(2));
  // pinch
  const pinch = async (from, to, cx = X(195), cy = Y(420)) => { await touch(p, 'touchStart', [[cx - from, cy, 0]]); await touch(p, 'touchStart', [[cx - from, cy, 0], [cx + from, cy, 1]]);
    for (let k = 1; k <= 10; k++) { const d = from + (to - from) * k / 10; await touch(p, 'touchMove', [[cx - d, cy, 0], [cx + d, cy, 1]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(150); };
  await pinch(20, 70); a = await state(p); await pinch(20, 150); await pinch(20, 150); b = await state(p);
  check('pinch in zooms, and stops at its limit', a.cam.z > 1.5 && b.cam.z <= 3.2001 && b.cam.z > 3, a.cam.z.toFixed(2) + ', then ' + b.cam.z.toFixed(2));
  check('zoom button lit after pinching in', b.zoomOn && b.zoomed);
  // drag while zoomed
  const dragPx = async (x0, y0, x1, y1) => { await touch(p, 'touchStart', [[x0, y0]]); for (let k = 1; k <= 10; k++) { await touch(p, 'touchMove', [[x0 + (x1 - x0) * k / 10, y0 + (y1 - y0) * k / 10]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(150); };
  const drag = (x0, y0, x1, y1) => dragPx(X(x0), Y(y0), X(x1), Y(y1));
  a = await state(p); await drag(250, 450, 150, 350); b = await state(p);
  check('drag pans while zoomed', b.cam.x > a.cam.x + 10 && b.cam.y > a.cam.y + 10, 'camera ' + a.cam.x.toFixed(0) + ',' + a.cam.y.toFixed(0) + ' -> ' + b.cam.x.toFixed(0) + ',' + b.cam.y.toFixed(0));
  for (let k = 0; k < 5; k++) await drag(350, 300, 30, 650); a = await state(p); await drag(30, 300, 80, 300); b = await state(p);
  check('after dragging past the edge, dragging back moves at once', Math.abs(b.cam.x - a.cam.x) > 8 || Math.abs(a.cam.x - 240) < 1, 'camera x ' + a.cam.x.toFixed(1) + ' -> ' + b.cam.x.toFixed(1) + ' for a 50 px drag');
  const view = await p.evaluate(() => { const v = window.__demo.view; return {x0: v.x0, y0: v.y0, x1: v.x0 + innerWidth * v.dpr / v.z, y1: v.y0 + innerHeight * v.dpr / v.z}; });
  // up and down the view may now pass the level by the height of the menus, and no further
  const menu = await p.evaluate(() => { const v = window.__demo.view, u = v.dpr / v.z; return {top: document.getElementById('chips').getBoundingClientRect().bottom * u, foot: (innerHeight - document.getElementById('tray').getBoundingClientRect().top) * u}; });
  check('view goes no further than the level and the height of the menus', view.x0 >= -0.5 && view.y0 >= -menu.top - 0.5 && view.x1 <= 480.5 && view.y1 <= 1040.5 + menu.foot, JSON.stringify({view, menu}));
  await pinch(150, 10); await pinch(150, 10); s = await state(p); check('pinch out returns to the whole level and no further', Math.abs(s.cam.z - 1) < 0.01 && !s.zoomOn, 'zoom ' + s.cam.z.toFixed(2));
  a = await state(p); await drag(250, 450, 100, 300); b = await state(p); check('drag at whole-level view scrolls up and down, not sideways', b.cam.x === a.cam.x && b.cam.y > a.cam.y + 10, 'camera y ' + a.cam.y.toFixed(0) + ' -> ' + b.cam.y.toFixed(0));
  s = await state(p); check('page itself never scrolled or zoomed through pinches and drags', await p.evaluate(() => scrollX === 0 && scrollY === 0 && visualViewport.scale === 1));
  // zero-count job
  await restart(p); await tapNone(p, 'dig'); s = await state(p);
  check('tapping a job with none left says so and takes nothing in hand', s.job === null && s.say === 'None of those left.', '"' + s.say + '"');
  await tap(p, jobSel('glide')); await tapNone(p, 'dig'); s = await state(p);
  check('tapping a job with none left while another is in hand: nothing in hand', s.job === null && s.say === 'None of those left.', 'in hand ' + s.job + ', line "' + s.say + '"');
  // empty ground with a job armed
  await restart(p); await wait(4000); await tap(p, jobSel('glide')); a = await state(p); const spot = await p.evaluate(() => { const G = window.__demo, v = G.view; for (let y = innerHeight - 110; y > 120; y -= 8) { const x = innerWidth / 2; if (document.elementFromPoint(x, y)?.id !== 'view') continue; const lx = v.x0 + x * v.dpr / v.z, ly = v.y0 + y * v.dpr / v.z; if (G.lems.every((b) => !b.alive || Math.hypot(b.x - lx, b.y - 14 - ly) > 70)) return [x, y]; } return null; });
  await tapAt(p, ...spot); await wait(80); b = await state(p);
  check('empty ground with a job armed: nothing spent, job stays armed', b.job === 'glide' && b.counts.glide === a.counts.glide, '"' + b.say + '"');
  // drag over a lemming must not give the job
  let who = await p.evaluate(() => window.__demo.lems.find((l) => l.alive).id), at = await where(p, who);
  await dragPx(at.x, at.y, at.x + 60, at.y + 40); b = await state(p); check('a drag that starts on a lemming gives no job', b.counts.glide === a.counts.glide);
  // lemming first, then job
  await restart(p); await wait(4000); who = await p.evaluate(() => window.__demo.lems.find((l) => l.alive).id); at = await where(p, who); await tapAt(p, at.x, at.y); await wait(80); a = await state(p); await tap(p, jobSel('glide')); await wait(100); b = await state(p);
  check('lemming first then job: the job goes to the chosen lemming', b.counts.glide < a.counts.glide, 'hint after choosing: "' + a.say + '"; after the job: "' + b.say + '", glide left ' + b.counts.glide);
  // a near miss: how far from a lemming a tap still counts
  await restart(p); await wait(2500); await tap(p, jobSel('glide')); await tap(p, '#pause'); who = await p.evaluate(() => window.__demo.lems[0].id); at = await where(p, who);
  let reach = 0; for (const d of [10, 20, 26, 29, 33, 40]) { const c0 = (await state(p)).counts.glide; await tapAt(p, at.x, at.y + d); await wait(60); const c1 = (await state(p)).counts.glide; if (c1 < c0 || /glider/.test((await state(p)).say)) reach = d; if (c1 < c0) { await restart(p); await wait(2500); await tap(p, jobSel('glide')); await tap(p, '#pause'); at = await where(p, 0); } }
  note('tap reach css px (below the lemming middle)', reach);
  // two lemmings overlapping
  // one guard job turns the crowd back, which is what makes them cross
  const crossPair = async (bias) => {
    await gotoLevel(p, 'stand-guard'); await restart(p); await solution(p, 'stand-guard');
    const g = await p.waitForFunction(() => { const b = window.__demo.lems.find((x) => x.alive && window.__sol[0].when(x, window.__demo)); return b ? {id: b.id} : false; }, {polling: 'raf', timeout: 100000}).then((h) => h.jsonValue());
    await giveByTouch(p, 'guard', g.id);
    const pair = await p.waitForFunction(() => { const l = window.__demo.lems.filter((b) => b.alive && b.state === 'walk' && b.y > 420);
      for (const a of l) for (const b of l) if (a !== b && a.dir > 0 && b.dir < 0 && b.x - a.x > 6 && b.x - a.x < 10) { document.getElementById('pause').click(); return {a: a.id, b: b.id}; } return false; }, {polling: 'raf', timeout: 100000}).then((h) => h.jsonValue());
    if ((await state(p)).job !== 'guard') await tap(p, jobSel('guard'));
    const A = await where(p, pair.a), B = await where(p, pair.b), x = bias === 'a' ? A.x - 1 : B.x + 1;
    await shot(p, 'overlap_' + bias + '_' + TAG); await tapAt(p, x, A.y); await wait(80); const s = await state(p);
    return {pair, apartCssPx: +(B.x - A.x).toFixed(1), aimed: pair[bias], got: s.sel, say: s.say, A, B};
  };
  for (const bias of ['a', 'b']) { try { const r = await crossPair(bias); check('overlap: the lemming nearest the finger gets the job (' + bias + ')', r.got === r.aimed, JSON.stringify(r)); } catch (e) { check('overlap ' + bias, null, 'no crossing pair: ' + e.message); } }
  // an already-gliding lemming tapped again
  await gotoLevel(p, 'soft-landing'); await restart(p); await wait(6000); await tap(p, '#pause'); await tap(p, jobSel('glide'));
  const two = await p.evaluate(() => window.__demo.lems.filter((b) => b.alive).slice(0, 2).map((b) => b.id));
  at = await where(p, two[0]); await tapAt(p, at.x, at.y); await wait(60); a = await state(p); await tapAt(p, at.x, at.y); await wait(60); b = await state(p);
  note('tap on one that already has the job', {say: b.say, spent: a.counts.glide - b.counts.glide});
  check('a job can be given while paused, and stays in hand', a.counts.glide === 9 && a.paused && a.job === 'glide');
  // second finger during a drag
  await gotoLevel(p, 'level1'); await restart(p); await wait(4000); await tap(p, '#zoom'); await wait(1500); await tap(p, jobSel('glide')); a = await state(p);
  await touch(p, 'touchStart', [[X(200), Y(500), 0]]); for (let k = 1; k <= 5; k++) { await touch(p, 'touchMove', [[X(200) - k * 8, Y(500), 0]]); await wait(16); }
  const c0 = await state(p); await touch(p, 'touchStart', [[X(200) - 40, Y(500), 0], [X(300), Y(450), 1]]); await wait(30); const c1 = await state(p);
  for (let k = 1; k <= 5; k++) { await touch(p, 'touchMove', [[X(200) - 40 - k * 4, Y(500), 0], [X(300) + k * 4, Y(450), 1]]); await wait(16); }
  await touch(p, 'touchEnd', [[X(300) + 20, Y(450), 1]]); await wait(30); const c2 = await state(p); await touch(p, 'touchMove', [[X(100), Y(520), 0]]); await wait(30); await touch(p, 'touchEnd', []); await wait(100); b = await state(p);
  check('second finger during a drag: no jump, no job given', Math.hypot(c1.cam.x - c0.cam.x, c1.cam.y - c0.cam.y) < 20 && b.counts.glide === a.counts.glide, 'camera jump ' + Math.hypot(c1.cam.x - c0.cam.x, c1.cam.y - c0.cam.y).toFixed(1) + ', zoom ' + c0.cam.z.toFixed(2) + ' -> ' + c2.cam.z.toFixed(2));
  await drag(250, 450, 180, 400); const d1 = await state(p); check('drag works again after the two-finger moment', Math.hypot(d1.cam.x - b.cam.x, d1.cam.y - b.cam.y) > 5);
  // previous and next, from every level, mid-play with no job given: no question, and the next level waits on its start card
  const names = []; await gotoLevel(p, 'level1');
  for (const id of ['next', 'next', 'next', 'next', 'next', 'prev', 'prev', 'prev', 'prev', 'prev']) {
    await restart(p); await wait(700); const was = (await state(p)).name; await tap(p, '#' + id); await p.waitForFunction((n) => window.__demo.level.text.name !== n && window.__demo.view, {timeout: 30000}, was).catch(() => {}); await ready(p);
    s = await state(p); names.push({id, from: was, to: s.name, t: +s.time.toFixed(1), card: s.card, ok: s.name !== was && s.time === 0 && !s.auto && s.card === 'start'});
  }
  check('previous and next in mid-play: each opens a start card', names.every((n) => n.ok), names.map((n) => n.id + ':' + n.to).join(', '));
  // with a job given, leaving asks first
  await gotoLevel(p, 'level1'); await restart(p); await wait(3000); await tap(p, jobSel('glide')); at = await where(p, 0); await tapAt(p, at.x, at.y); await wait(60);
  for (const id of ['#next', '#prev', '#again']) {
    a = await state(p); await tap(p, id); b = await state(p); await wait(500); s = await state(p);
    const asked = b.card === 'leave' && s.time === b.time; await tap(p, '#cardB'); s = await state(p);
    check(id + ' with a job given asks first, and Keep playing keeps the game', asked && s.name === a.name && s.card === null && !s.paused && s.counts.glide === a.counts.glide, JSON.stringify({card: b.card, after: s.card}));
  }
  // speed is not carried over
  await tap(p, '#fast'); await arrow(p, 'next'); await restart(p); s = await state(p); check('every game starts at 1x', !s.fastOn && s.speed === 1, 'lit ' + s.fastOn + ', speed ' + s.speed);
  // watching: the test starts the demo itself; nothing on the start card does
  await startCard(p); check('no "Show me" on the start card', !(await showMeWords(p)));
  { const q = await demoPage(W, H, 'level1');
    const pinchQ = async (from, to, cx = X(195), cy = Y(420)) => { await touch(q, 'touchStart', [[cx - from, cy, 0]]); await touch(q, 'touchStart', [[cx - from, cy, 0], [cx + from, cy, 1]]);
      for (let k = 1; k <= 10; k++) { const d = from + (to - from) * k / 10; await touch(q, 'touchMove', [[cx - d, cy, 0], [cx + d, cy, 1]]); await wait(16); } await touch(q, 'touchEnd', []); await wait(150); };
    const on = async (s) => { await step(q, s); await wait(60); return state(q); };
    s = await on(5); check('the demo plays under the watching bar', s.auto && s.card === 'watching' && s.time > 3, JSON.stringify({auto: s.auto, card: s.card, time: s.time}));
    await tap(q, '#zoom'); a = await on(1.5); await tap(q, '#zoom'); b = await on(1.5);
    check('zoom button while watching: whole level and back', Math.abs(a.cam.z - b.cam.z) > 0.5 && a.auto && b.auto, a.cam.z.toFixed(2) + ' then ' + b.cam.z.toFixed(2));
    await tap(q, '#pause'); a = await on(1); b = await on(1); check('pause while watching', a.time === b.time, a.time + ' -> ' + b.time); await tap(q, '#pause');
    await pinchQ(20, 80); s = await on(0.5); check('pinch while watching zooms and the demo keeps playing', s.auto && s.cam.z > 1.5, 'zoom ' + s.cam.z.toFixed(2));
    a = await state(q); await tap(q, jobSel('glide')); b = await on(0); check('a job button while watching does nothing', b.auto && b.job === a.job && b.card === 'watching' && JSON.stringify(a.counts) === JSON.stringify(b.counts), JSON.stringify({job: [a.job, b.job], card: b.card}));
    await tap(q, '#cardA'); s = await on(0); check('Play on the watching bar starts a game for the player', !s.auto && s.card === null && s.time < 1 && !s.paused, JSON.stringify({auto: s.auto, card: s.card, time: s.time}));
    await q.evaluate(() => { window.__showMe(); window.__qaStep(0.5); }); await tap(q, '#again'); s = await on(0); check('start again while watching hands over to the player', !s.auto && s.card === null, JSON.stringify({auto: s.auto, card: s.card}));
    check('no console errors or warnings on the watching page', !q.log.length, q.log.join(' | ')); await q.close(); }
  await shot(p, 'controls_' + TAG + '_after_switching');
  // end card buttons: after a win and after a loss
  const toLoss = async () => { await gotoLevel(p, 'turn-back'); await restart(p); await tap(p, '#fast'); await tap(p, '#fast'); await p.waitForFunction('window.__demo.over', {polling: 200, timeout: 120000}); };
  const toWin = async () => { await gotoLevel(p, 'turn-back'); await restart(p); await solution(p, 'turn-back'); return playSolution(p); };
  for (const [kind, make] of [['loss', toLoss], ['win', toWin]]) {
    await make(); let m = await measure(p); await shot(p, 'card_' + kind + '_' + TAG);
    const texts = await p.evaluate(() => ({title: document.getElementById('endTitle').textContent, text: document.getElementById('endText').textContent, buttons: [...document.querySelectorAll('#end button')].filter((b) => !b.hidden && getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden').map((b) => b.textContent.trim())}));
    note('end card ' + kind, {...texts, blocked: m.buttons.filter((b) => !b.reachable).map((b) => b.name)});
    check('end card after a ' + kind + ': title and buttons', kind === 'win' ? texts.title === 'All ten home!' && texts.buttons.join() === 'Next level,Play again' : texts.buttons.join() === 'Play again', JSON.stringify(texts));
    check('no "Show me" on the end card after a ' + kind, !(await showMeWords(p)));
    await tap(p, '#endAgain'); s = await state(p); check('end card after a ' + kind + ': play again restarts', !s.over && !s.end && !s.auto && s.time < 1);
    if (kind === 'win') { await make(); const was = (await state(p)).name; await tap(p, '#endNext'); await wait(1200); await ready(p); s = await state(p); check('end card after a win: Next level opens its start card', s.name !== was && s.card === 'start', was + ' -> ' + s.name); }
    for (const id of ['#next', '#prev']) { await make(); const was = (await state(p)).name; await tap(p, id); await wait(1200); await ready(p); s = await state(p); check('end card after a ' + kind + ': ' + id.slice(1) + ' arrow changes level without asking', s.name !== was && !s.end && s.card === 'start', was + ' -> ' + s.name); }
  }
  // the end of the demo
  { const q = await demoPage(W, H, 'turn-back');
    await q.evaluate(async () => { for (let i = 0; i < 600 && !window.__demo.over; i++) { window.__qaStep(0.5); if (i % 20 === 19) await new Promise((ok) => requestAnimationFrame(() => ok())); } window.__qaStep(3); });
    s = await state(q); check('the demo ends on "That is one way." and stays there', s.card === 'watched' && s.over && s.home === s.total && /That is one way\./.test(await q.evaluate(() => document.getElementById('card').textContent)), JSON.stringify({card: s.card, home: s.home})); await q.close(); }
  check('no console errors or warnings in the controls run ' + TAG, !p.log.length, p.log.join(' | '));
  await p.close();
}

if (PART === 'landscape') {
  const p = await phone(844, 390);
  await gotoLevel(p, 'level1'); await restart(p); await wait(1500); await shot(p, 'land_level1');
  note('landscape layout', await measure(p)); const s = await sights(p); note('landscape sights', s);
  const shown = [];
  for (const id of RUN) { await gotoLevel(p, id); await restart(p); await wait(800); const v = await sights(p); shown.push({id, ...v}); await shot(p, 'land_' + id); }
  note('landscape per level', shown);
  check('landscape: start and door visible at the opening view', shown.every((v) => v.start.seen === 'clear' && v.door.seen === 'clear'), shown.map((v) => v.id + ' start ' + v.start.seen + ', door ' + v.door.seen).join('; '));
  // can the player reach the rest? drag, then zoom out
  const before = await p.evaluate(() => window.__demo.view.y0);
  await touch(p, 'touchStart', [[420, 250]]); for (let k = 1; k <= 8; k++) { await touch(p, 'touchMove', [[420, 250 - k * 20]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(300);
  const after = await p.evaluate(() => window.__demo.view.y0);
  check('landscape: dragging reveals the rest of the level', Math.abs(after - before) > 20, 'view top ' + before.toFixed(0) + ' -> ' + after.toFixed(0));
  // the bare sides either side of the stage
  await touch(p, 'touchStart', [[60, 200, 0]]); await touch(p, 'touchStart', [[60, 200, 0], [120, 200, 1]]); for (let k = 1; k <= 8; k++) { await touch(p, 'touchMove', [[60 - k * 5, 200, 0], [120 + k * 8, 200, 1]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(400);
  const sc = await p.evaluate(() => visualViewport.scale); check('landscape: pinching beside the stage does not zoom the page', sc === 1, 'page scale ' + sc.toFixed(2));
  await p.close();
  // portrait with the browser bars showing (a 390x844 iPhone leaves about 390x664 to the page), and turning while playing
  const q = await phone(390, 664); const t = [];
  for (const id of RUN) { await gotoLevel(q, id); await restart(q); await wait(800); t.push({id, ...(await sights(q))}); await shot(q, 'bars_' + id); }
  note('390x664 (browser bars showing) per level', t);
  check('390x664: start and door visible at the opening view', t.every((v) => v.start.seen === 'clear' && v.door.seen === 'clear'), t.map((v) => v.id + ' start ' + v.start.seen + ', door ' + v.door.seen).join('; '));
  await q.setViewport({width: 844, height: 390, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); await wait(800); await q.setViewport({width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); await wait(800);
  const sz = await q.evaluate(() => { const c = document.getElementById('view'), r = c.getBoundingClientRect(); return [c.width, c.height, r.width, r.height]; });
  check('turning to the side and back redraws at the right size', sz[2] === 390 && sz[3] === 844 && sz[0] === 780 && sz[1] === 1688, JSON.stringify(sz));
  check('no console errors or warnings in landscape', !q.log.length, q.log.join(' | '));
  await q.close();
}

if (PART === 'speed') {
  const sample = (p, ms) => p.evaluate((ms) => new Promise((ok) => { const d = []; let last = performance.now(); const end = last + ms;
    const f = (now) => { d.push(now - last); last = now; if (now < end) requestAnimationFrame(f); else { d.shift(); d.sort((a, b) => a - b); ok({frames: d.length, avg: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), worst: +d[d.length - 1].toFixed(1), over50: d.filter((x) => x > 50).length}); } };
    requestAnimationFrame(f); }), ms);
  for (const [w, h] of SIZES) {
    if (ONLY && +ONLY !== w) continue;
    const p = await phone(w, h);
    for (const id of RUN) {
      if (ONLY2 && ONLY2 !== id) continue;
      await gotoLevel(p, id); await restart(p); await solution(p, id);
      await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
      const first = await sample(p, 20000);
      await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
      // and the busiest kind of moment: somebody digging, tunnelling or building, the level's own solution given by touch
      const playing = playSolution(p).catch(() => null);
      let busy = null;
      const busyNow = await p.waitForFunction(() => window.__demo.lems.some((b) => b.alive && ['dig', 'tunnel', 'slant', 'build'].includes(b.state)), {polling: 'raf', timeout: id === 'soft-landing' ? 500 : 90000}).then(() => true).catch(() => false);
      if (busyNow) { await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); busy = await sample(p, 4000); await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); }
      note('frames ' + w + 'x' + h + ' ' + id, {first20s: first, whileDigging: busy, loadavg: os.loadavg()[0]});
      await playing;
    }
    await p.close();
  }
}

if (PART === 'load') {
  let total = 0, gz = 0; const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { const b = fs.readFileSync(f); total += b.length; gz += zlib.gzipSync(b).length; files.push([path.relative(BUILD, f), b.length, zlib.gzipSync(b).length]); } } };
  walk(BUILD); note('size', {total, gzipped: gz, files: files.sort((a, b) => b[1] - a[1])});
  const server = spawn('python3', ['-m', 'http.server', '8788', '--bind', '127.0.0.1'], {cwd: BUILD, stdio: 'ignore'});
  note('server pid', server.pid);
  try {
    await wait(1500);
    for (const run of [1, 2]) {
      const p = await browser.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
      await p.setCacheEnabled(false);
      await p.setRequestInterception(true); p.on('request', (r) => (/^data:|^http:\/\/localhost:8788/.test(r.url()) ? r.continue() : r.abort()));
      await p.evaluateOnNewDocument(() => { const f = () => { if (window.__demo && window.__demo.view && getComputedStyle(document.getElementById('loading')).display === 'none') window.__first = performance.now(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const c = await p.createCDPSession(); await c.send('Network.enable'); let bytes = 0; c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
      await c.send('Network.emulateNetworkConditions', {offline: false, latency: 562.5, downloadThroughput: 180000, uploadThroughput: 84375});
      await c.send('Emulation.setCPUThrottlingRate', {rate: run === 1 ? 1 : 4});
      await p.goto('http://localhost:8788/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
      await wait(Math.max(0, 2000 - await p.evaluate(() => performance.now())));
      const early = await p.evaluate(() => { const l = document.getElementById('loading'); return {at: Math.round(performance.now()), loading: !!l && getComputedStyle(l).display !== 'none', words: l?.textContent, first: (performance.getEntriesByType('paint')[0] || {startTime: -1}).startTime, ready: !!window.__first}; });
      await p.screenshot({path: path.join(SHOTS, 'loading_2s_run' + run + '.png')});
      await p.waitForFunction('window.__first', {timeout: 180000});
      check('a loading sign is painted within 2 seconds on fast 3G, run ' + run, early.ready || (early.loading && early.first > 0 && early.first < 2000), JSON.stringify(early));
      const t = await p.evaluate(() => ({firstPlayable: Math.round(window.__first), domReady: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd), firstPaint: Math.round((performance.getEntriesByType('paint')[0] || {startTime: 0}).startTime)}));
      await wait(500); note('load run ' + run, {...t, bytes, loadavg: os.loadavg()[0]});
      if (run === 2) { // the next level over the same network
        const s = Date.now(); await p.evaluate(() => document.getElementById('next').click()); await p.waitForFunction('window.__demo.level.text.name === "Stand Guard" && ' + READY, {timeout: 180000}); note('next level wait ms', Date.now() - s);
      }
      await p.close();
    }
  } finally { process.kill(server.pid); }
}

if (PART === 'lasting') {
  const p = await phone(390, 844, {before: () => { window.__canvases = []; const make = document.createElement.bind(document); document.createElement = (t, o) => { const e = make(t, o); if (t === 'canvas') window.__canvases.push(new WeakRef(e)); return e; }; }});
  const heap = async () => { await p.cdp.send('HeapProfiler.collectGarbage'); await p.cdp.send('HeapProfiler.collectGarbage'); const h = await p.cdp.send('Runtime.getHeapUsage'); return +(h.usedSize / 1e6).toFixed(1); };
  const canvases = () => p.evaluate(() => { const l = window.__canvases.map((r) => r.deref()).filter(Boolean); return {alive: l.length, megapixels: +(l.reduce((a, c) => a + c.width * c.height, 0) / 1e6).toFixed(1), made: window.__canvases.length}; });
  if (ONLY !== 'five') {
  await restart(p); await wait(8000); await tap(p, '#pause'); const a = await state(p), h0 = await heap(); await wait(60000); const b = await state(p); await tap(p, '#pause'); await wait(1000); const c = await state(p);
  check('paused 60 s, then resumes where it was', a.time === b.time && c.time > b.time && c.time - b.time < 2, 'time ' + a.time.toFixed(2) + ', after 60 s ' + b.time.toFixed(2) + ', 1 s after resume ' + c.time.toFixed(2));
  const heaps = [await heap()], cv = [await canvases()];
  for (let k = 1; k <= 20; k++) { const was = (await state(p)).name; await tap(p, '#next'); await p.waitForFunction((n) => window.__demo.level.text.name !== n && window.__demo.view, {timeout: 30000}, was); await wait(1200); if (k % 5 === 0) { heaps.push(await heap()); cv.push(await canvases()); } }
  note('heap MB at 0,5,10,15,20 switches', heaps); note('canvases alive', cv);
  check('20 level switches: JS heap does not climb without limit', heaps[4] - heaps[2] < 5 && heaps[4] < 80, heaps.join(', ') + ' MB');
  }
  // every level one after another, each won by touch at normal frame rate, without reloading
  const after = [];
  for (const id of RUN) {       // each from its start card
    await gotoLevel(p, id); await restart(p); await solution(p, id);
    const t0 = Date.now(), r = await playSolution(p), ended = !!(await state(p)).over;
    const x = await state(p); if (!r.won) await shot(p, 'lasting_not_won_' + id);
    after.push({id, ended, won: r.won, home: x.home, need: x.need, gameTime: +x.time.toFixed(0), realSeconds: Math.round((Date.now() - t0) / 1000), heap: await heap(), canvases: await canvases()}); note('all levels in a row', after);
  }
  note('all levels in a row', after);
  check('all levels in a row without reloading: each is won, heap stays level', after.every((x) => x.won) && Math.max(...after.map((x) => x.heap)) < 80, after.map((x) => x.id + ' ' + x.home + '/' + x.need + ' ' + x.heap + 'MB').join(', '));
  check('no console errors or warnings in the lasting run', !p.log.length, p.log.join(' | '));
  await p.close();
}

// ------------------------------------------------------------------ fix: are the menus clear of the action when a player just taps?
// No zooming, no dragging. For every tap the solution needs: where the lemming was at that moment. All along: lemming-seconds under each menu
// (by position on the screen, since the hint lines let taps through) and the fastest the view moved.
//   node critter/tests/phone_qa.mjs fix [width] [level] --build out/preview_next
// level1 at 390x844 and 360x640 also saves the pictures for fix_shots.jpg.
if (PART === 'fix') {
  const MOMENTS = {start: 'G.time > 4', dig: 'G.lems.some((b) => b.alive && b.state === "dig" && b.t > 1.2)',
    build: 'G.lems.some((b) => b.alive && b.state === "build" && b.q >= 5)', door: 'G.home >= 2 && G.lems.some((b) => b.alive && b.state === "exit" && b.t > b.wave + 0.2)'};
  for (const [w, h] of SIZES) {
    if (ONLY && +ONLY !== w) continue;
    const p = await phone(w, h), tag = w + 'x' + h;
    for (const id of RUN) {
      if (ONLY2 && ONLY2 !== id) continue;
      try {
        await gotoLevel(p, id); await restart(p); await solution(p, id);
        await p.evaluate(() => {
          window.__hints = [];
          const hid = window.__hid = {top: 0, hint: 0, tray: 0, off: 0}, cam = window.__cam = {max: 0};
          window.__where = (l) => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), q = (i) => document.getElementById(i).getBoundingClientRect();
            const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, inRect = (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            return {x, y, at: x < c.left || x > c.right || y < 0 || y > innerHeight ? 'off' : y < q('chips').bottom ? 'top' : y > q('tray').top ? 'tray' : inRect(q('hintText')) ? 'hint' : 'clear'}; };
          let last = performance.now(), was = null;
          const f = (now) => { const G = window.__demo, v = G.view, dt = Math.min(0.1, (now - last) / 1000); last = now;
            if (!v) return;
            if (!G.over && !G.paused) for (const l of G.lems) { if (!l.alive || l.state === 'dead') continue; const at = window.__where(l).at; if (at !== 'clear') hid[at] += dt; if (at === 'hint' && (window.__hints ??= []).length < 400) window.__hints.push([+G.time.toFixed(1), l.id, l.state, Math.round(l.x), Math.round(l.y)]); }
            if (was && dt > 0) cam.max = Math.max(cam.max, Math.abs(v.y0 - was.y0) * v.z / v.dpr); was = v;
            window.__raf = requestAnimationFrame(f); };
          cancelAnimationFrame(window.__raf); window.__raf = requestAnimationFrame(f);
        });
        const shots = ORDER === 'job' && id === 'level1' && (w === 390 || w === 360) ? (w === 390 ? Object.keys(MOMENTS) : ['build']) : [];
        const used = [], taps = [], taken = [], missed = []; let fails = 0;
        for (;;) {
          let due = await p.waitForFunction((used, shots, taken, MOMENTS, DUE) => { const G = window.__demo; if (G.over || G.time > 420) return {stop: true};
            const d = eval(DUE)(used); if (d) return d;
            for (const n of shots) if (!taken.includes(n) && new Function('G', 'return ' + MOMENTS[n])(G)) return {shot: n};
            return false; }, {polling: 'raf', timeout: 590000}, used, shots, taken, MOMENTS, DUE).then((x) => x.jsonValue());
          if (due.stop) break;
          if (due.shot) { taken.push(due.shot); await shot(p, 'fix_' + tag + '_' + due.shot); continue; }
          if (due.done) { used.push(due.done); continue; }
          if (due.release) {
            const rr = await releaseByTouch(p, due.id);
            taps.push({key: due.key, job: 'release', id: due.id, covered: /covered/.test(rr.why ?? ''), taken: rr.ok});
            if (rr.ok) used.push(due.key); else { if (++fails > 60) break; await wait(120); }
            continue;
          }
          if (ORDER === 'every' || (ORDER === 'job' && (await state(p)).job !== due.job)) await tap(p, jobSel(due.job));
          // asGood: who would do for this step as well as the one wanted. The step's own `when` holds for it too, or it walks beside it the same way
          const at = await p.evaluate((i, key) => { const G = window.__demo, l = G.lems.find((b) => b.id === i && b.alive); if (!l) return null; const a = window.__where(l), on = document.elementFromPoint(a.x, a.y), s = window.__sol.find((z) => z.key === key);
            return {...a, on: on ? on.id || on.className : 'nothing', asGood: G.lems.filter((b) => b.alive && (s.when(b, G) || (b.state === 'walk' && b.dir === l.dir && Math.abs(b.x - l.x) < 12 && Math.abs(b.y - l.y) < 12))).map((b) => b.id)}; }, due.id, due.key);
          if (!at) continue;
          const left = (await state(p)).counts[due.job], covered = at.at !== 'clear' || at.on !== 'view';
          if (at.on === 'view' && !(ORDER === 'lemming' && (await state(p)).chosen === due.id)) { await tapAt(p, at.x, at.y); await wait(60); }
          if (ORDER === 'lemming') {       // the job button only once the right one is chosen
            const c = await p.evaluate(() => ({id: window.__demo.chosen?.id ?? -1, job: window.__demo.job, say: window.__demo.say}));
            // another lemming that the solution would take just as well (two walking together) is as good: a player would not mind which
            if (c.id !== due.id && !c.job && await p.evaluate((g, key, want) => { const L = window.__demo.lems, b = L.find((l) => l.id === g), w = L.find((l) => l.id === want);
              // for the pool stair, a glider walking beside the one wanted builds the same stair
              return !!b && (window.__sol.find((s) => s.key === key).when(b, window.__demo) || (key === 'build' && !!w && b.glide && b.state === 'walk' && b.dir === w.dir && Math.abs(b.x - w.x) < 12)); }, c.id, due.key, due.id)) { note('other lemming, as good ' + tag + ' ' + id, {key: due.key, wanted: due.id, got: c.id}); due.id = c.id; }
            if (c.id !== due.id || c.job) {       // noted: who was wanted and who the finger got
              note('wrong choice ' + tag + ' ' + id + ' #' + fails, await p.evaluate((w, g, key) => { const G = window.__demo, f = (i) => { const l = G.lems.find((b) => b.id === i); return l && {id: i, state: l.state, x: +l.x.toFixed(1), y: +l.y.toFixed(1), dir: l.dir, glide: l.glide}; }; return {key, t: +G.time.toFixed(1), wanted: f(w), got: f(g)}; }, due.id, c.id, due.key));
              if (++fails > 60) break; await wait(120); continue; }
            await tap(p, jobSel(due.job));
          }
          const s = await state(p), spent = s.counts[due.job] < left, ok = spent && s.sel === due.id;
          const elsewhere = !ok && spent && due.job === 'glide';       // a neighbour took the glider: this one is still due
          // L1: the nearest to the finger that can take a job gets it, so it may go to a neighbour. One as good as the one wanted has done the
          // step. Another (on Level 10 one walking the other way takes the Tunnel) has not: with one to spare (more left than the steps still
          // to come need) the step stays due, as a player would tap again when the moment comes round
          const again = spent && !ok && !elsewhere && !at.asGood.includes(s.sel) && !s.over && s.counts[due.job] > await p.evaluate((job, key, used) => window.__sol.filter((x) => x.job === job && x.key !== key && !used.includes(x.key)).length, due.job, due.key, used);
          const seen = taps.find((t) => t.key === due.key), got = spent && !ok ? {got: s.sel} : {};       // who took it instead
          if (!seen) taps.push({key: due.key, job: due.job, id: due.id, t: +s.time.toFixed(1), x: Math.round(at.x), y: Math.round(at.y), covered, where: at.at, on: at.on, taken: ok, ...got}); else Object.assign(seen, {takenLater: ok}, got);
          if (again) missed.push(due.key);
          if (elsewhere || again) continue;
          if (ok || s.counts[due.job] < left) used.push(due.key); else { if (++fails > 60) break; await wait(120); }
        }
        for (const k of missed) if (!used.includes(k)) used.push(k);       // never came round again: the job is spent, as before
        const s = await state(p), r = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return {hid: window.__hid, cam: window.__cam}; });
        for (const k of Object.keys(r.hid)) r.hid[k] = +r.hid[k].toFixed(1);
        const res = {won: s.over && s.home === s.total && s.endTitle === 'All ten home!', endTitle: s.endTitle, home: s.home, need: s.need, lost: s.lost, taps: taps.length, coveredTaps: taps.filter((t) => t.covered), untaken: taps.filter((t) => !t.taken && !t.takenLater && used.indexOf(t.key) < 0).map((t) => t.key), secondsUnder: r.hid, maxViewStepCssPx: +r.cam.max.toFixed(1), gameTime: +s.time.toFixed(1)};
        await wait(300); await shot(p, ORDER + 'first_' + tag + '_' + id + '_end');
        res.wrongChoices = fails;
        note('taps ' + tag + ' ' + id, taps);
        const hs = await p.evaluate(() => window.__hints); if (hs.length) note('under hints ' + tag + ' ' + id, hs.filter((x, i) => i % Math.ceil(hs.length / 8) === 0));
        check('win by taps, ' + ORDER + ' first, ' + tag + ' ' + id, res.won && !res.untaken.length, JSON.stringify(res));
        check('no needed tap under a menu or hint, ' + ORDER + ' first, ' + tag + ' ' + id, !res.coveredTaps.length && !res.secondsUnder.hint, JSON.stringify({covered: res.coveredTaps, secondsUnder: res.secondsUnder}));
      } catch (e) { check('win by taps, ' + ORDER + ' first, ' + tag + ' ' + id, false, 'harness: ' + e.message); }
    }
    check('no console errors or warnings, ' + ORDER + ' first ' + tag, !p.log.length, p.log.join(' | '));
    await p.close();
  }
}

if (PART === 'v22') {
  const [W, H] = ONLY === '360' ? [360, 640] : [390, 844], TAG = W + 'x' + H, p = await phone(W, H);
  const info = () => p.evaluate(() => { const G = window.__demo, q = (id) => document.getElementById(id), a = G.answers.at(-1);
    return {job: G.job, chosen: G.chosen?.id ?? null, speed: G.speed, slow: ['slowOn', 'slowed'].filter((k) => k in G), slowSwitch: !!q('slowSwitch'), say: G.say, time: G.time, paused: G.paused, last: a && a.kind, fast: q('fast').textContent, lit: q('fast').classList.contains('on'), nag: q('fast').classList.contains('nag'),
      bar: getComputedStyle(q('pauseBar')).display !== 'none', words: q('pauseBar').innerText.replace(/\s+/g, ' ').trim(), buttons: [...q('pauseBar').querySelectorAll('button,input')].filter((b) => getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden').map((b) => b.id), sound: q('sound')?.getAttribute('aria-pressed') ?? null, counts: {...G.counts}}; });
  const has = (sel, cls) => p.evaluate((s, c) => document.querySelector(s).classList.contains(c), sel, cls);
  const rate = async (ms = 1200) => { const c = () => p.evaluate(() => [window.__demo.time, window.__demo.clock]); const a = await c(); await wait(ms); const b = await c(); return +((b[0] - a[0]) / (b[1] - a[1])).toFixed(2); };   // game seconds per second of the page's clock
  const press = async (sel) => { await tapAt(p, ...(await centre(p, sel))); await wait(30); return has(sel, 'pressed'); };
  const tapLem = async (id) => { const at = await where(p, id); await tapAt(p, at.x, at.y); await wait(60); };
  const first = () => p.evaluate(() => window.__demo.lems.find((b) => b.alive && b.state === 'walk')?.id);
  const fresh = async (ms = 4500) => { await restart(p); await wait(ms); };
  // let the page's own clock run on: on a busy machine it falls behind the wall's
  const pass = async (sec) => { const t = await p.evaluate((s) => window.__demo.clock + s, sec); await p.waitForFunction((t) => window.__demo.clock >= t, {timeout: 120000}, t); };
  const WAIT = 'Waiting? Tap 1\u00d7 at the top to speed up.';
  let a, b, f;
  await gotoLevel(p, 'level1'); await fresh(100);
  a = await info(); check('a new game: nothing in hand, 1x, no slow-time field or switch', a.job === null && a.speed === 1 && a.fast === '1\u00d7' && !a.lit && !a.slow.length && !a.slowSwitch, JSON.stringify(a));
  // P3, the first time only
  await p.waitForFunction((w) => window.__demo.say === w, {polling: 'raf', timeout: 30000}, WAIT).catch(() => {}); a = await info(); await shot(p, 'v22_waiting_' + TAG);
  check('after 8 s without a touch the line points to the speed button, which pulses', a.say === WAIT && a.nag, '"' + a.say + '", nag ' + a.nag);
  await fresh(100); await pass(10); a = await info(); check('the waiting hint comes once a visit', a.say !== WAIT && !a.nag, '"' + a.say + '"');
  // J2, J6, P1
  await fresh(); const base = await rate(1500);
  f = await press(jobSel('glide')); await wait(150); a = await info(); const r1 = await rate();
  check('a job button flashes and takes the job in hand; the clock does not slow', f && a.job === 'glide' && a.last === 'inHand' && base === 1 && r1 === 1, JSON.stringify({flash: f, job: a.job, before: base, after: r1}));
  await wait(400); check('the flash is over after a moment', !(await has(jobSel('glide'), 'pressed')));
  await tap(p, jobSel('glide')); a = await info(); const pulse = await has(jobSel('glide'), 'pulse'), r2 = await rate();
  check('tapping the lit job keeps it and pulses; the clock does not slow', a.job === 'glide' && pulse && a.last === 'inHand' && r2 === 1, JSON.stringify({job: a.job, pulse, rate: r2, last: a.last}));
  await tap(p, jobSel('glide')); await tap(p, jobSel('glide')); a = await info(); check('any number of taps never puts it away', a.job === 'glide');
  await tapLem(await first()); b = await info(); const r3 = await rate(); check('giving the job: it stays in hand and the clock keeps its pace', b.counts.glide === a.counts.glide - 1 && b.job === 'glide' && r3 === 1, JSON.stringify({job: b.job, rate: r3, say: b.say}));
  await tap(p, jobSel('guard')); a = await info(); check('another job takes its place', a.job === 'guard');
  const n = a.counts.guard;
  for (let k = 0; k < n; k++) { await tap(p, '#pause'); const who = await p.waitForFunction(() => { const G = window.__demo, g = G.lems.filter((l) => l.alive && l.state === 'guard');          // clear of any guard (G1) and of the sides (G6)
    const l = G.lems.filter((l) => l.alive && l.state === 'walk' && l.x > 40 && l.x < G.level.size.w - 40 && g.every((z) => Math.hypot(z.x - l.x, z.y - l.y) > 80)).at(-1); return l ? {id: l.id} : false; }, {timeout: 60000, polling: 'raf'}).then((h) => h.jsonValue()).catch(() => null);
    if (who) await tapLem(who.id); await tap(p, '#resume'); await pass(1); }
  b = await info(); check('the last one given leaves nothing in hand', b.counts.guard === 0 && b.job === null, JSON.stringify({had: n, job: b.job, say: b.say, counts: b.counts}));
  await tap(p, jobSel('glide')); await restart(p); a = await info(); check('start again: nothing in hand', a.job === null);
  await wait(4500); await tapLem(await first()); a = await info(); const rc = await rate(); check('choosing a lemming does not slow time', a.chosen !== null && rc === 1, 'rate ' + rc);
  // P2
  await fresh(); const seen = [], rates = [await rate()];
  for (let k = 0; k < 3; k++) { f = await press('#fast'); a = await info(); seen.push(a.fast + (a.lit ? ' lit' : '') + (f ? '' : ' no-flash')); rates.push(await rate()); }
  check('speed button: 2x lit, 4x lit, 1x', seen.join() === '2\u00d7 lit,4\u00d7 lit,1\u00d7', seen.join(', '));
  check('the game runs at that speed', rates.join() === '1,2,4,1', rates.join(' / '));
  await tap(p, '#fast'); await tap(p, jobSel('glide')); const at2 = await rate(); await tap(p, '#fast'); await tap(p, jobSel('glide')); const at4 = await rate(); check('at 2x and 4x a job just picked does not slow the clock', at2 === 2 && at4 === 4, at2 + ' and ' + at4);
  await restart(p); a = await info(); check('a new game starts at 1x', a.speed === 1 && a.fast === '1\u00d7' && !a.lit);
  // P4
  await fresh(); await tap(p, jobSel('glide')); await tap(p, '#pause'); a = await info(); await shot(p, 'v22_pause_' + TAG);
  check('pause shows the bar with its own buttons and no other words', a.bar && a.paused && a.words === 'Resume' && a.buttons.join() === (WITH26 ? 'resume,sound' : 'resume') && !a.slowSwitch, JSON.stringify({words: a.words, buttons: a.buttons}));
  const box = await p.evaluate(() => { const r = (id) => { const e = document.getElementById(id); if (!e) return null; const q = e.getBoundingClientRect(); return {t: q.top, b: q.bottom, l: q.left, r: q.right, h: q.height, w: q.width}; }; return {bar: r('pauseBar'), top: r('pause'), chips: r('chips'), tray: r('tray'), resume: r('resume'), sound: r('sound'), iw: innerWidth}; });
  check('the bar is under the top bar, clear of the job bar, its buttons 44 high and on screen', box.bar.t >= box.top.b && box.bar.t >= box.chips.b && box.bar.b < box.tray.t - 100 && box.resume.h >= 43.5 && box.resume.r <= box.iw && box.resume.l >= 0 && (!WITH26 || (box.sound.h >= 43.5 && box.sound.w >= 43.5 && box.sound.r <= box.iw && box.sound.l >= box.resume.r)), JSON.stringify(box));
  note('pause bar layout ' + TAG, await measure(p));
  b = await info(); await wait(1500); const t1 = (await info()).time; await tap(p, '#resume'); await wait(800); a = await info(); check('the clock stands while paused; Resume goes on', t1 === b.time && !a.paused && !a.bar && a.time > t1, JSON.stringify({paused: [b.time, t1], after: a.time}));
  await tap(p, '#pause'); await tap(p, jobSel('guard')); a = await info(); await tapLem(await first()); b = await info(); check('jobs are taken and given while the bar shows', b.paused && b.bar && b.job === 'guard' && b.counts.guard === a.counts.guard - 1, JSON.stringify({counts: b.counts, say: b.say}));
  if (WITH26) {       // SN4: the sound choice, kept for the visit and for next time
    f = await press('#sound'); a = await info(); check('the sound button on the bar turns sound off and flashes', f && a.sound === 'false' && a.paused && a.bar, JSON.stringify({flash: f, pressed: a.sound}));
    await arrow(p, 'next'); await restart(p); await tap(p, '#pause'); a = await info(); check('the sound choice is kept for the visit', a.sound === 'false', String(a.sound));
    await p.reload({waitUntil: 'load'}); await ready(p); await restart(p); await tap(p, '#pause'); a = await info(); check('and remembered for next time', a.sound === 'false', String(a.sound));
    await tap(p, '#sound'); await p.reload({waitUntil: 'load'}); await ready(p); await restart(p); await tap(p, '#pause'); a = await info(); check('On again is remembered too', a.sound === 'true', String(a.sound));
  }
  // P1: a second tap on the lit job pulses, and neither the pulse nor the flash stays on
  await restart(p); await tap(p, jobSel('glide')); await tap(p, jobSel('glide')); await wait(800);
  check('after a second tap on the lit job no flash or pulse is left on it', !(await has(jobSel('glide'), 'pressed')) && !(await has(jobSel('glide'), 'pulse')));
  // P1: the rest of the buttons
  await restart(p); const flashes = {};
  for (const [n, sel] of [['pause', '#pause'], ['zoom', '#zoom'], ['empty job', jobSel('climb')], ...(WITH26 ? [['sound', '#sound']] : []), ['resume', '#resume'], ['again', '#again']]) flashes[n] = await press(sel);
  check('every button flashes when tapped', Object.values(flashes).every(Boolean), JSON.stringify(flashes));
  await p.close();
  // P5, at every size and level
  for (const [w, h] of SIZES) {
    const q = await phone(w, h); const bad = [];
    for (const id of RUN) {
      await gotoLevel(q, id); const m = await measure(q);
      const s = await q.evaluate(() => ['prev', 'next'].map((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [+r.width.toFixed(1), +r.height.toFixed(1)]; }));
      if (s.some(([x, y]) => x < 43.9 || y < 43.9) || m.arrowGap < 0 || m.clipped.length || m.overlap.some((o) => !/level/i.test(o)) || m.edge.length || m.page.sw > w) bad.push({id, s, gap: m.arrowGap, clipped: m.clipped, overlap: m.overlap, edge: m.edge});
      if (id === 'soft-landing') await shot(q, 'v22_top_' + w);
    }
    check('arrows 44 by 44 and the top bar fits ' + w + 'x' + h, !bad.length, JSON.stringify(bad));
    check('no console errors ' + w + 'x' + h, !q.log.length, q.log.join(' | '));
    await q.close();
  }
  // no storage at all
  const s = await phone(W, H, {before: () => { Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new Error('no storage'); }; }});
  await restart(s); await tap(s, '#pause'); if (WITH26) await tap(s, '#sound'); else await tap(s, '#fast');
  const kept = await s.evaluate((v26) => (v26 ? document.getElementById('sound').getAttribute('aria-pressed') === 'false' : window.__demo.speed === 2), WITH26); await tap(s, '#resume');
  check('without storage the buttons still work and nothing errors', kept && !(await s.evaluate(() => window.__demo.paused)) && !s.log.length, s.log.join(' | '));
  await s.close();
  check('no console errors or warnings in the 2.2 checks ' + TAG, !p.log.length, p.log.join(' | '));
}

// the same taps at the same moments of the game, at 1x, 2x and 4x, on a stopped clock (?qa=1).
if (PART === 'same') {
  const [W, H] = ONLY === '360' ? [360, 640] : [390, 844], p = await phone(W, H, {url: URL0 + '?qa=1'});
  await p.setViewport({width: W, height: H, deviceScaleFactor: 1, hasTouch: true, isMobile: true});       // a small canvas: thousands of frames are drawn
  for (const id of RUN) {
    if (ONLY2 && ONLY2 !== id) continue;
    const out = [];
    try {
      for (const speed of [1, 2, 4]) {
        await gotoLevel(p, id); await restart(p); await solution(p, id);
        for (let k = 1; k < speed; k *= 2) await tap(p, '#fast');
        const used = [], missed = []; let steps = 0;       // steps of the game, each 1/30 s: a qaStep(1/30) makes `speed` of them, so qaStep(4 / speed / 30) makes four
        for (;;) {
          // in short runs with a real frame between them: drawing piles up in one long loop until the tab dies
          const h = await p.evaluate(async (used, DUE, speed, steps) => { const G = window.__demo; let n = steps;
            for (let k = 0; k < 60 && n < 30 * 420 && !G.over; k++, n += 4) { const d = eval(DUE)(used); if (d) return {d, n}; window.__qaStep(4 / speed / 30); }       // four steps of the game to a frame
            await new Promise((ok) => requestAnimationFrame(() => ok()));
            return {n, more: n < 30 * 420 && !G.over}; }, used, DUE, speed, steps);
          steps = h.n; if (h.more) continue; if (!h.d) break;
          const d = h.d;
          if (d.done) { used.push(d.done); continue; }
          const r = d.release ? await releaseByTouch(p, d.id) : await giveByTouch(p, d.job, d.id, false);
          used.push(d.key); if (!r.ok) missed.push({key: d.key, ...r});
        }
        const end = await p.evaluate(() => { const G = window.__demo; return {home: G.home, lost: G.lost, total: G.level.total, time: +G.time.toFixed(3), counts: {...G.counts}, speed: G.speed, title: document.getElementById('endTitle').textContent}; });
        out.push({...end, missed});
      }
      const key = (e) => JSON.stringify([e.home, e.lost, e.time, e.counts]);
      check('same result at 1x, 2x, 4x ' + id, out.every((e, i) => e.speed === [1, 2, 4][i] && e.home === e.total && e.title === 'All ten home!' && !e.missed.length && key(e) === key(out[0])), JSON.stringify(out));
    } catch (e) { check('same result at 1x, 2x, 4x ' + id, false, 'harness: ' + e.message); }
  }
  check('no console errors in the speed comparison', !p.log.length, p.log.join(' | '));
  await p.close();
}

if (PART === 'sheet') {
  const py = `
import sys,os
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2]
ids=['dig-down','stand-guard','soft-landing','turn-back','level1'];sizes=['360x640','390x844','430x932'];ph=['1start','2mid','3end']
cw,ch,lab=218,472,16
W=cw*9+4*9;H=(ch+lab)*5
sheet=Image.new('RGB',(W,H),(40,40,40));dr=ImageDraw.Draw(sheet)
for r,i in enumerate(ids):
  for s,sz in enumerate(sizes):
    for k,p in enumerate(ph):
      x=(s*3+k)*(cw+4);y=r*(ch+lab);f=os.path.join(d,f'{sz}_{i}_{p}.png')
      dr.text((x+2,y+3),f'{i} {sz} {p[1:]}',fill=(255,255,255))
      if os.path.exists(f):
        im=Image.open(f).convert('RGB');im.thumbnail((cw,ch));sheet.paste(im,(x,y+lab))
sheet.save(out,quality=82);print(sheet.size)
`;
  console.log(execFileSync('python3', ['-I', '-c', py, SHOTS, path.join(OUT, 'screens.jpg')]).toString());
}
save();
if (results.some((r) => r.status === 'fail')) process.exitCode = 1;
console.log(results.length + ' checks, ' + results.filter((r) => r.status === 'pass').length + ' pass, ' + results.filter((r) => r.status === 'fail').length + ' fail, ' + results.filter((r) => r.status === 'not testable').length + ' not testable' + (PICK ? '  (levels ' + RUN.join(',') + ')' : ''));
await browser.close();
SERVED?.server.close();
