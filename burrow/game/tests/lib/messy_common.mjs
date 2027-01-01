// Shared by tests/scenarios.mjs and tests/messy_taps.mjs: a phone-sized headless Chrome, real touches, and what can be
// read back from the page. Written from TAPS.md (names T1 to T4), not from the page's code.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import * as RULES from '../../engine/rules.js';
import {levelsIn, LISTED, numberOf, barOf} from './levels.mjs';
export {LISTED, numberOf, barOf};
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');

export const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const REFUSAL = RULES.REFUSAL, JOB_KEYS = RULES.JOB_KEYS, TIP = RULES.TIP;
const DEFAULT_BUILD = '/home/claude/work/out/preview_ten';
// --build DIR, or the first plain argument: the same reading as options() below
function argBuild(argv, fallback = DEFAULT_BUILD) {
  let build = fallback;
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([\w-]+)$/.exec(argv[i]);
    if (!m) { if (!argv[i].startsWith('--')) build = argv[i]; continue; }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) { if (m[1] === 'build') build = next; i++; }
  }
  return path.resolve(build);
}
// T2, T3: the levels of the build under test, in the page's order (however many there are)
export const LEVELS = levelsIn(argBuild(process.argv.slice(2)));
export const LEVEL = Object.fromEntries(LEVELS.map((n) => [n, JSON.parse(fs.readFileSync(path.join(GAME, 'levels', n, 'level.json'), 'utf8'))]));
export const tipFor = (name, job) => LEVEL[name]?.tips?.[job] ?? TIP[job];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const SIZES = {'360x640': [360, 640], '390x844': [390, 844], '430x932': [430, 932]};
export const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

// A part of a split run. --levels a,b,c (or --level a) names the levels it goes over; --whole-list adds the checks about the list as a
// whole (the arrows' order, the level list, "Next level" to the last end card, the remembered level). Neither: everything.
// --whole-list alone: only those. Parts whose level lists share nothing and cover the build, one of them with --whole-list, add up to
// the whole run.
export function part(opt) {
  const given = typeof opt.levels === 'string' ? opt.levels.split(',').filter(Boolean) : typeof opt.level === 'string' ? [opt.level] : null;
  const wrong = (given ?? []).filter((n) => !LEVELS.includes(n));
  if (wrong.length) { console.error('Not a level of this build: ' + wrong.join(', ') + '. It holds: ' + LEVELS.join(', ')); process.exit(2); }
  const flag = !!opt['whole-list'];
  const has = (n) => (given ? given.includes(n) : !flag);
  return {has, levels: LEVELS.filter(has), whole: !given || flag,
    says: given || flag ? 'part: ' + (given ? 'levels ' + LEVELS.filter(has).join(',') : 'no levels') + (flag ? ', and the whole-list checks' : '') : 'the whole run'};
}

export function options(extra = {}) {
  const argv = process.argv.slice(2), opt = {build: DEFAULT_BUILD, size: '390x844', seed: 1, ...extra};
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([\w-]+)$/.exec(argv[i]);
    if (!m) { if (!argv[i].startsWith('--')) opt.build = argv[i]; continue; }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) opt[m[1]] = true; else { opt[m[1]] = next; i++; }
  }
  opt.build = path.resolve(opt.build);
  if (!fs.existsSync(path.join(opt.build, 'index.html'))) { console.error('No build at ' + opt.build + ' (no index.html).'); process.exit(2); }
  if (!SIZES[opt.size]) { console.error('--size is one of ' + Object.keys(SIZES).join(', ')); process.exit(2); }
  return opt;
}

// ------------------------------------------------------------------ the build, served from inside this process

