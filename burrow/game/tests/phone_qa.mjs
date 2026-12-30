// Phone QA of a packed build: real touches in headless Chrome at three phone sizes. It changes nothing in the game.
//   cd /home/claude/work && node critter/tests/phone_qa.mjs <part> [--build out/preview] [--out out/qa]
// Parts: play (win every level by tapping, with pictures and layout measures), wrong (a wrong move, restart, win),
//        controls, landscape, speed, load, lasting, sheet (contact sheet), fix (menus clear of the action). "play 360" runs one size only.
// Each part saves results_<part>.json and pictures under <out>. Jobs are only ever given by touching the screen.
// Every level's own demo.js is used only to decide when to tap and whom.
import {createRequire} from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import zlib from 'node:zlib';
import {spawn, execFileSync} from 'node:child_process'; import {pathToFileURL, fileURLToPath} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAME = path.resolve(HERE, '..');
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv.splice(i, 2)[1]; };
const BUILD = path.resolve(opt('build', '/home/claude/work/out/preview')), OUT = path.resolve(opt('out', '/home/claude/work/out/qa'));
const PART = argv[0] || 'play', ONLY = argv[1], ONLY2 = argv[2];
const SHOTS = path.join(OUT, 'shots'); fs.mkdirSync(SHOTS, {recursive: true});
const URL0 = pathToFileURL(path.join(BUILD, 'index.html')).href;
const SIZES = [[360, 640], [390, 844], [430, 932]];
const IDS = ['level1', 'dig-down', 'stand-guard', 'soft-landing', 'turn-back'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], extra = {};
const save = () => fs.writeFileSync(path.join(OUT, 'results_' + PART + (ONLY ? '_' + ONLY : '') + (ONLY2 ? '_' + ONLY2 : '') + '.json'), JSON.stringify({results, extra, load: os.loadavg(), when: new Date().toISOString()}, null, 1));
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
  if (intercept) { await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):|^http:\/\/localhost:8785/.test(r.url()) ? r.continue() : r.abort())); }
  if (before) await p.evaluateOnNewDocument(before);
  p.log = log; p.cdp = await p.createCDPSession();
  await p.goto(url, {waitUntil: 'load', timeout: 180000});
  await p.waitForFunction('window.__demo && window.__demo.view', {timeout: 180000});
  return p;
}
const touch = (p, type, pts) => p.cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y, id]) => ({x, y, id: id ?? 0, radiusX: 8, radiusY: 8, force: 1}))});
async function tapAt(p, x, y) { await touch(p, 'touchStart', [[x, y]]); await wait(25); await touch(p, 'touchEnd', []); }
const centre = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
async function tap(p, sel) { await tapAt(p, ...(await centre(p, sel))); await wait(60); }
const JOBS = ['guard', 'dig', 'tunnel', 'slant', 'climb', 'glide', 'build'];
const jobSel = (j) => '#tray button:nth-child(' + (JOBS.indexOf(j) + 1) + ')';
const state = (p) => p.evaluate(() => { const G = window.__demo, q = (id) => document.getElementById(id);
  return {name: G.level.text.name, time: G.time, home: G.home, lost: G.lost, out: G.lems.filter((b) => b.alive).length, over: G.over, auto: G.auto, paused: G.paused, speed: G.speed, job: G.job, sel: G.sel,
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
  const names = {level1: 'First Snow', 'dig-down': 'Dig Down', 'stand-guard': 'Stand Guard', 'soft-landing': 'Soft Landing', 'turn-back': 'Turn Back'};
  for (let k = 0; k < 6; k++) {
    const n = await p.evaluate(() => window.__demo.level.text.name);
    if (n === names[id]) return;
    await tap(p, '#next'); await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n, {timeout: 60000}, n); await p.waitForFunction('window.__demo.view', {timeout: 60000}); await wait(150);
  }
  throw new Error('could not reach ' + id);
}
// one job given as a player does it: the job button, then the lemming. Says what happened.
async function giveByTouch(p, job, id, rescue = true) {
  const s0 = await state(p);
  if (s0.job !== job) await tap(p, jobSel(job));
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
  return {ok: spent && r.sel === id, spent, picked: r.sel, say: r.say, at, state: r.state};
}
// play the solution. Returns {won, ...}; mid() is called once, paused, after the first tap has had a little while
async function playSolution(p, {mid, limit = 220, label = ''} = {}) {
  const used = [], misses = []; let midDone = !mid; const t0 = Date.now(); p.rescues = [];
  await p.evaluate(() => { clearInterval(window.__trk); const seen = window.__hid = {}; window.__trk = setInterval(() => { const G = window.__demo; if (G.over || G.paused || !G.view) return; const v = G.view, c = document.getElementById('view').getBoundingClientRect();
    for (const l of G.lems) { if (!l.alive) continue; const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, on = x >= 0 && x < innerWidth && y >= 0 && y < innerHeight ? document.elementFromPoint(x, y) : null;
      if (!on || on.id !== 'view') { const k = on ? (on.id || on.className || on.parentElement.id) : 'off screen'; seen[k] = +((seen[k] || 0) + 0.25).toFixed(2); } } }, 250); });
  for (;;) {
    const h = await p.waitForFunction((used, midDone, limit) => { const G = window.__demo; if (G.over) return {over: true};
      if (G.time > limit) return {timeout: true};
      for (const s of window.__sol) { if (used.includes(s.key)) continue; const b = G.lems.find((x) => x.alive && s.when(x)); if (b) return {key: s.key, job: s.job, id: b.id}; }
      if (!midDone && used.length && G.time - G.lastJob > 2.5) return {mid: true};
      return false; }, {polling: 'raf', timeout: 590000}, used, midDone, limit).then((x) => x.jsonValue());
    if (h.over || h.timeout) break;
    if (h.mid) { midDone = true; await mid(); continue; }
    const r = await giveByTouch(p, h.job, h.id);
    if (r.ok) used.push(h.key);
    else {
      const t = await p.evaluate(() => window.__demo.time);
      misses.push({key: h.key, id: h.id, t: +t.toFixed(1), ...r});
      if (r.spent) used.push(h.key);
      else if (misses.length > 40) break;
      else await wait(60);
    }
  }
  const s = await state(p);
  return {won: s.over && s.home >= s.need, neededZoomAndDrag: p.rescues, lemmingSecondsHiddenByMenus: await p.evaluate(() => { clearInterval(window.__trk); return window.__hid; }), home: s.home, lost: s.lost, need: s.need, gameTime: +s.time.toFixed(1), realTime: (Date.now() - t0) / 1000, used, misses: misses.slice(0, 8), nMisses: misses.length};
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
    const holder = e.closest('button,.chip,#title,#hint span,#end div,#who');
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
  const t = document.querySelector('#title b'), rg = document.createRange(); rg.selectNodeContents(t); const tr = rg.getBoundingClientRect(), pr = document.getElementById('prev').getBoundingClientRect(), nr = document.getElementById('next').getBoundingClientRect();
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
    for (const id of IDS) {
      if (ONLY2 && ONLY2 !== id) continue;
      try {
        await gotoLevel(p, id);
        await tap(p, '#again'); await wait(1600); await solution(p, id);
        await tap(p, '#pause'); await shot(p, tag + '_' + id + '_1start'); note('layout ' + tag + ' ' + id + ' start', await measure(p)); note('sights ' + tag + ' ' + id, await sights(p)); await tap(p, '#pause');
        const mid = async () => { await tap(p, '#pause'); await shot(p, tag + '_' + id + '_2mid'); note('layout ' + tag + ' ' + id + ' mid', await measure(p)); await tap(p, '#pause'); };
        const r = await playSolution(p, {mid});
        await wait(400); await shot(p, tag + '_' + id + '_3end'); note('layout ' + tag + ' ' + id + ' end', await measure(p));
        check('win by tapping ' + tag + ' ' + id, r.won, JSON.stringify(r));
      } catch (e) { check('win by tapping ' + tag + ' ' + id, false, 'harness: ' + e.message); await shot(p, tag + '_' + id + '_err'); }
    }
    check('no console errors or warnings, five levels one after another ' + tag, !p.log.length, p.log.join(' | '));
    await p.close();
  }
}

