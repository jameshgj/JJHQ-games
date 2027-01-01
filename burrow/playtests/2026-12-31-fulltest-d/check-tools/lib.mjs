// The checker's own helpers: a phone page with real touches, as phone_qa does it, and a recorder inside the page at the moment it handles a touch.
import {createRequire} from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
export const PACK = '/home/claude/work/out/messy/full26/pack', GAME = '/home/claude/work/critter', HERE = '/home/claude/work/out/messy/full26/D/check';
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = {'.html': 'text/html; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'};
export async function serve(dir) {
  const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, {'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'content-length': fs.statSync(f).size}); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); s.unref();
  return 'http://127.0.0.1:' + s.address().port + '/index.html';
}
export const launch = () => (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 600000});
// runs in the page before it does: what the page's own touch handler sees (capture phase: just before it) and what it did (bubble phase: just after)
export const RECORDER = () => {
  window.__rec = []; window.__snapFor = null;
  const plain = (b) => JSON.parse(JSON.stringify(b));
  addEventListener('pointerup', (e) => {
    const G = window.__demo; if (!G?.lems || !G.view || e.target.id !== 'view') { window.__open = null; return; }
    const v = G.view, c = document.getElementById('view').getBoundingClientRect(), k = v.z / v.dpr;
    const r = {at: +performance.now().toFixed(1), time: G.time, x: e.clientX, y: e.clientY, job: G.job, counts: {...G.counts}, k, n: G.answers.length, chosen: G.chosen?.id ?? null,
      lems: G.lems.filter((b) => b.alive && b.state !== 'dead').map((b) => ({id: b.id, state: b.state, dir: b.dir, x: b.x, y: b.y, aim: b.aim?.job ?? null, sx: c.left + (b.x - v.x0) * k, sy: c.top + (b.y - 14 - v.y0) * k})).map((b) => ({...b, d: Math.hypot(b.sx - e.clientX, b.sy - e.clientY)}))};
    if (G.job && window.__snapFor?.includes(G.job)) { const g = {}; for (const [n, a] of Object.entries(G.grid)) g[n] = a.slice(); r.snap = {time: G.time, lems: G.lems.map(plain), counts: {...G.counts}, spawned: G.spawned, home: G.home, lost: G.lost, grid: g}; }
    window.__open = r; window.__rec.push(r);
  }, true);
  addEventListener('pointerup', () => { const r = window.__open, G = window.__demo; if (!r) return; r.answers = G.answers.slice(r.n); r.sel = G.sel; r.countsAfter = {...G.counts}; r.say = G.say; r.after = G.lems.filter((b) => b.alive).map((b) => ({id: b.id, state: b.state, aim: b.aim?.job ?? null})); window.__open = null; });
};
export async function phone(browser, w, h, url, {dpr = 3, before = [], log = []} = {}) {
  const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({width: w, height: h, deviceScaleFactor: dpr, hasTouch: true, isMobile: true});
  p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/fonts\.(googleapis|gstatic)/.test((m.location().url || '') + m.text())) log.push(m.type() + ': ' + m.text().slice(0, 200)); });
  p.on('pageerror', (e) => log.push('pageerror: ' + e.message.slice(0, 200)));
  await p.setRequestInterception(true); const root = new URL('.', url).href;
  p.on('request', (r) => (/^(data|blob):/.test(r.url()) || r.url().startsWith(root) ? r.continue() : r.abort()));
  for (const f of before) await p.evaluateOnNewDocument(...[].concat(f));
  p.log = log; p.cdp = await p.createCDPSession(); p.shut = () => ctx.close().catch(() => {});
  await p.goto(url, {waitUntil: 'load', timeout: 120000});
  await p.waitForFunction('window.__demo && window.__demo.view && getComputedStyle(document.getElementById("loading")).display === "none"', {timeout: 120000});
  return p;
}
export const touch = (p, type, pts) => p.cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y, id]) => ({x, y, id: id ?? 0, radiusX: 8, radiusY: 8, force: 1}))});
export async function tapAt(p, x, y) { await touch(p, 'touchStart', [[x, y]]); await wait(25); await touch(p, 'touchEnd', []); }
export const centre = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, sel);
export async function tap(p, sel) { const c = await centre(p, sel); if (!c) return false; await tapAt(p, ...c); await wait(60); return true; }
const JOBS = ['guard', 'dig', 'tunnel', 'slant', 'climb', 'glide', 'build'];
export const jobSel = (j) => '#tray button:nth-child(' + (JOBS.indexOf(j) + 1) + ')';
export const kind = (p) => p.evaluate(() => window.__demo.card?.kind ?? null);
export const playReady = (p) => p.waitForFunction(() => window.__demo.card?.kind !== 'start' || /^Play/.test(document.getElementById('cardA').textContent.trim()), {timeout: 60000, polling: 50});
export const opened = (p) => p.waitForFunction('!window.__demo.intro', {timeout: 60000, polling: 50});
export async function solution(p, id) { const src = fs.readFileSync(path.join(GAME, 'levels', id, 'demo.js'), 'utf8').replace('export default', 'return'); await p.evaluate((src) => { window.__sol = new Function(src)(); }, src); }
export const state = (p) => p.evaluate(() => { const G = window.__demo; return {name: G.level.text.name, card: G.card?.kind ?? null, time: G.time, home: G.home, lost: G.lost, over: !!G.over, job: G.job, sel: G.sel, counts: {...G.counts}, chosen: G.chosen?.id ?? null, say: G.say, stuck: !!G.stuck, hopeless: !!G.hopeless, paused: !!G.paused}; });
export const DUE = `((used) => { const G = window.__demo; for (const s of window.__sol) { if (used.includes(s.key)) continue; const b = G.lems.find((x) => x.alive && (!s.release || x.state === 'guard') && s.when(x, G)); if (b) return s.job === 'glide' && b.glide ? {done: s.key} : {key: s.key, job: s.job, release: !!s.release, id: b.id, at: performance.now(), t: G.time, x: b.x}; } return null; })`;
export const where = (p, id) => p.evaluate((id) => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), l = G.lems.find((b) => b.id === id && b.alive); if (!l) return null; const x = c.left + (l.x - v.x0) * v.z / v.dpr, y = c.top + (l.y - 14 - v.y0) * v.z / v.dpr, on = document.elementFromPoint(x, y); return {x, y, lx: l.x, on: on ? on.id || on.className : 'nothing', now: performance.now()}; }, id);