const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream'};
export async function launch(build, {home = false} = {}) {
  const server = http.createServer((q, r) => {
    let p = path.join(build, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith(path.sep)) p += 'index.html';
    if (!p.startsWith(build) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, {'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream', 'content-length': fs.statSync(p).size});
    fs.createReadStream(p).pipe(r);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
  const env = {browser, home: !!home, base: 'http://127.0.0.1:' + server.address().port + '/index.html', build,
    close: async () => { await browser.close().catch(() => {}); server.close(); server.closeAllConnections?.(); }};
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => env.close().then(() => process.exit(130)));
  return env;
}

// ------------------------------------------------------------------ what runs inside the page before it does

function HOOKS() {
  window.__rings = []; window.__canvases = []; window.__clicks = 0; window.__made = []; window.__pressed = [];
  // P1: every button that has carried the class `pressed`, by its data-job or id
  new MutationObserver((list) => { for (const m of list) if (m.target.classList?.contains('pressed') && !/(^| )pressed( |$)/.test(m.oldValue ?? '')) window.__pressed.push(m.target.getAttribute('data-job') ?? m.target.id); }).observe(document, {subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class']});
  addEventListener('click', () => window.__clicks++, true);
  // where the browser really sent the last finger (its touch adjustment can move a tap a few pixels on to a menu)
  addEventListener('pointerdown', (e) => { window.__down = e.target; }, true);
  const make = Document.prototype.createElement;
  Document.prototype.createElement = function (tag, ...a) {
    const e = make.call(this, tag, ...a);
    if (String(tag).toLowerCase() === 'canvas') {
      // LD2: what was still held by the earlier canvases at the moment this one was made
      window.__made.push({n: window.__canvases.length, held: window.__canvases.map((c, i) => (c.width * c.height >= 200000 && !c.isConnected ? i : -1)).filter((i) => i >= 0)});
      window.__canvases.push(e);
    }
    return e;
  };
  // every stroked ellipse or circle on the game's canvas, in device pixels: how a ring is seen
  const P = CanvasRenderingContext2D.prototype, path = new WeakMap();
  const {beginPath, ellipse, arc, stroke} = P;
  P.beginPath = function () { path.set(this, []); return beginPath.call(this); };
  const note = (c, x, y, rx) => { if (c.canvas.id !== 'view') return; const m = c.getTransform(); (path.get(c) ?? path.set(c, []).get(c)).push({x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, r: Math.abs(rx * m.a)}); };
  P.ellipse = function (x, y, rx, ...a) { note(this, x, y, rx); return ellipse.call(this, x, y, rx, ...a); };
  P.arc = function (x, y, r, ...a) { note(this, x, y, r); return arc.call(this, x, y, r, ...a); };
  P.stroke = function (...a) { if (this.canvas.id === 'view' && window.__rings.length < 2000) for (const s of path.get(this) ?? []) window.__rings.push({...s, color: String(this.strokeStyle), lw: this.lineWidth, alpha: this.globalAlpha}); return stroke.apply(this, a); };
}

// ------------------------------------------------------------------ a page

export async function openPage(env, size, {level = 'level1', qa = true, dpr = 2, noLevel = false, play = true, slow = false, home = env.home, base = null, intro = false, film = false} = {}) {
  if (film) qa = false;                                   // film mode is moved by __film(dt), never by __qaStep
  const [w, h] = SIZES[size];
  const ctx = await env.browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({width: w, height: h, deviceScaleFactor: dpr, hasTouch: true, isMobile: true});
  p.log = []; p.notes = new Set(); p.size = size;
  const font = (s) => /fonts\.(googleapis|gstatic)\.com/.test(s);
  p.on('console', (m) => { if (m.type() === 'error' && !font(m.location().url || '') && !font(m.text()) && !/favicon|Failed to load resource.*ERR_BLOCKED/.test(m.text() + (m.location().url || ''))) p.log.push('console error: ' + m.text().slice(0, 200)); });
  p.on('pageerror', (e) => p.log.push('page error: ' + e.message.slice(0, 200)));
  p.cdp = await p.createCDPSession();
  await p.cdp.send('Network.enable');
  await p.cdp.send('Network.setBlockedURLs', {urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*', '*favicon*']});
  await p.evaluateOnNewDocument(HOOKS);
  p.shut = () => ctx.close().catch(() => {});
  if (base) {          // another host name: every request is answered from the build on disk, nothing leaves the machine
    const root = new URL('.', base);
    await p.setRequestInterception(true);
    p.on('request', (r) => {
      const u = new URL(r.url()); let f = u.host === root.host && u.pathname.startsWith(root.pathname) ? path.join(env.build, decodeURIComponent(u.pathname.slice(root.pathname.length)) || 'index.html') : null;
      if (f && f.startsWith(env.build) && fs.existsSync(f) && fs.statSync(f).isFile()) r.respond({status: 200, contentType: TYPES[path.extname(f)] ?? 'application/octet-stream', body: fs.readFileSync(f)});
      else r.respond({status: 404, body: ''});
    });
  }
  const q = new URLSearchParams();
  if (qa) q.set('qa', '1');
  if (!noLevel) q.set('level', level);
  if (home) q.set('home', '1');
  if (intro) q.set('intro', '1');                          // the opening look, which ?qa=1 alone skips (Z1)
  if (film) q.set('film', '1');
  p.url0 = (base ?? env.base) + '?' + q;
  if (slow) return p;                                     // LD1 drives the loading itself
  if (film) {
    await p.goto(p.url0, {waitUntil: 'load', timeout: 180000});
    await p.waitForFunction('window.__demo && window.__demo.level && typeof window.__film === "function"', {timeout: 180000, polling: 50});
    p.qa = false; await p.evaluate(() => window.__film(0));
    await p.waitForFunction('window.__demo.view', {timeout: 60000, polling: 50});
    await settle(p);
    return p;
  }
  await load(p, p.url0, qa);
  if (play) await startPlaying(p);
  return p;
}

export async function load(p, url, qa = true) {
  await p.goto(url, {waitUntil: 'load', timeout: 180000});
  await p.waitForFunction('window.__demo && window.__demo.view && window.__demo.level', {timeout: 180000, polling: 50});
  p.qa = qa; p.stepName = '__qaStep';
  if (qa && !(await p.evaluate(() => typeof window.__qaStep === 'function'))) {
    p.notes.add('T3 missing: no window.__qaStep');
    // an older page has ?film=1, which also stops the clock: used only so that the machinery can be tried on it
    await p.goto(url + '&film=1', {waitUntil: 'load', timeout: 180000});
    await p.waitForFunction('window.__demo && window.__demo.level', {timeout: 180000, polling: 50});
    if (await p.evaluate(() => typeof window.__film === 'function')) {
      await p.evaluate(() => { window.__qaStep = (s) => { let n = Math.max(1, Math.ceil(s / 0.05)); for (let i = 0; i < n; i++) window.__film(s / n); }; window.__qaStep(0); });
      await p.waitForFunction('window.__demo.view', {timeout: 60000, polling: 50});
    } else throw new Error('this page has no window.__qaStep (T3): it cannot be driven with a stopped clock');
  }
  await ready(p);
  await settle(p);
}

// The level is there to be played: the game and its view, and (2.6, LD3) a start card that no longer reads "Loading…".
export async function ready(p, timeout = 60000) {
  await p.waitForFunction('window.__demo && window.__demo.view && window.__demo.level', {timeout, polling: 50});
  await p.waitForFunction(() => !/Loading/.test(document.getElementById('cardA')?.innerText ?? ''), {timeout, polling: 50}).catch(() => p.notes?.add('the start card still read "Loading…" after ' + timeout / 1000 + ' s'));
}

// film mode (?film=1): move the demo on by s seconds, in frames of a thirtieth
export const film = (p, s) => p.evaluate((s) => { const n = Math.max(1, Math.round(s * 30)); for (let i = 0; i < n; i++) window.__film(s / n); }, s);

// everything in the box (#card or #end) that a finger could be meant for: id and words of each, in page order
export const tappables = (p, box) => p.evaluate((box) => {
  const root = document.getElementById(box); if (!root) return [];
  const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const found = [...root.querySelectorAll('*')].filter((e) => vis(e) && (e.matches('button,a,input,select,textarea,summary,[role=button],[role=link],[role=switch],[onclick],[tabindex]:not([tabindex="-1"])') || (getComputedStyle(e).cursor === 'pointer' && getComputedStyle(e.parentElement).cursor !== 'pointer')));
  return found.filter((e) => !found.some((o) => o !== e && o.contains(e))).map((e) => ({id: e.id, text: e.innerText.replace(/\s+/g, ' ').trim()}));
}, box);

export const settle = (p, ms = 8) => p.evaluate((ms) => new Promise((r) => setTimeout(r, ms)), ms);
export const step = async (p, s = 0) => { await p.evaluate((s) => window.__qaStep(s), s); };

// the start card's Play, or, on a page without one, whatever begins a game of one's own
export async function startPlaying(p) {
  await step(p, 0);
  const S = await snap(p);
  if (S.dom.card?.kind === 'start' || S.card === 'start') await tapSel(p, '#cardA');
  else if (S.auto) { p.notes.add('A1: no start card; used #again to begin a game'); await tapSel(p, '#again'); }
  await step(p, 0);
}

// ------------------------------------------------------------------ reading the page

export const snap = (p) => p.evaluate(() => {
  // J6 is judged against the watch seconds stepped while not paused
  if (typeof window.__qaStep === 'function' && !window.__qaStep.counted) { const f = window.__qaStep; window.__watch ??= 0; window.__qaStep = (s) => { if (!window.__demo.paused) window.__watch += s; return f(s); }; window.__qaStep.counted = true; }
  const G = window.__demo, q = (id) => document.getElementById(id);
  const vis = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const text = (e) => (vis(e) ? e.innerText.replace(/\s+/g, ' ').trim() : '');
  const rect = (e) => { if (!vis(e)) return null; const r = e.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom}; };
  const V = q('view').getBoundingClientRect(), v = G.view;
  const lit = (b) => b.classList.contains('sel') || b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true';
  const tray = {};
  // T1: the bar holds only the level's jobs, so a button is found by its job alone
  document.querySelectorAll('#tray [data-job]').forEach((b) => { const k = b.getAttribute('data-job');
    const badge = b.querySelector('i') ?? b; const m = /\d+/.exec(badge.textContent);
    tray[k] = {n: m ? +m[0] : null, lit: lit(b), idOk: true, shown: vis(b)}; });
  const card = q('card'), end = q('end');
  const lineShown = !!G.say && (() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT); const want = String(G.say).replace(/\s+/g, ' ').trim(); for (let e; (e = w.nextNode());) if (e.children.length < 4 && !e.closest('#card') && !e.querySelector('#card') && e.textContent.replace(/\s+/g, ' ').trim().includes(want) && vis(e)) return true; return false; })();
  return {
    watch: window.__watch ?? 0, name: G.level.text.name, time: G.time, home: G.home, lost: G.lost, spawned: G.spawned, total: G.level.total, need: G.level.need,
    size: {w: G.level.size.w, h: G.level.size.h}, backLimit: G.level.backLimit ?? 0,
    over: !!G.over, endReason: G.endReason ?? null, auto: !!G.auto, paused: !!G.paused, job: G.job ?? null,
    chosen: G.chosen ? {id: G.chosen.id, at: G.chosen.at} : null, say: G.say ?? '', card: G.card?.kind ?? null, hasCard: 'card' in G,
    hopeless: G.hopeless, drawn: G.drawn ? JSON.parse(JSON.stringify(G.drawn)) : null,
    stuck: !!G.stuck, passed: !!G.passed, guardsOnly: !!G.guardsOnly, intro: G.intro ?? null, speed: G.speed, wentHome: G.wentHome ?? null, refusal: G.refusal ? {code: G.refusal.code, text: G.refusal.text} : null,
    counts: {...G.counts}, hasAnswers: Array.isArray(G.answers), nAnswers: Array.isArray(G.answers) ? G.answers.length : 0,
    lems: G.lems.filter((b) => b.alive).map((b) => ({id: b.id, x: b.x, y: b.y, dir: b.dir, state: b.state, glide: !!b.glide, aim: b.aim?.job ?? null, sent: b.sent ?? null})),
    view: v ? {z: v.z, x0: v.x0, y0: v.y0, dpr: v.dpr, left: V.left, top: V.top} : null,
    inner: [innerWidth, innerHeight],
    dom: {
      card: vis(card) ? {kind: card.getAttribute('data-kind'), text: text(card), cardText: text(q('cardText')), a: text(q('cardA')), b: text(q('cardB')), rect: rect(card)} : null,
      end: vis(end) ? {title: text(q('endTitle')), text: text(q('endText')), all: text(end), again: text(q('endAgain')), watch: text(q('endWatch')), next: text(q('endNext'))} : null,
      homes: Object.fromEntries(['homeCard', 'homePause', 'homeEnd'].map((i) => [i, rect(q(i))])), finish: rect(q('finish')), finishCount: [...document.querySelectorAll('#finish')].filter(vis).length, finishOnCard: !!q('finish') && !!q('card') && q('card').contains(q('finish')) && vis(q('finish')), finishText: text(q('finish')), fast: {text: text(q('fast')), lit: !!q('fast') && lit(q('fast'))}, bar: rect(q('pauseBar')), barText: text(q('pauseBar')), resume: rect(q('resume')), loading: text(q('loading')), ripple: rect(q('ripple')), tray, trayRect: rect(q('tray')),
      chips: ['top', 'chips'].map((i) => text(q(i))).join(' '), homeText: text(q('cHome')), outText: text(q('cOut')), timeText: text(q('cTime')),
      lineShown
    }
  };
});
export const answersFrom = (p, n) => p.evaluate((n) => (window.__demo.answers ?? []).slice(n).map((a) => ({kind: a.kind, id: a.id})), n);

// a lemming's body middle on the screen, and reach, in CSS pixels
export const scale = (S) => S.view.z / S.view.dpr;
export const bodyXY = (S, b) => [S.view.left + (b.x - S.view.x0) * scale(S), S.view.top + (b.y - 14 - S.view.y0) * scale(S)];
export const reach = (S) => Math.max(30, 20 * scale(S));
export const toLevel = (S, x, y) => [(x - S.view.left) / scale(S) + S.view.x0, (y - S.view.top) / scale(S) + S.view.y0];

// what a finger at (x, y) lands on
export const hit = (p, x, y) => p.evaluate((x, y) => {
  if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return {what: 'off'};
  const e = document.elementFromPoint(x, y); if (!e) return {what: 'off'};
  if (e.id === 'view' || e.id === 'ripple' || e.id === 'finger') return {what: 'level'};
  const b = e.closest('button,a,[role=button]');
  if (b) return {what: 'button', id: b.getAttribute('data-job') ?? (b.id || b.textContent.trim().slice(0, 30)), disabled: !!b.disabled || b.getAttribute('aria-disabled') === 'true'};
  return {what: 'other', id: e.closest('[id]')?.id ?? e.tagName};
}, x, y);

export const lastHit = (p) => p.evaluate(() => {
  const e = window.__down; if (!e) return {what: 'off'};
  if (e.id === 'view' || e.id === 'ripple' || e.id === 'finger') return {what: 'level'};
  const b = e.closest('button,a,[role=button]');
  if (b) return {what: 'button', id: b.getAttribute('data-job') ?? (b.id || b.textContent.trim().slice(0, 30)), disabled: !!b.disabled || b.getAttribute('aria-disabled') === 'true'};
  return {what: 'other', id: e.closest('[id]')?.id ?? e.tagName};
});
export const pictureHash = (p) => p.evaluate(() => {
  const v = document.getElementById('view'); const c = window.__hc ??= Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas'), {});
  if (c.width !== v.width || c.height !== v.height) { c.width = v.width; c.height = v.height; }
  const x = c.getContext('2d', {willReadFrequently: true}); x.clearRect(0, 0, c.width, c.height); x.drawImage(v, 0, 0);
  const d = new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer); let h = 2166136261;
  for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619);
  return h >>> 0;
});
export const domSig = (p) => p.evaluate(() => {
  let s = '';
  for (const e of document.body.querySelectorAll('*')) {
    if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
    const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) continue;
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    s += '|' + e.tagName + e.id + '.' + (e.getAttribute('class') ?? '') + (e.getAttribute('aria-label') ?? '') + (e.getAttribute('data-kind') ?? '') + Math.round(r.x) + ',' + Math.round(r.y) + ',' + Math.round(r.width) + ':';
    for (const n of e.childNodes) if (n.nodeType === 3) s += n.textContent.trim();
  }
  return s;
});