// a lemming that is under the "Tap here to watch the demo" button when its job is due: what does the player's tap do?
if (PART === 'cover') {
  for (const [w, h] of SIZES) {
    const p = await phone(w, h), tag = w + 'x' + h;
    await tap(p, '#again'); await solution(p, 'level1');
    const used = []; let done = false;
    while (!done) {
      const d = await p.waitForFunction((used) => { const G = window.__demo; if (G.over || G.time > 150) return {stop: true}; for (const s of window.__sol) { if (used.includes(s.key)) continue; const b = G.lems.find((x) => x.alive && s.when(x)); if (b) return {key: s.key, job: s.job, id: b.id}; } return false; }, {polling: 'raf', timeout: 300000}, used).then((x) => x.jsonValue());
      if (d.stop) break;
      if (d.key !== 'build') { if ((await giveByTouch(p, d.job, d.id)).ok) used.push(d.key); continue; }
      await tap(p, jobSel('build')); const at = await where(p, d.id), a = await state(p); await shot(p, 'cover_' + tag);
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
    for (const id of IDS) {
      if (ONLY && ONLY !== id) continue;
      try {
        await gotoLevel(p, id); await tap(p, '#again'); await solution(p, id);
        let did;
        if (WRONG[id]) {
          const [job, cond] = WRONG[id];
          const who = await p.waitForFunction('(() => { const b = window.__demo.lems.find((b) => b.alive && ' + cond + '); return b ? {id: b.id} : false; })()', {polling: 'raf', timeout: 120000}).then((x) => x.jsonValue());
          did = await giveByTouch(p, job, who.id); await wait(3000);
        } else {       // soft landing: three walk over the edge without a glider
          await p.waitForFunction('window.__demo.over', {polling: 200, timeout: 120000}); did = {spent: true, say: 'gave no gliders'};
        }
        const a = await state(p); await wait(1000); const b = await state(p);
        await shot(p, 'wrong_' + id);
        if (b.over) { note('loss card ' + id, await measure(p)); await shot(p, 'loss_' + id); }
        check('wrong move: taken and game stays responsive ' + id, !!did.spent && (b.over || b.time > a.time + 0.5), 'said "' + b.say + '"; time ' + a.time.toFixed(1) + ' -> ' + b.time.toFixed(1) + (b.over ? '; level over (lost)' : ''));
        if (b.over) await tap(p, '#endAgain'); else await tap(p, '#again');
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

if (PART === 'controls') {
  const p = await phone(390, 844);
  const rate = async (ms = 2000) => { const a = await state(p), t = Date.now(); await wait(ms); const b = await state(p); return (b.time - a.time) / ((Date.now() - t) / 1000); };
  let s, a, b;
  // pause
  await tap(p, '#again'); await wait(500); await tap(p, '#pause'); a = await state(p); await wait(1500); b = await state(p);
  check('pause stops the game', b.paused && b.time === a.time, 'time ' + a.time.toFixed(2) + ' -> ' + b.time.toFixed(2));
  await tap(p, '#pause'); await wait(800); s = await state(p); check('resume carries on without a jump', !s.paused && s.time > b.time && s.time - b.time < 2, (s.time - b.time).toFixed(2) + ' s of game in 0.8 s');
  // faster
  await wait(5200); const r1 = await rate(); await tap(p, '#fast'); const r2 = await rate(); s = await state(p); await tap(p, '#fast'); const r3 = await rate();
  check('faster button speeds up and back', s.fastOn && r2 / r1 > 1.8 && r3 / r1 < 1.5, 'rates ' + [r1, r2, r3].map((x) => x.toFixed(2)).join(' / '));
  // start again
  await tap(p, '#again'); s = await state(p); check('start again mid-play', s.time < 0.5 && s.out <= 1 && !s.over && !s.auto && s.counts.glide === 4, JSON.stringify({t: s.time, out: s.out}));
  await tap(p, '#pause'); await tap(p, '#again'); s = await state(p); check('start again while paused unpauses and shows the pause icon', !s.paused && await p.evaluate(() => document.getElementById('pause').getAttribute('aria-label') === 'Pause'));
  // zoom button in play
  await wait(2500); await tap(p, '#zoom'); await wait(1500); a = await state(p); await tap(p, '#zoom'); await wait(1800); b = await state(p);
  check('zoom button in and out (playing)', a.cam.z > 1.8 && a.zoomOn && b.cam.z < 1.05 && !b.zoomOn, a.cam.z.toFixed(2) + ' then ' + b.cam.z.toFixed(2));
  // pinch
  const pinch = async (from, to, cx = 195, cy = 420) => { await touch(p, 'touchStart', [[cx - from, cy, 0]]); await touch(p, 'touchStart', [[cx - from, cy, 0], [cx + from, cy, 1]]);
    for (let k = 1; k <= 10; k++) { const d = from + (to - from) * k / 10; await touch(p, 'touchMove', [[cx - d, cy, 0], [cx + d, cy, 1]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(150); };
  await pinch(20, 70); a = await state(p); await pinch(20, 150); await pinch(20, 150); b = await state(p);
  check('pinch in zooms, and stops at its limit', a.cam.z > 1.5 && b.cam.z <= 3.2001 && b.cam.z > 3, a.cam.z.toFixed(2) + ', then ' + b.cam.z.toFixed(2));
  check('zoom button lit after pinching in', b.zoomOn && b.zoomed);
  // drag while zoomed
  const drag = async (x0, y0, x1, y1) => { await touch(p, 'touchStart', [[x0, y0]]); for (let k = 1; k <= 10; k++) { await touch(p, 'touchMove', [[x0 + (x1 - x0) * k / 10, y0 + (y1 - y0) * k / 10]]); await wait(16); } await touch(p, 'touchEnd', []); await wait(150); };
  a = await state(p); await drag(250, 450, 150, 350); b = await state(p);
  check('drag pans while zoomed', b.cam.x > a.cam.x + 10 && b.cam.y > a.cam.y + 10, 'camera ' + a.cam.x.toFixed(0) + ',' + a.cam.y.toFixed(0) + ' -> ' + b.cam.x.toFixed(0) + ',' + b.cam.y.toFixed(0));
  for (let k = 0; k < 5; k++) await drag(350, 300, 30, 650); a = await state(p); await drag(30, 300, 80, 300); b = await state(p);
  check('after dragging past the edge, dragging back moves at once', Math.abs(b.cam.x - a.cam.x) > 8 || Math.abs(a.cam.x - 240) < 1, 'camera x ' + a.cam.x.toFixed(1) + ' -> ' + b.cam.x.toFixed(1) + ' for a 50 px drag');
  const view = await p.evaluate(() => { const v = window.__demo.view; return {x0: v.x0, y0: v.y0, x1: v.x0 + 390 * v.dpr / v.z, y1: v.y0 + 844 * v.dpr / v.z}; });
  // up and down the view may now pass the level by the height of the menus, and no further
  const menu = await p.evaluate(() => { const v = window.__demo.view, u = v.dpr / v.z; return {top: document.getElementById('chips').getBoundingClientRect().bottom * u, foot: (innerHeight - document.getElementById('tray').getBoundingClientRect().top) * u}; });
  check('view goes no further than the level and the height of the menus', view.x0 >= -0.5 && view.y0 >= -menu.top - 0.5 && view.x1 <= 480.5 && view.y1 <= 1040.5 + menu.foot, JSON.stringify({view, menu}));
  await pinch(150, 10); await pinch(150, 10); s = await state(p); check('pinch out returns to the whole level and no further', Math.abs(s.cam.z - 1) < 0.01 && !s.zoomOn, 'zoom ' + s.cam.z.toFixed(2));
  a = await state(p); await drag(250, 450, 100, 300); b = await state(p); check('drag at whole-level view scrolls up and down, not sideways', b.cam.x === a.cam.x && b.cam.y > a.cam.y + 10, 'camera y ' + a.cam.y.toFixed(0) + ' -> ' + b.cam.y.toFixed(0));
  s = await state(p); check('page itself never scrolled or zoomed through pinches and drags', await p.evaluate(() => scrollX === 0 && scrollY === 0 && visualViewport.scale === 1));
  // zero-count job
  await tap(p, '#again'); await tap(p, jobSel('climb')); s = await state(p);
  check('tapping a job with none left says so and arms nothing', s.job === null && /none|not in use/i.test(s.say), '"' + s.say + '"');
  await tap(p, jobSel('glide')); await tap(p, jobSel('climb')); s = await state(p);
  check('tapping a zero job while another is armed: hint and armed job agree', !(s.job === 'glide' && /not in use|None/.test(s.say)), 'armed ' + s.job + ', hint "' + s.say + '"');
  // empty ground with a job armed
  await tap(p, '#again'); await wait(4000); await tap(p, jobSel('glide')); a = await state(p); await tapAt(p, 195, 620); await wait(80); b = await state(p);
  check('empty ground with a job armed: nothing spent, job stays armed', b.job === 'glide' && b.counts.glide === a.counts.glide, '"' + b.say + '"');
  // drag over a lemming must not give the job
  let who = await p.evaluate(() => window.__demo.lems.find((l) => l.alive).id), at = await where(p, who);
  await drag(at.x, at.y, at.x + 60, at.y + 40); b = await state(p); check('a drag that starts on a lemming gives no job', b.counts.glide === a.counts.glide);
  // lemming first, then job (what the hint promises)
  await tap(p, '#again'); await wait(4000); who = await p.evaluate(() => window.__demo.lems.find((l) => l.alive).id); at = await where(p, who); await tapAt(p, at.x, at.y); await wait(80); a = await state(p); await tap(p, jobSel('glide')); await wait(100); b = await state(p);
  check('lemming first then job: the job goes to the chosen lemming', b.counts.glide < a.counts.glide, 'hint after choosing: "' + a.say + '"; after the job: "' + b.say + '", glide left ' + b.counts.glide);
  // a near miss: how far from a lemming a tap still counts
  await tap(p, '#again'); await wait(2500); await tap(p, jobSel('glide')); await tap(p, '#pause'); who = await p.evaluate(() => window.__demo.lems[0].id); at = await where(p, who);
  let reach = 0; for (const d of [10, 20, 26, 29, 33, 40]) { const c0 = (await state(p)).counts.glide; await tapAt(p, at.x, at.y + d); await wait(60); const c1 = (await state(p)).counts.glide; if (c1 < c0 || /cannot take/.test((await state(p)).say)) reach = d; if (c1 < c0) { await tap(p, '#again'); await wait(2500); await tap(p, jobSel('glide')); await tap(p, '#pause'); at = await where(p, 0); } }
  note('tap reach css px (below the lemming middle)', reach);
  // two lemmings overlapping
  const overlapTry = async (bias) => {
    await tap(p, '#again'); await gotoLevel(p, 'stand-guard'); await tap(p, '#again'); await solution(p, 'stand-guard');
    const pair = await p.waitForFunction(() => { const G = window.__demo, l = G.lems.filter((b) => b.alive && b.state === 'walk' && b.y > 250);
      for (const a of l) for (const b of l) if (a !== b && a.x < b.x && b.x - a.x > 5 && b.x - a.x < 11 && Math.abs(a.y - b.y) < 2 && a.dir !== b.dir) return {a: a.id, b: b.id}; return false; }, {polling: 'raf', timeout: 100000}).then((h) => h.jsonValue()).catch(() => null);
    if (!pair) return null;
    await tap(p, '#pause'); await tap(p, jobSel('guard'));
    const A = await where(p, pair.a), B = await where(p, pair.b), x = bias === 'a' ? A.x - 1 : B.x + 1, y = bias === 'a' ? A.y : B.y;
    await shot(p, 'overlap_' + bias); await tapAt(p, x, y); await wait(80); const s = await state(p);
    return {pair, apartCssPx: +(B.x - A.x).toFixed(1), aimed: pair[bias], got: s.sel};
  };
  // one guard job turns the crowd back, which is what makes them cross
  const crossPair = async (bias) => {
    await gotoLevel(p, 'stand-guard'); await tap(p, '#again'); await solution(p, 'stand-guard');
    const g = await p.waitForFunction(() => { const b = window.__demo.lems.find((x) => x.alive && window.__sol[0].when(x)); return b ? {id: b.id} : false; }, {polling: 'raf', timeout: 100000}).then((h) => h.jsonValue());
    await giveByTouch(p, 'guard', g.id);
    const pair = await p.waitForFunction(() => { const l = window.__demo.lems.filter((b) => b.alive && b.state === 'walk' && b.y > 420);
      for (const a of l) for (const b of l) if (a !== b && a.dir > 0 && b.dir < 0 && b.x - a.x > 6 && b.x - a.x < 10) return {a: a.id, b: b.id}; return false; }, {polling: 'raf', timeout: 100000}).then((h) => h.jsonValue());
    await tap(p, '#pause'); await tap(p, jobSel('guard'));
    const A = await where(p, pair.a), B = await where(p, pair.b), x = bias === 'a' ? A.x - 1 : B.x + 1;
    await shot(p, 'overlap_' + bias); await tapAt(p, x, A.y); await wait(80); const s = await state(p);
    return {pair, apartCssPx: +(B.x - A.x).toFixed(1), aimed: pair[bias], got: s.sel, say: s.say, A, B};
  };
  for (const bias of ['a', 'b']) { try { const r = await crossPair(bias); check('overlap: the lemming nearest the finger gets the job (' + bias + ')', r.got === r.aimed, JSON.stringify(r)); } catch (e) { check('overlap ' + bias, null, 'no crossing pair: ' + e.message); } }
  // an already-gliding lemming in front of one without
  await gotoLevel(p, 'soft-landing'); await tap(p, '#again'); await wait(6000); await tap(p, '#pause'); await tap(p, jobSel('glide'));
  const two = await p.evaluate(() => window.__demo.lems.filter((b) => b.alive).slice(0, 2).map((b) => b.id));
  at = await where(p, two[0]); await tapAt(p, at.x, at.y); await wait(60); a = await state(p); await tap(p, jobSel('glide')); await tapAt(p, at.x, at.y); await wait(60); b = await state(p);
  note('tap on one that already has the job', {say: b.say, spent: a.counts.glide - b.counts.glide});
  // giving a job while paused
  check('a job can be given while paused', a.counts.glide === 9 && a.paused);
  // second finger during a drag
  await gotoLevel(p, 'level1'); await tap(p, '#again'); await wait(4000); await tap(p, '#zoom'); await wait(1500); await tap(p, jobSel('glide')); a = await state(p);
  await touch(p, 'touchStart', [[200, 500, 0]]); for (let k = 1; k <= 5; k++) { await touch(p, 'touchMove', [[200 - k * 8, 500, 0]]); await wait(16); }
  const c0 = await state(p); await touch(p, 'touchStart', [[160, 500, 0], [300, 450, 1]]); await wait(30); const c1 = await state(p);
  for (let k = 1; k <= 5; k++) { await touch(p, 'touchMove', [[160 - k * 4, 500, 0], [300 + k * 4, 450, 1]]); await wait(16); }
  await touch(p, 'touchEnd', [[324 - 4, 450, 1]]); await wait(30); const c2 = await state(p); await touch(p, 'touchMove', [[100, 520, 0]]); await wait(30); await touch(p, 'touchEnd', []); await wait(100); b = await state(p);
  check('second finger during a drag: no jump, no job given', Math.hypot(c1.cam.x - c0.cam.x, c1.cam.y - c0.cam.y) < 20 && b.counts.glide === a.counts.glide, 'camera jump ' + Math.hypot(c1.cam.x - c0.cam.x, c1.cam.y - c0.cam.y).toFixed(1) + ', zoom ' + c0.cam.z.toFixed(2) + ' -> ' + c2.cam.z.toFixed(2));
  await drag(250, 450, 180, 400); const d1 = await state(p); check('drag works again after the two-finger moment', Math.hypot(d1.cam.x - b.cam.x, d1.cam.y - b.cam.y) > 5);
  // previous and next, from every level, mid-play
  const names = []; await tap(p, '#again'); await gotoLevel(p, 'level1');
  for (const id of ['next', 'next', 'next', 'next', 'next', 'prev', 'prev', 'prev', 'prev', 'prev']) {
    await tap(p, '#again'); await wait(700); const was = (await state(p)).name; await tap(p, '#' + id); await p.waitForFunction((n) => window.__demo.level.text.name !== n && window.__demo.view, {timeout: 30000}, was).catch(() => {});
    s = await state(p); names.push({id, from: was, to: s.name, t: +s.time.toFixed(1), auto: s.auto, ok: s.name !== was && s.time < 2 && !s.over && s.home === 0});
  }
  check('previous and next in mid-play: each opens a clean level', names.every((n) => n.ok), names.map((n) => n.id + ':' + n.to).join(', '));
  note('level switched to while playing opens in self-playing mode', names.every((n) => n.auto));
  // one accidental touch on the arrow
  await gotoLevel(p, 'level1'); await tap(p, '#again'); await wait(500);
  note('arrow loses progress without asking', true);
  // faster carried over
  await tap(p, '#fast'); await tap(p, '#next'); await wait(800); s = await state(p); check('faster stays consistent after changing level', s.fastOn === (s.speed > 1), 'lit ' + s.fastOn + ', speed ' + s.speed); await tap(p, '#fast');
  // zoom button and "playing itself" line during the demo
  await wait(5000); await tap(p, '#zoom'); await wait(1500); a = await state(p); await tap(p, '#zoom'); await wait(1500); b = await state(p);
  check('zoom button during the self-play: whole level and back', a.cam.z < 1.15 && b.cam.z > 1.6 && a.auto && b.auto, a.cam.z.toFixed(2) + ' then ' + b.cam.z.toFixed(2));
  await tap(p, '#pause'); a = await state(p); await wait(1200); b = await state(p); check('pause during the self-play', a.time === b.time); await tap(p, '#pause');
  await pinch(20, 80); s = await state(p); check('pinch during the self-play zooms and the demo keeps playing', s.auto && s.cam.z > 1.5, 'zoom ' + s.cam.z.toFixed(2));
  await tap(p, '#again'); s = await state(p); check('start again during the self-play hands over to the player', !s.auto);
  await tap(p, '#whoText'); await wait(200); s = await state(p); check('"tap here to watch the demo" restarts the self-play', s.auto && s.time < 1);
  // end card buttons: after a win and after a loss
  const toLoss = async () => { await gotoLevel(p, 'turn-back'); await tap(p, '#again'); await tap(p, '#fast'); await p.waitForFunction('window.__demo.over', {polling: 200, timeout: 120000}); await tap(p, '#fast').catch(() => {}); };
  const toWin = async () => { await gotoLevel(p, 'turn-back'); await tap(p, '#again'); await solution(p, 'turn-back'); return playSolution(p); };
  for (const [kind, make] of [['loss', toLoss], ['win', toWin]]) {
    await make(); let m = await measure(p); await shot(p, 'card_' + kind);
    const texts = await p.evaluate(() => [document.getElementById('endTitle').textContent, document.getElementById('endText').textContent, document.getElementById('endAgain').textContent]);
    note('end card ' + kind, {texts, reachable: m.buttons.filter((b) => b.reachable).map((b) => b.name), blocked: m.buttons.filter((b) => !b.reachable).map((b) => b.name)});
    for (const id of ['#pause', '#again', '#zoom']) { const before = await state(p); await tap(p, id); const after = await state(p); note('end card ' + kind + ' tap ' + id, {changed: before.paused !== after.paused || after.time !== before.time || after.zoomed !== before.zoomed}); if (!after.over) break; }
    s = await state(p); if (!s.over) await make();
    await tap(p, '#endAgain'); s = await state(p); check('end card after a ' + kind + ': play again restarts', !s.over && !s.end && !s.auto && s.time < 1);
    await make(); await tap(p, '#endWatch'); s = await state(p); check('end card after a ' + kind + ': watch the demo', !s.over && !s.end && s.auto);
    for (const id of ['#next', '#prev']) { await make(); const was = (await state(p)).name; await tap(p, id); await wait(1200); s = await state(p); check('end card after a ' + kind + ': ' + id.slice(1) + ' arrow changes level', s.name !== was && !s.end, was + ' -> ' + s.name); }
  }
  // the end card of the self-play goes away by itself
  await gotoLevel(p, 'turn-back'); await tap(p, '#again'); await tap(p, '#whoText'); await p.waitForFunction('window.__demo.over', {polling: 200, timeout: 120000});
  const card = await p.evaluate(() => [document.getElementById('endAgain').textContent]); await wait(6000); s = await state(p); check('self-play end card offers to play, then restarts itself', card[0] === 'Play it yourself' && !s.over && s.auto, card[0]);
  check('no console errors or warnings in the controls run', !p.log.length, p.log.join(' | '));
  await p.close();
}

if (PART === 'landscape') {
  const p = await phone(844, 390);
  await tap(p, '#again'); await wait(1500); await shot(p, 'land_level1');
  note('landscape layout', await measure(p)); const s = await sights(p); note('landscape sights', s);
  const shown = [];
  for (const id of IDS) { await gotoLevel(p, id); await tap(p, '#again'); await wait(800); const v = await sights(p); shown.push({id, ...v}); await shot(p, 'land_' + id); }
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
  for (const id of IDS) { await gotoLevel(q, id); await tap(q, '#again'); await wait(800); t.push({id, ...(await sights(q))}); await shot(q, 'bars_' + id); }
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
    for (const id of IDS) {
      await gotoLevel(p, id); await tap(p, '#whoText').catch(() => {}); await tap(p, '#again'); await tap(p, '#whoText');      // self-play from the start
      await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
      const first = await sample(p, 20000);
      await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
      // and the busiest kind of moment: somebody digging, tunnelling or building
      let busy = null;
      const busyNow = await p.waitForFunction(() => window.__demo.lems.some((b) => b.alive && ['dig', 'tunnel', 'slant', 'build'].includes(b.state)), {polling: 'raf', timeout: id === 'soft-landing' ? 500 : 90000}).then(() => true).catch(() => false);
      if (busyNow) { await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); busy = await sample(p, 4000); await p.cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); }
      note('frames ' + w + 'x' + h + ' ' + id, {first20s: first, whileDigging: busy, loadavg: os.loadavg()[0]});
    }
    await p.close();
  }
}

if (PART === 'load') {
  let total = 0, gz = 0; const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { const b = fs.readFileSync(f); total += b.length; gz += zlib.gzipSync(b).length; files.push([path.relative(BUILD, f), b.length, zlib.gzipSync(b).length]); } } };
  walk(BUILD); note('size', {total, gzipped: gz, files: files.sort((a, b) => b[1] - a[1])});
  const server = spawn('python3', ['-m', 'http.server', '8785', '--bind', '127.0.0.1'], {cwd: BUILD, stdio: 'ignore'});
  note('server pid', server.pid);
  try {
    await wait(1500);
    for (const run of [1, 2]) {
      const p = await browser.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
      await p.setCacheEnabled(false);
      await p.setRequestInterception(true); p.on('request', (r) => (/^data:|^http:\/\/localhost:8785/.test(r.url()) ? r.continue() : r.abort()));
      await p.evaluateOnNewDocument(() => { const f = () => { if (window.__demo && window.__demo.view) window.__first = performance.now(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const c = await p.createCDPSession(); await c.send('Network.enable'); let bytes = 0; c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
      await c.send('Network.emulateNetworkConditions', {offline: false, latency: 562.5, downloadThroughput: 180000, uploadThroughput: 84375});
      await c.send('Emulation.setCPUThrottlingRate', {rate: 4});
      await p.goto('http://localhost:8785/index.html', {waitUntil: 'domcontentloaded', timeout: 180000});
      await p.waitForFunction('window.__first', {timeout: 180000});
      const t = await p.evaluate(() => ({firstPlayable: Math.round(window.__first), domReady: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd), firstPaint: Math.round((performance.getEntriesByType('paint')[0] || {startTime: 0}).startTime)}));
      await wait(500); note('load run ' + run, {...t, bytes, loadavg: os.loadavg()[0]});
      if (run === 2) { // the next level over the same network
        const s = Date.now(); await p.evaluate(() => document.getElementById('next').click()); await p.waitForFunction('window.__demo.level.text.name === "Dig Down" && window.__demo.view', {timeout: 180000}); note('next level wait ms', Date.now() - s);
      }
      await p.close();
    }
  } finally { process.kill(server.pid); }
}

if (PART === 'lasting') {
  const p = await phone(390, 844, {before: () => { window.__canvases = []; const make = document.createElement.bind(document); document.createElement = (t, o) => { const e = make(t, o); if (t === 'canvas') window.__canvases.push(new WeakRef(e)); return e; }; }});
  const heap = async () => { await p.cdp.send('HeapProfiler.collectGarbage'); await p.cdp.send('HeapProfiler.collectGarbage'); const h = await p.cdp.send('Runtime.getHeapUsage'); return +(h.usedSize / 1e6).toFixed(1); };
  const canvases = () => p.evaluate(() => { const l = window.__canvases.map((r) => r.deref()).filter(Boolean); return {alive: l.length, megapixels: +(l.reduce((a, c) => a + c.width * c.height, 0) / 1e6).toFixed(1), made: window.__canvases.length}; });
  await tap(p, '#again'); await wait(8000); await tap(p, '#pause'); const a = await state(p), h0 = await heap(); await wait(60000); const b = await state(p); await tap(p, '#pause'); await wait(1000); const c = await state(p);
  check('paused 60 s, then resumes where it was', a.time === b.time && c.time > b.time && c.time - b.time < 2, 'time ' + a.time.toFixed(2) + ', after 60 s ' + b.time.toFixed(2) + ', 1 s after resume ' + c.time.toFixed(2));
  const heaps = [await heap()], cv = [await canvases()];
  for (let k = 1; k <= 20; k++) { const was = (await state(p)).name; await tap(p, '#next'); await p.waitForFunction((n) => window.__demo.level.text.name !== n && window.__demo.view, {timeout: 30000}, was); await wait(1200); if (k % 5 === 0) { heaps.push(await heap()); cv.push(await canvases()); } }
  note('heap MB at 0,5,10,15,20 switches', heaps); note('canvases alive', cv);
  check('20 level switches: JS heap does not climb without limit', heaps[4] - heaps[2] < 5 && heaps[4] < 80, heaps.join(', ') + ' MB');
  // five levels one after another, self-playing to their end at normal frame rate, without reloading
  const after = [];
  for (const id of IDS) { await gotoLevel(p, id); await tap(p, '#again'); await tap(p, '#whoText'); await tap(p, '#fast'); await p.waitForFunction('window.__demo.over', {polling: 500, timeout: 300000}); const s = await state(p); await tap(p, '#fast').catch(() => {}); if ((await state(p)).fastOn) await p.evaluate(() => document.getElementById('fast').click()); after.push({id, home: s.home, need: s.need, heap: await heap(), canvases: await canvases()}); }
  note('five levels in a row', after);
  check('five levels in a row without reloading: each finishes, heap stays level', after.every((x) => x.home >= x.need) && Math.max(...after.map((x) => x.heap)) < 80, after.map((x) => x.id + ' ' + x.home + '/' + x.need + ' ' + x.heap + 'MB').join(', '));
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
    for (const id of IDS) {
      if (ONLY2 && ONLY2 !== id) continue;
      try {
        await gotoLevel(p, id); await tap(p, '#again'); await solution(p, id);
        await p.evaluate(() => {
          window.__hints = [];
          const hid = window.__hid = {top: 0, hint: 0, tray: 0, off: 0}, cam = window.__cam = {max: 0};
          window.__where = (l) => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), q = (i) => document.getElementById(i).getBoundingClientRect();
            const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, inRect = (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            return {x, y, at: x < c.left || x > c.right || y < 0 || y > innerHeight ? 'off' : y < q('chips').bottom ? 'top' : y > q('tray').top ? 'tray' : inRect(q('whoText')) || inRect(q('hintText')) ? 'hint' : 'clear'}; };
          let last = performance.now(), was = null;
          const f = (now) => { const G = window.__demo, v = G.view, dt = Math.min(0.1, (now - last) / 1000); last = now;
            if (!v) return;
            if (!G.over && !G.paused) for (const l of G.lems) { if (!l.alive || l.state === 'dead') continue; const at = window.__where(l).at; if (at !== 'clear') hid[at] += dt; if (at === 'hint' && (window.__hints ??= []).length < 400) window.__hints.push([+G.time.toFixed(1), l.id, l.state, Math.round(l.x), Math.round(l.y)]); }
            if (was && dt > 0) cam.max = Math.max(cam.max, Math.abs(v.y0 - was.y0) * v.z / v.dpr); was = v;
            window.__raf = requestAnimationFrame(f); };
          cancelAnimationFrame(window.__raf); window.__raf = requestAnimationFrame(f);
        });
        const shots = id === 'level1' && (w === 390 || w === 360) ? (w === 390 ? Object.keys(MOMENTS) : ['build']) : [];
        const used = [], taps = [], taken = []; let fails = 0;
        for (;;) {
          const due = await p.waitForFunction((used, shots, taken, MOMENTS) => { const G = window.__demo; if (G.over || G.time > 220) return {stop: true};
            for (const s of window.__sol) { if (used.includes(s.key)) continue; const b = G.lems.find((x) => x.alive && s.when(x)); if (b) return {key: s.key, job: s.job, id: b.id}; }
            for (const n of shots) if (!taken.includes(n) && new Function('G', 'return ' + MOMENTS[n])(G)) return {shot: n};
            return false; }, {polling: 'raf', timeout: 590000}, used, shots, taken, MOMENTS).then((x) => x.jsonValue());
          if (due.stop) break;
          if (due.shot) { taken.push(due.shot); await shot(p, 'fix_' + tag + '_' + due.shot); continue; }
          if ((await state(p)).job !== due.job) await tap(p, jobSel(due.job));
          const at = await p.evaluate((i) => { const l = window.__demo.lems.find((b) => b.id === i && b.alive); if (!l) return null; const a = window.__where(l), on = document.elementFromPoint(a.x, a.y); return {...a, on: on ? on.id || on.className : 'nothing'}; }, due.id);
          if (!at) continue;
          const left = (await state(p)).counts[due.job], covered = at.at !== 'clear' || at.on !== 'view';
          if (at.on === 'view') { await tapAt(p, at.x, at.y); await wait(60); }
          const s = await state(p), ok = s.counts[due.job] < left && s.sel === due.id;
          const seen = taps.find((t) => t.key === due.key);
          if (!seen) taps.push({key: due.key, job: due.job, id: due.id, t: +s.time.toFixed(1), x: Math.round(at.x), y: Math.round(at.y), covered, where: at.at, on: at.on, taken: ok}); else seen.takenLater = ok;
          if (ok || s.counts[due.job] < left) used.push(due.key); else { if (++fails > 60) break; await wait(120); }
        }
        const s = await state(p), r = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return {hid: window.__hid, cam: window.__cam}; });
        for (const k of Object.keys(r.hid)) r.hid[k] = +r.hid[k].toFixed(1);
        const res = {won: s.over && s.home >= s.need, home: s.home, need: s.need, lost: s.lost, taps: taps.length, coveredTaps: taps.filter((t) => t.covered), untaken: taps.filter((t) => !t.taken && !t.takenLater).map((t) => t.key), secondsUnder: r.hid, maxViewStepCssPx: +r.cam.max.toFixed(1), gameTime: +s.time.toFixed(1)};
        note('taps ' + tag + ' ' + id, taps);
        const hs = await p.evaluate(() => window.__hints); if (hs.length) note('under hints ' + tag + ' ' + id, hs.filter((x, i) => i % Math.ceil(hs.length / 8) === 0));
        check('fix ' + tag + ' ' + id, res.won && !res.coveredTaps.length && !res.secondsUnder.hint, JSON.stringify(res));
      } catch (e) { check('fix ' + tag + ' ' + id, false, 'harness: ' + e.message); }
    }
    check('no console errors or warnings ' + tag, !p.log.length, p.log.join(' | '));
    await p.close();
  }
}

if (PART === 'sheet') {
  const py = `
import sys,os
from PIL import Image,ImageDraw
d,out=sys.argv[1],sys.argv[2]
ids=['level1','dig-down','stand-guard','soft-landing','turn-back'];sizes=['360x640','390x844','430x932'];ph=['1start','2mid','3end']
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
await browser.close();