// stroked rings at least 9 level units across the middle, in level units, from the frame drawn by the last step
export async function rings(p, stepBy = 0) {
  return p.evaluate((s) => {
    window.__rings = []; window.__qaStep(s); const v = window.__demo.view;
    return window.__rings.map((r) => ({x: r.x / v.z + v.x0, y: r.y / v.z + v.y0, r: r.r / v.z, color: r.color.startsWith('rgba') ? r.color.replace(/,[^,]*\)$/, ')') : r.color, alpha: r.alpha, lw: r.lw, full: r.color}))
      .filter((r) => r.r >= 8.5 && r.r <= 30);
  }, stepBy);
}
export const ringsNear = (list, b) => list.filter((r) => Math.abs(r.x - b.x) < 6 && r.y - b.y > -24 && r.y - b.y < 9);

// ------------------------------------------------------------------ touching

const touch = (p, type, pts) => p.cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y], id) => ({x, y, id, radiusX: 4, radiusY: 4, force: 1}))});
// both events are sent at once, in order: waiting for each would cost a frame apiece
export async function rawTap(p, x, y) { await Promise.all([touch(p, 'touchStart', [[x, y]]), touch(p, 'touchEnd', [])]); }
export async function tapAt(p, x, y) { await rawTap(p, x, y); await settle(p); }
export async function centre(p, sel) {
  return p.evaluate((s) => { let e = document.querySelector(s);
    if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || c.display === 'none' || c.visibility === 'hidden') return null; return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
}
export async function tapSel(p, sel) {
  const c = await centre(p, sel);
  if (!c) throw new Error('there is no ' + sel + ' on screen to tap');
  await tapAt(p, ...c); await step(p, 0);
}
export const jobSel = (j) => '[data-job="' + j + '"]';
// T1: the jobs that have a button on the level now on screen, in the bar's order
export const barJobs = (p) => p.evaluate(() => [...document.querySelectorAll('#tray [data-job]')].map((b) => b.getAttribute('data-job')));
// J4 needs a button with none left, and a level's bar has none until a job is used up. To get there without playing it out, the count of
// `job` is set to 0 while `fn` runs, then put back: the page reads G.counts at the tap
export async function withNone(p, job, fn) {
  const had = await p.evaluate((j) => { const G = window.__demo, n = G.counts[j]; G.counts[j] = 0; return n; }, job);
  const put = () => p.evaluate((j, n) => { window.__demo.counts[j] = n; }, job, had);
  try { return await fn(); } finally { await put(); if (p.qa) await step(p, 0); }
}
export async function drag(p, from, to, n = 6) {
  await touch(p, 'touchStart', [from]);
  for (let k = 1; k <= n; k++) await touch(p, 'touchMove', [[from[0] + (to[0] - from[0]) * k / n, from[1] + (to[1] - from[1]) * k / n]]);
  // the finger rests before it lifts: lifted at speed, this headless Chrome "flings" and then swallows the next tap's click
  await wait(110);
  await touch(p, 'touchEnd', []); await settle(p, 30);
}
export async function pinch(p, x, y, from, to, n = 6) {
  await touch(p, 'touchStart', [[x - from, y]]); await touch(p, 'touchStart', [[x - from, y], [x + from, y]]);
  for (let k = 1; k <= n; k++) { const d = from + (to - from) * k / n; await touch(p, 'touchMove', [[x - d, y], [x + d, y]]); }
  await wait(110);
  await touch(p, 'touchEnd', []); await settle(p, 30);
}

// ------------------------------------------------------------------ waiting in game time

// Step by `inc` until the expression `cond` (of G, and of L = the lemmings out) is truthy; returns it, or null after `max`
// stepped seconds or when the level ends.
export const until = (p, cond, max = 120, inc = 0.1) => p.evaluate((src, max, inc) => {
  const G = window.__demo, f = new Function('G', 'L', 'return (' + src + ')');
  for (let t = 0; ; t += inc) { const L = G.lems.filter((b) => b.alive), r = f(G, L); if (r !== false && r !== undefined && r !== null) return r; if (t >= max || G.over) return null; window.__qaStep(inc); }
}, cond, max, inc);

// the level's own solution (demo.js), to say when a tap is due
export async function loadSolution(p, name) {
  const src = fs.readFileSync(path.join(GAME, 'levels', name, 'demo.js'), 'utf8').replace('export default', 'return');
  await p.evaluate((src) => { window.__sol = new Function(src)(); window.__done = {}; }, src);
}
export const NEXT_DUE = `(() => { for (const s of window.__sol) { if (window.__done[s.key]) continue; const b = L.find((x) => (!s.release || x.state === 'guard') && x.state !== 'dead' && s.when(x, G)); if (b) return {key: s.key, job: s.release ? null : s.job, release: !!s.release, id: b.id}; } return null; })()`;

// If a lemming is under a menu or off the screen, drag it into the clear, as a player would.
export async function bring(p, id) {
  for (let k = 0; k < 4; k++) {
    const S = await snap(p), b = S.lems.find((x) => x.id === id);
    if (!b) return null;
    const [x, y] = bodyXY(S, b);
    if ((await hit(p, x, y)).what === 'level') return [x, y];
    const [W, H] = S.inner, tx = Math.min(W - 40, Math.max(40, x)), ty = H * 0.48;
    const dx = Math.max(-W * 0.45, Math.min(W * 0.45, tx - x)), dy = Math.max(-H * 0.25, Math.min(H * 0.25, ty - y));
    // start the drag on bare level
    for (const [sx, sy] of [[W / 2, H * 0.55], [W * 0.3, H * 0.45], [W * 0.7, H * 0.65], [W / 2, H * 0.35]]) {
      if ((await hit(p, sx, sy)).what !== 'level') continue;
      await drag(p, [sx, sy], [sx + (Math.abs(dx) < 10 && Math.abs(dy) < 10 ? 0 : dx), sy + dy]);
      break;
    }
    await step(p, 0);
  }
  return null;
}

// tap a lemming where it is; off = a few pixels away from its middle
export async function tapLem(p, id, off = [0, 0]) {
  const at = await bring(p, id);
  if (!at) throw new Error('lemming ' + id + ' cannot be reached on screen (gone, or under a menu even after dragging)');
  await tapAt(p, at[0] + off[0], at[1] + off[1]); await step(p, 0);
  return at;
}

// a point of the level with no lemming within reach
export async function emptyPoint(p, prefer = 0.6) {
  const S = await snap(p), [W, H] = S.inner, R = reach(S) + 12;
  const ys = []; for (let y = 120; y < H - 100; y += 14) ys.push(y);
  ys.sort((a, b) => Math.abs(a - H * prefer) - Math.abs(b - H * prefer));
  for (const y of ys) for (const x of [W * 0.5, W * 0.3, W * 0.72, W * 0.12, W * 0.88]) {
    if ((await hit(p, x, y)).what !== 'level') continue;
    if (S.lems.every((b) => { const [bx, by] = bodyXY(S, b); return Math.hypot(bx - x, by - y) > R; })) return [x, y];
  }
  return null;
}
