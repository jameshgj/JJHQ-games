// TAPS 2.6, loading by level (LD3 to LD6) and sound (SN1 to SN7): scenarios for tests/scenarios.mjs, written from TAPS.md alone before the page had them.
// They are registered with T.scenario26(tag, level, fn): tag v26, skipped unless --with26 is given (see scenarios.mjs).
// Each scenario first looks for what it needs (G.loading, G.sounds) and stops with one FAIL where the page has not got it.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import * as C from './messy_common.mjs';
import * as P from './messy_play.mjs';

export function register(T) {
  const {scenario26, check, note, open, track, S, opt, env} = T;
  const J = JSON.stringify;
  const brief = (x, n = 260) => { const s = typeof x === 'string' ? x : J(x); return s === undefined ? 'undefined' : s.length > n ? s.slice(0, n) + '...' : s; };

  // ================================================================ loading: LD3 to LD6

  const PICTURE = /\.(jpe?g|png|webp|avif|gif)(\?|#|$)/i;
  const picturesOf = (url, level) => url.includes('/levels/' + level + '/') && PICTURE.test(url);
  const levelIn = (url) => /\/levels\/([^/]+)\//.exec(url)?.[1] ?? null;

  // the page has G.loading (LD6). Looked for on an ordinary page of its own.
  async function hasLoading(rule, level = 'dig-down') {
    const p = await open(level, {play: false});
    const l = await p.evaluate(() => window.__demo?.loading ?? null);
    await p.shut();
    if (l && typeof l === 'object' && 'level' in l && 'next' in l) return true;
    check(rule, 'the page says how its pictures are coming along: G.loading = {level, next} (LD6)', false, l === null ? 'G.loading is missing' : 'shape not understood: G.loading is ' + brief(l));
    return false;
  }

  // every value G.loading has had, and every text the card has had, looked at every 25 ms from the start
  function WATCH() {
    window.__loads = []; window.__cardTexts = [];
    const add = (list, v) => { if (v !== null && !list.includes(v) && list.length < 200) list.push(v); };
    setInterval(() => {
      const l = window.__demo?.loading; if (l !== undefined) add(window.__loads, JSON.stringify(l));
      const c = document.getElementById('card');
      if (c && getComputedStyle(c).display !== 'none' && getComputedStyle(c).visibility !== 'hidden') add(window.__cardTexts, c.innerText.replace(/\s+/g, ' ').trim());
    }, 25);
  }
  const goodLoad = (s) => { try { const l = JSON.parse(s); return ['coming', 'here', 'failed'].includes(l.level) && ['coming', 'here', 'failed', 'none'].includes(l.next); } catch { return false; } };
  async function checkValues(p, where) {
    const seen = await p.evaluate(() => window.__loads ?? []).catch(() => []);
    check('LD6', where + ": at every look G.loading.level is 'coming', 'here' or 'failed', and next one of those or 'none'", seen.length > 0 && seen.every(goodLoad), 'shape not understood or missing: ' + brief(seen));
  }

  // A page whose requests go through `handle`. It does not wait for the "load" event: a held picture would hold that too.
  async function openHeld(level, handle) {
    const p = await C.openPage(env, opt.size, {level, dpr: 1, slow: true}); track(p);
    await p.evaluateOnNewDocument(WATCH);
    await p.setRequestInterception(true);          // with this on the browser's cache is off
    p.on('request', (r) => { handle(r); });
    p.goto(p.url0, {waitUntil: 'domcontentloaded', timeout: 60000}).catch(() => {});
    await p.waitForFunction(() => window.__demo?.loading && document.getElementById('cardA')?.getBoundingClientRect().width > 1, {timeout: 20000, polling: 50})
      .catch(() => { throw new Error('no start card with G.loading within 20 s while pictures were held or refused'); });
    await C.wait(300);
    return p;
  }
  const go = (r) => r.continue().catch(() => {});
  const cardLook = (p) => p.evaluate(() => {
    const G = window.__demo, q = (i) => document.getElementById(i);
    const vis = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return e.getBoundingClientRect().width > 1; };
    return {card: G.card?.kind ?? null, shown: vis(q('card')), a: vis(q('cardA')) ? q('cardA').innerText.trim() : '', text: vis(q('card')) ? q('card').innerText.replace(/\s+/g, ' ').trim() : '',
      level: G.loading?.level, next: G.loading?.next, time: G.time, spawned: G.spawned, out: G.lems.filter((b) => b.alive).length, name: G.level?.text?.name};
  });
  const isComing = (c) => c.level === 'coming' && c.card === 'start' && /^Loading(…|\.\.\.)$/.test(c.a);
  const isPlayable = (c) => c.level === 'here' && c.shown && c.a === 'Play';
  const sayCard = (c) => "G.loading.level '" + c.level + "', card " + c.card + ', button "' + c.a + '", "' + brief(c.text, 120) + '"';
  // Until the card is playable (or `stop` says so): real time passes and the stopped clock is moved in small steps.
  // Every look that is neither playable, "Loading…" nor the failure words is kept (LD4: it never waits silently).
  async function waitCard(p, stop = isPlayable, secs = 25) {
    const silent = [];
    let c = null;
    for (const t0 = Date.now(); Date.now() - t0 < secs * 1000;) {
      c = await cardLook(p);
      if (!isPlayable(c) && !(c.shown && /Loading|The picture did not load\./.test(c.text))) silent.push(sayCard(c));
      if (stop(c)) return {ok: true, c, silent};
      await p.evaluate(() => window.__qaStep?.(0.1)).catch(() => {});
      await C.wait(100);
    }
    return {ok: false, c, silent};
  }
  async function tapCard(p, sel = '#cardA') {
    const c = await C.centre(p, sel);
    if (!c) throw new Error('there is no ' + sel + ' on screen to tap');
    await p.evaluate(() => { window.__pressed?.splice(0); });
    await C.tapAt(p, ...c);
    const pressed = await p.evaluate(() => window.__pressed?.slice() ?? []);
    await p.evaluate(() => window.__qaStep?.(0));
    return pressed;
  }
  async function playsNow(p, rule, where) {
    await tapCard(p);
    await p.evaluate(() => window.__qaStep(2));
    const c = await cardLook(p);
    check(rule, where + ': Play starts the game', !c.shown && c.time > 0.5 && c.spawned >= 1, sayCard(c) + ', clock ' + c.time + ', out ' + c.spawned);
  }

  // LD3: the stand-in, from a picture of the screen with the cards and bars taken away
  async function standIn(p, level) {
    const L = C.LEVEL[level], cells = fs.readFileSync(path.join(C.GAME, 'levels', level, 'mask.bin')), W = L.size.w, H = L.size.h;
    const view = await p.evaluate(() => { const v = window.__demo.view, r = document.getElementById('view')?.getBoundingClientRect(); return v && r ? {z: v.z, x0: v.x0, y0: v.y0, dpr: v.dpr, left: r.left, top: r.top} : null; });
    if (!view) return check('LD3', 'the stand-in has the shape of the level (read through G.view)', false, 'shape not understood: no G.view or #view while the picture is held');
    // deep in ground, or deep in open air (mask.bin: bit 0 solid, bit 2 water), away from the burrow and the door
    const kind = (x, y) => { let solid = 0, air = 0; for (let j = y - 9; j <= y + 9; j += 3) for (let i = x - 9; i <= x + 9; i += 3) { const c = cells[j * W + i]; if (c & 1) solid++; else if (!(c & 4)) air++; } return solid === 49 ? 'ground' : air === 49 ? 'air' : null; };
    const places = [];
    for (let y = 12; y < H - 12; y += 11) for (let x = 12; x < W - 12; x += 11) {
      const k = kind(x, y);
      if (k && [L.burrow, L.door].every((o) => !o || Math.hypot(o.x - x, o.y - y) > 70)) places.push([k, view.left + (x - view.x0) * view.z / view.dpr, view.top + (y - view.y0) * view.z / view.dpr]);
    }
    await p.evaluate(() => { const s = document.createElement('style'); s.id = 'test-bare'; s.textContent = '#card,#end,#tray,#top,#chips,#loading,#pauseBar,button{visibility:hidden !important}'; document.head.appendChild(s); });
    await C.wait(100);
    const shot = await p.screenshot({encoding: 'base64'});
    await p.evaluate(() => document.getElementById('test-bare')?.remove());
    const r = await p.evaluate(async (shot, places) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, at = (px, py) => { const i = (Math.floor(py) * c.width + Math.floor(px)) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const common = (list) => { const m = new Map(); for (const v of list) { const k = (v[0] >> 4) + ',' + (v[1] >> 4) + ',' + (v[2] >> 4); const e = m.get(k) ?? m.set(k, {n: 0, sum: [0, 0, 0]}).get(k); e.n++; v.forEach((q, i) => e.sum[i] += q); } return [...m.values()].map((e) => ({share: e.n / list.length, rgb: e.sum.map((q) => Math.round(q / e.n))})).sort((a, b) => b.share - a.share); };
      const all = []; for (let py = 70; py < c.height - 100; py += 4) for (let px = 2; px < c.width - 2; px += 4) all.push(at(px, py));
      const bins = common(all);
      const inView = places.filter(([, px, py]) => px > 2 && px < c.width - 2 && py > 70 && py < c.height - 100);
      const got = (k) => inView.filter((q) => q[0] === k).map(([, px, py]) => at(px, py));
      const g = got('ground'), a = got('air'), near = (v, list) => list.some((o) => Math.abs(v[0] - o.rgb[0]) + Math.abs(v[1] - o.rgb[1]) + Math.abs(v[2] - o.rgb[2]) <= 24);
      const ca = common(a).filter((e) => e.share >= 0.1), cg = common(g).filter((e) => e.share >= 0.1);
      return {top6: bins.slice(0, 6).reduce((s, e) => s + e.share, 0), big: bins.filter((e) => e.share >= 0.05).length, ground: g.length, air: a.length,
        groundLikeAir: g.filter((v) => near(v, ca)).length / (g.length || 1), airLikeGround: a.filter((v) => near(v, cg)).length / (a.length || 1), colours: bins.slice(0, 6).map((e) => e.rgb.join('/') + ' ' + Math.round(e.share * 100) + '%')};
    }, shot, places);
    check('LD3', 'a stand-in is on the screen, not blank (at least two colours of 5% or more)', r.big >= 2, brief(r.colours));
    note('LD3 ' + level + ": flat colours are not judged (TAPS gives no figure): the six commonest colours of the stand-in's screen cover " + Math.round(r.top6 * 100) + '%');
    check('LD3', "it is drawn from the level's own ground: ground and open air (mask.bin) have different colours at their places", r.ground >= 10 && r.air >= 10 && r.groundLikeAir <= 0.1 && r.airLikeGround <= 0.1,
      r.ground + ' ground and ' + r.air + ' air places; ground coloured like air ' + Math.round(r.groundLikeAir * 100) + '%, air like ground ' + Math.round(r.airLikeGround * 100) + '%');
  }

  // LD3: every picture of the level held back, then let through one by one; `last` says which is let through last
  async function held(level, last, full) {
    const waiting = [], asked = [];
    let letAll = false;
    const p = await openHeld(level, (r) => { if (picturesOf(r.url(), level)) { asked.push(r.url()); if (!letAll) return void waiting.push(r); } go(r); });
    const where = C.LEVEL[level].text.name;
    await C.wait(700);
    check('LD3', where + ": opening the level fetches its start.jpg from the files beside the page", asked.some((u) => u.split('?')[0] === new URL('levels/' + level + '/start.jpg', p.url0.split('?')[0]).href), 'picture requests: ' + brief(asked));
    let c = await cardLook(p);
    check('LD3', where + ": while its pictures are held back G.loading.level is 'coming', the start card is up and its button reads \"Loading…\"", isComing(c), sayCard(c));
    if (full) {
      const pressed = await tapCard(p);
      c = await cardLook(p);
      check('LD3', where + ': a tap on "Loading…" flashes it (class pressed)', pressed.includes('cardA'), 'pressed: ' + J(pressed));
      check('LD3', where + ': and does nothing else: card still start, clock 0, nobody out', c.card === 'start' && c.shown && c.time === 0 && c.spawned === 0 && c.out === 0, sayCard(c) + ', clock ' + c.time + ', spawned ' + c.spawned);
      await p.evaluate(() => window.__qaStep(1));
      c = await cardLook(p);
      check('LD3', where + ': also after a stepped second: no level is played on the stand-in', isComing(c) && c.time === 0 && c.spawned === 0 && c.out === 0, sayCard(c) + ', clock ' + c.time + ', spawned ' + c.spawned);
      await standIn(p, level);
    }
    // let all but the last one through (more may be asked for as each arrives)
    const isLast = (r) => (last === 'start.jpg') === /\/start\.jpg/.test(r.url());
    for (let k = 0; k < 12; k++) {
      const i = waiting.findIndex((r) => !isLast(r));
      if (i < 0) break;
      go(waiting.splice(i, 1)[0]); await C.wait(300);
    }
    if (waiting.length && asked.length > waiting.length) {
      await C.wait(500); c = await cardLook(p);
      check('LD3', where + ': with ' + (last === 'start.jpg' ? 'only start.jpg' : 'only its other picture') + ' still on the way it still reads "Loading…"', isComing(c), sayCard(c));
    } else note('LD3 ' + where + ': the case "last picture ' + last + '" did not arise (asked: ' + asked.map((u) => u.split('/').pop()).join(' ') + ')');
    letAll = true; waiting.splice(0).forEach(go);
    const w = await waitCard(p);
    check('LD3', where + ": when the pictures are here G.loading.level is 'here' and the button reads \"Play\"", w.ok, sayCard(w.c));
    if (w.ok) await playsNow(p, 'LD3', where);
    await checkValues(p, where + ', pictures held');
    await p.shut();
  }
  scenario26('LD3a', 'dig-down', async () => {
    if (!(await hasLoading('LD3'))) return;
    await held('dig-down', 'start.jpg', true);
    await held('dig-down', 'other', false);
  });
  scenario26('LD3b', 'level1', async () => {
    if (!(await hasLoading('LD3', 'level1'))) return;
    await held('level1', 'start.jpg', true);
    await held('level1', 'other', false);
  });
  // LD3: the page carries no level picture; the door and built pictures are asked for when the level opens
  scenario26('LD3c', 'dig-down', async () => {
    if (!(await hasLoading('LD3'))) return;
    for (const level of ['dig-down', 'level1']) {
      const p = await C.openPage(env, opt.size, {level, dpr: 1, slow: true}); track(p);
      const texts = [], asked = new Set();
      p.on('request', (r) => { if (picturesOf(r.url(), level)) asked.add(r.url().split('?')[0]); });
      p.on('response', (r) => { if (/\.(html|js|mjs|json|css)(\?|$)/.test(r.url())) texts.push(r.text().catch(() => '')); });
      await C.load(p, p.url0);
      await C.wait(800);
      check('LD3', C.LEVEL[level].text.name + ': its start picture and its ' + (level === 'level1' ? 'built' : 'door') + ' picture are fetched from levels/' + level + '/ (two files at least)', asked.size >= 2, brief([...asked]));
      if (level === 'dig-down') {
        const all = (await Promise.all(texts)).join('\n'), inside = [];
        for (const n of C.LEVELS) {
          const b = fs.readFileSync(path.join(env.build, 'levels', n, 'start.jpg'));
          const from = 3 * Math.floor(b.length / 6);
          if (all.includes(b.subarray(from, from + 300).toString('base64'))) inside.push(n);
        }
        check('LD3', "the page carries no level picture (no level's start.jpg is inside its html or scripts)", texts.length > 0 && !inside.length, inside.length ? 'inside: ' + inside.join(' ') : 'no text file was seen');
      }
      await p.shut();
    }
  });

  // LD4: refuse the pictures chosen by `which`, the first `times` requests of each
  async function refused(level, times, which, how, body) {
    const count = new Map();
    let letAll = false;
    const p = await openHeld(level, (r) => {
      const u = r.url();
      if (picturesOf(u, level) && which(u)) {
        const n = (count.get(u) ?? 0) + 1; count.set(u, n);
        if (!letAll && n <= times) return void (how === '404' ? r.respond({status: 404, body: ''}) : r.abort('blockedbyclient')).catch(() => {});
      }
      go(r);
    });
    await body(p, count, () => { letAll = true; });
    // the refusals are meant: the browser's own "Failed to load resource" lines are not errors of the page
    for (let i = p.log.length - 1; i >= 0; i--) if (/Failed to load resource/.test(p.log[i])) p.log.splice(i, 1);
    await p.shut();
  }
  const everFailed = (p) => p.evaluate(() => window.__cardTexts.filter((t) => /did not load/.test(t)));
  const attempts = (count) => [...count].map(([u, n]) => u.split('/').pop() + ' x' + n).join(', ') || 'none';
  const total = (count) => [...count.values()].reduce((a, b) => a + b, 0);

  const once = (how) => async () => {
    if (!(await hasLoading('LD4'))) return;
    await refused('dig-down', 1, () => true, how, async (p, count) => {
      const where = 'refused once (' + (how === '404' ? 'answered 404' : 'the request fails') + ')';
      const w = await waitCard(p);
      check('LD4', where + ': the page asks again by itself, with no tap', count.size > 0 && [...count.values()].every((n) => n >= 2), 'requests: ' + attempts(count));
      check('LD4', where + ': the level then comes to "Play"', w.ok, sayCard(w.c));
      check('LD4', where + ': the card never said the picture did not load', !(await everFailed(p)).length, brief(await everFailed(p)));
      check('LD4', where + ': it never waits silently (at every look "Loading…", the failure words, or playable)', !w.silent.length, brief(w.silent.slice(0, 3)));
      if (w.ok) await playsNow(p, 'LD4', where);
      await checkValues(p, where);
    });
  };
  scenario26('LD4a', 'dig-down', once('abort'));
  scenario26('LD4b', 'dig-down', once('404'));

  async function twice(where, which) {
    await refused('dig-down', 2, which, 'abort', async (p, count, letAll) => {
      const failed = (c) => c.level === 'failed' && /The picture did not load\./.test(c.text);
      const w = await waitCard(p, failed, 25);
      check('LD4', where + ': the card says "The picture did not load." and G.loading.level is \'failed\'', w.ok, sayCard(w.c) + '; requests: ' + attempts(count));
      check('LD4', where + ': it never waits silently on the way there', !w.silent.length, brief(w.silent.slice(0, 3)));
      if (!w.ok) return;
      // let the requests come to rest first: the second of a picture may go out after the words are up (1.5 s real and of the clock)
      for (let k = 0; k < 5; k++) { await p.evaluate(() => window.__qaStep(0.3)); await C.wait(300); }
      const buttons = (await C.tappables(p, 'card')).filter((e) => !['soundCard', 'sound', 'homeCard'].includes(e.id)).map((e) => e.text);
      check('LD4', where + ': it has one button, "Try again" (the sound button and "All games" not counted)', J(buttons) === J(['Try again']), J(buttons));
      const before = attempts(count);
      check('LD4', where + ': the page had tried once more by itself: two requests of what was refused, no more', count.size > 0 && [...count.values()].every((n) => n === 2), before);
      for (let k = 0; k < 8; k++) { await p.evaluate(() => window.__qaStep(2)); await C.wait(500); }
      const c = await cardLook(p);
      check('LD4', where + ': it does not go on asking by itself (4 s real, 16 s of the clock)', attempts(count) === before && failed(c), attempts(count) + ' was ' + before + '; ' + sayCard(c));
      letAll();
      const n0 = total(count);
      const tried = (await C.tappables(p, 'card')).find((e) => e.text === 'Try again');
      if (!tried) return;
      const pressed = await tapCard(p, tried.id ? '#' + tried.id : '#cardA');
      check('LD4', where + ': "Try again" flashes when tapped (P1)', pressed.length > 0, J(pressed));
      const w2 = await waitCard(p);
      check('LD4', where + ': "Try again" fetches it again and the card comes to "Play"', w2.ok && total(count) > n0, sayCard(w2.c) + '; requests: ' + attempts(count));
      check('LD4', where + ': after "Try again" it never waits silently', !w2.silent.length, brief(w2.silent.slice(0, 3)));
      if (w2.ok) await playsNow(p, 'LD4', where);
      await checkValues(p, where);
    });
  }
  scenario26('LD4c', 'dig-down', async () => { if (await hasLoading('LD4')) await twice('every picture refused twice', () => true); });
  scenario26('LD4d', 'dig-down', async () => { if (await hasLoading('LD4')) await twice('start.jpg refused twice', (u) => /\/start\.jpg/.test(u)); });
  scenario26('LD4e', 'dig-down', async () => { if (await hasLoading('LD4')) await twice('the door picture refused twice, start.jpg let through', (u) => !/\/start\.jpg/.test(u)); });

  // ---------------------------------------------------------------- a server of its own, sending what a static site sends

  const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream'};
  async function site({gzip = false} = {}) {
    const log = [], waiting = [], st = {hold: () => false};
    const send = (q, r) => {
      let f = path.join(env.build, decodeURIComponent(q.url.split('?')[0]));
      if (f.endsWith(path.sep)) f += 'index.html';
      if (!f.startsWith(env.build) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
      let body = fs.readFileSync(f);
      const head = {'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'max-age=600'};
      if (gzip && /\.(html|js|mjs|json)$/.test(f) && /gzip/.test(q.headers['accept-encoding'] ?? '')) { body = zlib.gzipSync(body); head['content-encoding'] = 'gzip'; head.vary = 'Accept-Encoding'; }
      head['content-length'] = body.length;
      r.writeHead(200, head); r.end(body);
    };
    const server = http.createServer((q, r) => { log.push(q.url); if (st.hold(q.url)) waiting.push([q, r]); else send(q, r); });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const port = server.address().port;
    let up = true;
    return {log, st, url: (level) => 'http://127.0.0.1:' + port + '/index.html?qa=1&level=' + level,
      release: () => { st.hold = () => false; waiting.splice(0).forEach(([q, r]) => send(q, r)); },
      close: () => { if (!up) return; up = false; server.close(); server.closeAllConnections?.(); }};
  }
  // a page on that server. No request interception, so the browser's cache works.
  async function visit(web, level) {
    const p = await C.openPage(env, opt.size, {level, dpr: 1, slow: true}); track(p);
    await p.evaluateOnNewDocument(WATCH);
    p.url0 = web.url(level);
    return p;
  }
  // a second page of the same browser context: the same cache and storage
  async function sameContext(p) {
    const q = await p.browserContext().newPage();
    await q.setViewport(p.viewport());
    q.log = p.log; q.notes = p.notes; q.size = p.size;
    q.on('pageerror', (e) => q.log.push('page error: ' + e.message.slice(0, 200)));
    q.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|favicon|ERR_BLOCKED/.test(m.text() + (m.location().url || ''))) q.log.push('console error: ' + m.text().slice(0, 200)); });
    q.cdp = await q.createCDPSession();
    await q.cdp.send('Network.enable');
    await q.cdp.send('Network.setBlockedURLs', {urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*', '*favicon*']});
    return q;
  }
  const loadedBoth = (p, secs = 30) => p.waitForFunction(() => window.__demo?.loading?.level === 'here' && ['here', 'none'].includes(window.__demo.loading.next), {timeout: secs * 1000, polling: 100}).then(() => true).catch(() => false);
  const idle = (p) => p.waitForNetworkIdle({idleTime: 1000, timeout: 20000}).catch(() => {});

  // LD5
  scenario26('LD5a', 'dig-down', async () => {
    if (!(await hasLoading('LD5'))) return;
    for (const level of ['dig-down', 'level1', C.LEVELS.at(-1)]) {
      const i = C.LEVELS.indexOf(level), next = C.LEVELS[i + 1] ?? null, where = 'Level ' + (i + 1), web = await site();
      try {
        web.st.hold = (u) => picturesOf(u, level);
        const p = await visit(web, level);
        p.goto(p.url0, {waitUntil: 'domcontentloaded'}).catch(() => {});
        await p.waitForFunction(() => window.__demo?.loading, {timeout: 20000, polling: 50});
        await C.wait(2000);
        const early = web.log.filter((u) => levelIn(u) && levelIn(u) !== level && PICTURE.test(u));
        check('LD5', where + ": while its own pictures are on the way no other level's picture is asked for", !early.length, brief(early));
        web.release();
        const both = await loadedBoth(p);
        const l = await p.evaluate(() => window.__demo.loading);
        if (next) check('LD5', where + ": when it is playable the next level's pictures are fetched: G.loading.next goes to 'here'", both && l.next === 'here' && web.log.some((u) => picturesOf(u, next)), 'G.loading ' + J(l) + ', next pictures asked: ' + brief(web.log.filter((u) => picturesOf(u, next))));
        else check('LD5', where + ": the last level: G.loading.next is 'none'", both && l.next === 'none', 'G.loading ' + J(l));
        await idle(p);
        await tapCard(p);
        for (let k = 0; k < 10; k++) { await p.evaluate(() => window.__qaStep(1)); await C.wait(150); }
        const other = [...new Set(web.log.filter((u) => levelIn(u) && levelIn(u) !== level && levelIn(u) !== next))];
        check('LD5', where + ": nothing else is fetched ahead: no request under another level's folder" + (next ? ' but ' + next : ''), !other.length, brief(other));
        await checkValues(p, where);
        await p.shut();
      } finally { web.close(); }
    }
  });
  scenario26('LD5b', 'dig-down', async () => {
    if (!(await hasLoading('LD5'))) return;
    const web = await site();
    try {
      const p = await visit(web, 'dig-down');
      await C.load(p, p.url0);
      if (!(await loadedBoth(p))) return check('LD5', "Level 1 and the next level's pictures get here", false, J(await p.evaluate(() => window.__demo.loading)));
      await idle(p); await C.startPlaying(p);
      await P.solve(p, 'dig-down'); await P.runOut(p); await P.endUp(p);
      const c = await C.centre(p, '#endNext');
      if (!c) return check('LD5', 'set up: Dig Down won, with "Next level" on the end card', false, P.describe(await S(p)));
      const n = web.log.length;
      web.st.hold = () => true;
      await C.tapAt(p, ...c); await C.step(p, 0); await C.wait(1000); await C.step(p, 0);
      const k = await cardLook(p);
      check('LD5', '"Next level" opens at once: with every further request held back the next level\'s card reads "Play" within a second', k.name === 'Stand Guard' && isPlayable(k), k.name + ': ' + sayCard(k) + '; asked and held: ' + brief(web.log.slice(n)));
      if (isPlayable(k)) await playsNow(p, 'LD5', 'Stand Guard with the line dead');
      await p.shut();
    } finally { web.close(); }
  });
  // LD5: coats and close-ups never hold a level up; a next level that cannot come does not either
  scenario26('LD5c', 'dig-down', async () => {
    if (!(await hasLoading('LD5'))) return;
    const extra = [];
    const p = await openHeld('dig-down', (r) => { if (/\/(lem_[2-9]|hero_\d+)\.webp/.test(r.url())) return void extra.push(r.url()); go(r); });
    const w = await waitCard(p);
    check('LD5', 'with every coat sheet (lem_2 to 9) and close-up (hero_*) held back for good the level still comes to "Play"', w.ok, sayCard(w.c));
    if (w.ok) await playsNow(p, 'LD5', 'coats and close-ups held');
    note('LD5c: coat and close-up requests held: ' + extra.length);
    await p.shut();
  });
  scenario26('LD5d', 'dig-down', async () => {
    if (!(await hasLoading('LD5'))) return;
    const p = await openHeld('dig-down', (r) => { if (picturesOf(r.url(), 'stand-guard')) return void r.abort('blockedbyclient').catch(() => {}); go(r); });
    const w = await waitCard(p);
    check('LD5', "with the next level's pictures refused the level in hand still comes to \"Play\"", w.ok, sayCard(w.c));
    if (w.ok) await playsNow(p, 'LD5', "the next level's pictures refused");
    await C.wait(1500);
    const l = await p.evaluate(() => window.__demo.loading);
    check('LD6', "a next level whose pictures never arrived is not called 'here'", l.next === 'coming' || l.next === 'failed', J(l));
    for (let i = p.log.length - 1; i >= 0; i--) if (/Failed to load resource/.test(p.log[i])) p.log.splice(i, 1);
    await p.shut();
  });

  // LD6
  scenario26('LD6a', 'dig-down', async () => {
    if (!(await hasLoading('LD6'))) return;
    const web = await site();
    try {
      const visits = [];
      for (let k = 0; k < 2; k++) {
        const from = web.log.length, p = await visit(web, 'dig-down');
        await C.load(p, p.url0); await loadedBoth(p); await idle(p);
        visits.push(web.log.slice(from).filter((u) => !/favicon/.test(u)));
        await p.shut();
      }
      const queried = [...new Set(visits.flat().filter((u) => u.includes('?') && !u.startsWith('/index.html?')))];
      check('LD6', 'every file is asked for by a plain address (no "?")', !queried.length, brief(queried));
      const pics = visits.map((v) => [...new Set(v.filter((u) => PICTURE.test(u)))].sort());
      check('LD6', "a picture's address is the same on two visits", pics[0].length > 0 && J(pics[0]) === J(pics[1]), 'first only: ' + brief(pics[0].filter((u) => !pics[1].includes(u))) + '; second only: ' + brief(pics[1].filter((u) => !pics[0].includes(u))) + ', ' + pics[0].length + ' pictures');
    } finally { web.close(); }
  });
  scenario26('LD6b', 'dig-down', async () => {
    if (!(await hasLoading('LD6'))) return;
    const web = await site();
    try {
      const p = await visit(web, 'dig-down');
      await C.load(p, p.url0);
      const both = await loadedBoth(p);
      check('LD6', "first visit (max-age=600 server): G.loading says level and next are 'here'", both, J(await p.evaluate(() => window.__demo.loading)));
      await idle(p); await C.wait(500);
      web.close();
      const closed = p.log.length;                 // from here on a refused connection is this test's own doing
      const q = await sameContext(p);
      await q.evaluateOnNewDocument(WATCH);
      let err = '';
      await q.goto(p.url0, {waitUntil: 'domcontentloaded', timeout: 20000}).catch((e) => { err = e.message.split('\n')[0]; });
      const here = !err && (await q.waitForFunction(() => window.__demo?.loading?.level === 'here' && document.getElementById('cardA')?.innerText.trim() === 'Play', {timeout: 15000, polling: 100}).then(() => true).catch(() => false));
      check('LD6', 'second visit with no network at all (server closed, a new page, not a reload): the level seen before can be played', here, err || brief(await q.evaluate(() => ({loading: window.__demo?.loading ?? null, button: document.getElementById('cardA')?.innerText ?? null})).catch((e) => e.message)));
      if (here) await playsNow(q, 'LD6', 'with no network');
      await C.wait(300);
      for (let i = p.log.length - 1; i >= closed; i--) if (/^console error: .*ERR_CONNECTION_REFUSED/.test(p.log[i])) p.log.splice(i, 1);
      await p.shut();
    } finally { web.close(); }
  });
  // on the real clock: run alone
  scenario26('LD6r', 'dig-down', async () => {
    if (!(await hasLoading('LD6'))) return;
    const web = await site({gzip: true});
    const slow = {offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8};
    const timed = async (p, url) => {
      await p.cdp.send('Network.emulateNetworkConditions', slow);
      p.goto(url, {timeout: 90000}).catch(() => {});
      await C.wait(100);
      for (const t0 = Date.now(); Date.now() - t0 < 40000; await C.wait(20)) {
        const t = await p.evaluate((u) => (location.href === u && window.__demo?.loading?.level === 'here' && document.getElementById('cardA')?.innerText.trim() === 'Play' ? performance.now() / 1000 : null), url).catch(() => null);
        if (t !== null) return t;
      }
      return null;
    };
    try {
      const p = await visit(web, 'dig-down');
      const first = await timed(p, p.url0);
      await loadedBoth(p, 40); await idle(p);
      const q = await sameContext(p);
      const second = await timed(q, p.url0);
      const s = (t) => (t === null ? 'not within 40 s' : t.toFixed(2) + ' s');
      note('LD6r: Level 1 on 1.6 Mbit/s, 150 ms, html/js/json gzipped: playable after ' + s(first) + ' on a first visit, ' + s(second) + ' on a second');
      check('LD6', 'on a fast 3G line (1.6 Mbit/s, 150 ms; text gzipped as the site does) Level 1 can be played within 6 s of a first visit', first !== null && first <= 6, s(first));
      check('LD6', 'and within 1 s of a second visit', second !== null && second <= 1, s(second));
      await p.shut();
    } finally { web.close(); }
  });

  // ================================================================ sound: SN1 to SN7

  const NAMES = ['play', 'out', 'job_guard', 'job_dig', 'job_tunnel', 'job_slant', 'job_climb', 'job_glide', 'job_build', 'refused', 'pause', 'speed', 'button', 'dig', 'tunnel', 'slant', 'build', 'glide', 'fall', 'land', 'land_hard', 'turned', 'guard_walk', 'home', 'pass', 'lost', 'toomany', 'stuck', 'win10', 'win8'];
  const soundThings = (p) => p.evaluate(() => { const G = window.__demo; return {list: Array.isArray(G.sounds), music: G.music ? JSON.parse(JSON.stringify(G.music)) : null, on: G.soundOn}; });
  // the page has G.sounds, G.music and G.soundOn (SN7)
  async function hasSound(p, rule) {
    const t = await soundThings(p);
    const missing = [!t.list && 'G.sounds', !t.music && 'G.music', t.on === undefined && 'G.soundOn'].filter(Boolean);
    if (missing.length) { check(rule, 'with ?qa=1 the page keeps G.sounds, G.music and G.soundOn (SN7)', false, missing.join(', ') + (missing.length > 1 ? ' are' : ' is') + ' missing'); return false; }
    if (!('on' in t.music && 'layer' in t.music) || typeof t.on !== 'boolean') { check(rule, 'G.music = {tune, layer, on} and G.soundOn is true or false (SN7)', false, 'shape not understood: G.music ' + J(t.music) + ', G.soundOn ' + J(t.on)); return false; }
    return true;
  }
  async function soundPage(rule, level, o = {}) {
    const p = await open(level, {play: false, ...o});
    return (await hasSound(p, rule)) ? p : null;
  }

  // Writes down everything added to G.sounds, and what the game showed after every step of the stopped clock.
  async function record(p) {
    await S(p);                                  // C.snap puts its own counter round __qaStep first
    await p.evaluate(() => {
      const G = window.__demo, f = window.__qaStep;
      const R = window.__rec = {steps: [], sounds: [], bad: [], watch: 0, maxLen: 0, seen: new WeakSet()};
      const vis = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return e.getBoundingClientRect().width > 1; };
      R.take = () => {
        const list = G.sounds; if (!Array.isArray(list)) return;
        R.maxLen = Math.max(R.maxLen, list.length);
        if (list.length && list[0] !== G.sounds[0]) { if (!R.bad.length) R.bad.push('G.sounds gives a new object at every look'); return; }
        for (const e of list) {
          if (!e || typeof e !== 'object') { if (R.bad.length < 3) R.bad.push(JSON.stringify(e)); continue; }
          if (R.seen.has(e)) continue;
          R.seen.add(e);
          if ((typeof e.event !== 'string' || typeof e.at !== 'number') && R.bad.length < 3) R.bad.push(JSON.stringify(e));
          R.sounds.push({at: e.at, event: e.event, id: e.id ?? null, n: e.n ?? null, k: R.steps.length, watch: R.watch});
        }
      };
      // put on the page: displayed at all. A card may still be fading in on the real clock, so its opacity is not asked.
      const up = (e) => { if (!e || !e.getClientRects().length) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; };
      R.note = () => {
        const card = document.getElementById('card');
        R.steps.push({watch: R.watch, time: G.time, paused: !!G.paused, home: G.home, spawned: G.spawned, passed: !!G.passed, over: !!G.over,
          card: vis(card) ? card.getAttribute('data-kind') : null, end: vis(document.getElementById('end')),
          cardUp: up(card) ? card.getAttribute('data-kind') : null, endUp: up(document.getElementById('end')), intro: G.intro ?? null, layer: G.music?.layer ?? null, on: !!G.music?.on,
          lems: Object.fromEntries(G.lems.map((b) => [b.id, {alive: b.alive, state: b.state, x: b.x, y: b.y, dir: b.dir, fall: b.fall ?? 0, gliding: !!b.gliding, how: b.how ?? null, aim: !!b.aim}]))});
      };
      const g = (s) => { R.take(); const r = f(s); if (!G.paused) R.watch += s; R.take(); R.note(); return r; };
      g.counted = f.counted; window.__qaStep = g;
      R.take(); R.note();
    });
  }
  const recording = (p) => p.evaluate(() => { const R = window.__rec; R.take(); return {steps: R.steps, sounds: R.sounds, bad: R.bad, maxLen: R.maxLen}; });
  // what a tap (or anything) added to G.sounds
  async function added(p, fn) {
    const n = await p.evaluate(() => { window.__rec.take(); return window.__rec.sounds.length; });
    await fn(); await C.step(p, 0);
    return p.evaluate((n) => { window.__rec.take(); return window.__rec.sounds.slice(n); }, n);
  }
  const names = (l) => l.map((e) => e.event + (e.id === null ? '' : '#' + e.id)).join(' ') || 'nothing';
  const of = (rec, name) => rec.sounds.filter((e) => e.event === name);
  const stepAt = (rec, k) => rec.steps[Math.min(k, rec.steps.length - 1)];
  function shapes(rec, where) {
    check('SN7', where + ': every entry of G.sounds is {at, event, id, n} with a number for at and a name for event', !rec.bad.length && rec.sounds.length > 0, rec.bad.length ? 'shape not understood: ' + brief(rec.bad) : 'no entries at all');
    check('SN7', where + ": 'at' never goes down", rec.sounds.every((e, i) => !i || e.at >= rec.sounds[i - 1].at), brief(rec.sounds.filter((e, i) => i && e.at < rec.sounds[i - 1].at).slice(0, 3)));
    const odd = [...new Set(rec.sounds.map((e) => e.event).filter((e) => !NAMES.includes(e)))];
    check('SN2', where + ': only the names SN2 gives are in G.sounds', !odd.length, odd.join(' '));
  }
  // lemming events: test(before, now) asked of each lemming between step k-1 and step k
  function lemEvents(rec, test) {
    const out = [];
    for (let k = 1; k < rec.steps.length; k++) for (const [id, b] of Object.entries(rec.steps[k].lems)) {
      if (test(rec.steps[k - 1].lems[id], b)) out.push({k, id: +id});
    }
    return out;
  }
  const firstOf = (rec, test) => { const out = []; for (let k = 1; k < rec.steps.length; k++) if (test(rec.steps[k]) && !test(rec.steps[k - 1])) out.push({k}); return out; };
  // TAPS gives no figure for "at the step it happens": an entry counts when it is added from that step on, up to LATE stepped
  // watch seconds after it, and never before it.
  const LATE = 0.25;
  const inTime = (rec, x, k) => x.k >= k && x.watch - stepAt(rec, k).watch <= LATE + 1e-6;
  // One sound `name` for each event.
  function match(rec, name, events, sentence, {id = true, ids = null, some = true} = {}) {
    const got = of(rec, name), left = got.slice(), wrong = [];
    for (const e of events) {
      const i = left.findIndex((x) => inTime(rec, x, e.k) && (!id || (ids ? ids(x, e) : x.id === e.id)));
      if (i < 0) {
        const near = got.filter((x) => !id || x.id === e.id).sort((a, b) => Math.abs(a.k - e.k) - Math.abs(b.k - e.k))[0];
        wrong.push('at step ' + e.k + (id ? ' #' + e.id : '') + ': ' + (near ? 'nearest is ' + (near.k - e.k) + ' steps (' + (near.watch - stepAt(rec, e.k).watch).toFixed(2) + ' s) off, id ' + near.id : 'none'));
      } else left.splice(i, 1);
    }
    if (some && !events.length) return check('SN2', sentence, false, 'set up: the moment never came in this run');
    check('SN2', sentence, !wrong.length && !left.length, events.length + ' moments, ' + got.length + " '" + name + "' entries" + (wrong.length ? '; missing: ' + brief(wrong.slice(0, 3), 200) : '') + (left.length ? '; extra: ' + brief(left.slice(0, 3).map((x) => ({step: x.k, id: x.id})), 160) : ''));
  }
  const none = (rec, name, sentence) => check('SN2', sentence, !of(rec, name).length, brief(of(rec, name).slice(0, 4)));

  // SN2 and SN3 (2.7): 'land' only at the end of a survived fall of more than 30 units, no more than three a second. A fall is
  // due from 32 units and must be silent under 28 (between, either). A due one may go unheard only where three 'land' entries
  // are already in the second before it (thinned).
  function lands(rec, where) {
    const got = of(rec, 'land'), left = got.slice(), unheard = [], loud = [];
    // the drop: the lemming's `fall` once landed; if it fell again inside the step, at least what it had and at most 8 more
    const events = landings(rec).map((e) => { const a = rec.steps[e.k - 1].lems[e.id], b = stepAt(rec, e.k).lems[e.id], again = b.state === 'fall'; return {...e, lo: again ? a.fall : b.fall, hi: again ? a.fall + 8 : b.fall}; });
    const take = (e) => { const i = left.findIndex((x) => inTime(rec, x, e.k) && x.id === e.id); if (i < 0) return false; left.splice(i, 1); return true; };
    const due = events.filter((e) => e.lo >= 32), short = events.filter((e) => e.hi < 28), between = events.filter((e) => !due.includes(e) && !short.includes(e));
    let thinned = 0;
    for (const e of due) {
      if (take(e)) continue;
      if (got.filter((x) => x.k <= e.k && x.watch > stepAt(rec, e.k).watch - 1.051).length >= 3) { thinned++; continue; }
      unheard.push('at step ' + e.k + ' #' + e.id + ', a fall of ' + Math.round(e.lo) + ' units');
    }
    between.forEach(take);
    for (const e of short) if (take(e)) loud.push('at step ' + e.k + ' #' + e.id + ', a fall of ' + Math.round(e.hi) + ' units');
    check('SN2', where + ": one 'land' at the end of each survived fall of more than 30 units (one may go unheard only after three in the second before, SN3), none for a shorter one", !unheard.length && !loud.length && !left.length,
      events.length + ' landings (' + due.length + ' over 32 units, ' + short.length + ' under 28), ' + got.length + " 'land' entries, " + thinned + ' thinned' + (unheard.length ? '; unheard: ' + brief(unheard.slice(0, 4), 260) : '') + (loud.length ? '; heard though short: ' + brief(loud.slice(0, 4), 260) : '') + (left.length ? '; extra: ' + brief(left.slice(0, 3).map((x) => ({step: x.k, id: x.id})), 160) : ''));
    const most = got.length ? Math.max(...got.map((x, i) => got.filter((y, j) => j >= i && y.watch - x.watch < 0.999).length)) : 0;
    check('SN3', where + ": 'land' no more than three times a second", most <= 3, 'most in one second: ' + most);
  }
  // SN2 (2.7): 'glide' sounds when a gliding fall has gone 30 units. A glide that gets past 32 is due, one that ends under 28 is
  // silent, between the two either.
  function glides(rec, where) {
    const got = of(rec, 'glide'), left = got.slice(), wrong = [], loud = [], starts = opens(rec);
    const events = starts.map((e) => {
      const next = starts.find((o) => o.id === e.id && o.k > e.k)?.k ?? rec.steps.length;
      let far = 0, at = null;
      for (let k = e.k; k < next; k++) { const b = rec.steps[k].lems[e.id]; if (!b?.gliding) break; far = Math.max(far, b.fall); if (at === null && b.fall > 30) at = k; }
      return {...e, next, far, at};
    });
    const take = (e, f) => { const i = left.findIndex((x) => x.id === e.id && f(x)); if (i < 0) return false; left.splice(i, 1); return true; };
    const due = events.filter((e) => e.far >= 32), short = events.filter((e) => e.far < 28);
    for (const e of due) if (!take(e, (x) => inTime(rec, x, e.at))) wrong.push('at step ' + e.at + ' #' + e.id);
    for (const e of events) if (!due.includes(e) && !short.includes(e)) take(e, (x) => x.k >= e.k && x.k < e.next);
    for (const e of short) if (take(e, (x) => x.k >= e.k && x.k < e.next)) loud.push('at step ' + e.k + ' #' + e.id + ', a glide of ' + Math.round(e.far) + ' units');
    check('SN2', where + ": one 'glide' when each gliding fall has gone 30 units, with its id, none for a shorter one", due.length > 0 && !wrong.length && !loud.length && !left.length,
      events.length + ' glides opened (' + due.length + ' past 32 units, ' + short.length + ' under 28), ' + got.length + " 'glide' entries" + (wrong.length ? '; unheard: ' + brief(wrong.slice(0, 4), 200) : '') + (loud.length ? '; heard though short: ' + brief(loud.slice(0, 4), 200) : '') + (left.length ? '; extra: ' + brief(left.slice(0, 3).map((x) => ({step: x.k, id: x.id})), 160) : ''));
  }

  // the moments every game may have
  const outs = (rec) => { const seen = new Set(Object.keys(rec.steps[0].lems)), out = []; rec.steps.forEach((s, k) => { for (const id of Object.keys(s.lems)) if (!seen.has(id)) { seen.add(id); out.push({k, id: +id}); } }); return out; };
  const homes = (rec) => lemEvents(rec, (a, b) => a?.state === 'exit' && a.alive && !b.alive && b.state !== 'dead');
  const deaths = (rec, how) => lemEvents(rec, (a, b) => a && a.state !== 'dead' && b.state === 'dead' && b.how === how);
  // a lemming may land and drop again inside one step: it is falling at both looks, but its `fall` has started again
  const landings = (rec) => lemEvents(rec, (a, b) => a?.state === 'fall' && b.state !== 'dead' && (b.state !== 'fall' || b.fall < a.fall));
  const hurts = (rec) => lemEvents(rec, (a, b) => a && b.state === 'fall' && !b.gliding && b.fall > 175 && !(a.state === 'fall' && a.fall > 175));
  const opens = (rec) => lemEvents(rec, (a, b) => b.state === 'fall' && b.gliding && !(a?.state === 'fall' && a.gliding));
  function lives(rec, where) {
    match(rec, 'out', outs(rec), where + ": one 'out' for each lemming as it comes out of the burrow, with its id");
    match(rec, 'home', homes(rec), where + ": one 'home' as each is counted home, with its id", {some: false});
    check('SN2', where + ": 'home' has n = how many are home now (1, 2, 3 …)", J(of(rec, 'home').map((e) => e.n)) === J(homes(rec).map((e, i) => i + 1)), 'n: ' + of(rec, 'home').map((e) => e.n).join(' ') + '; home ' + homes(rec).length);
    lands(rec, where);
    match(rec, 'fall', hurts(rec), where + ": one 'fall' when a fall has gone far enough to hurt (no glider, past 175 units), none otherwise", {some: false});
    match(rec, 'land_hard', deaths(rec, 'fall'), where + ": one 'land_hard' with the puff of each fall that is not survived", {some: false});
    match(rec, 'lost', deaths(rec, 'water'), where + ": one 'lost' for each lemming lost any other way (water), none for a fall", {some: false});
  }
  // a tunneller, slant digger or digger: at least one stroke while at work, and none from a lemming that is not
  function strokes(rec, name, where) {
    const time = new Map();
    rec.steps.forEach((s, k) => { for (const [id, b] of Object.entries(s.lems)) if (b.alive && b.state === name) time.set(+id, (time.get(+id) ?? 0) + (k ? s.watch - rec.steps[k - 1].watch : 0)); });
    const heard = of(rec, name), workers = [...time].filter(([, t]) => t >= 1.5).map(([id]) => id);
    // at work at the look the entry was added in, the one before, or any look up to LATE before it
    const atWork = (e) => rec.steps.some((s, k) => k <= e.k && (k >= e.k - 1 || e.watch - s.watch <= LATE + 1e-6) && s.lems[e.id]?.state === name);
    note("SN2: the number of 'dig', 'tunnel' and 'slant' for each stroke is not checked (strokes are not counted from here), only at least one while a lemming works and none from a lemming that is not working");
    check('SN2', where + ": at least one '" + name + "' from each lemming while it works", workers.length > 0 && workers.every((id) => heard.some((e) => e.id === id && atWork(e))), workers.length ? 'workers ' + J(workers) + ", '" + name + "' ids " + J([...new Set(heard.map((e) => e.id))]) + ' (' + heard.length + ')' : 'set up: nobody worked for 1.5 s');
    const idlers = heard.filter((e) => !atWork(e));
    check('SN2', where + ": no '" + name + "' from a lemming that is not at that work", heard.length > 0 && !idlers.length, heard.length ? brief(idlers.slice(0, 3).map((e) => ({id: e.id, step: e.k, state: stepAt(rec, e.k).lems[e.id]?.state ?? null}))) : "no '" + name + "' at all");
  }
  // the level's own solution by taps, writing down which job went to whom
  async function playOn(p, level, o = {}) {
    const given = [];
    await P.solve(p, level, {inc: 0.05, onTap: (due) => given.push(due), ...o});
    return given;
  }
  const toEnd = async (p) => { await C.until(p, 'G.over', 400, 0.05); await P.endUp(p); for (let i = 0; i < 4; i++) await C.step(p, 0.1); };
  function jobs(rec, given, job, where) {
    const want = given.filter((d) => d.job === job), got = of(rec, 'job_' + job);
    check('SN2', where + ": one 'job_" + job + "' for each " + job + ' given, with the id of the lemming', want.length > 0 && J(got.map((e) => e.id)) === J(want.map((d) => d.id)), 'given to ' + J(want.map((d) => d.id)) + ', entries for ' + J(got.map((e) => e.id)));
  }
  async function game(rule, level) {
    const p = await soundPage(rule, level);
    if (!p) return null;
    await record(p);
    await C.tapSel(p, '#cardA');
    return p;
  }

  scenario26('SN2a', 'dig-down', async () => {
    const p = await game('SN2', 'dig-down'); if (!p) return;
    const given = await playOn(p, 'dig-down'); await toEnd(p);
    const rec = await recording(p), where = 'Dig Down won';
    shapes(rec, where);
    check('SN2', where + ": one 'play', on Play", of(rec, 'play').length === 1 && of(rec, 'play')[0].watch <= LATE + 1e-6, brief(of(rec, 'play')));
    lives(rec, where);
    jobs(rec, given, 'dig', where);
    strokes(rec, 'dig', where);
    match(rec, 'pass', firstOf(rec, (s) => s.passed), where + ": 'pass' once, at the step the pass mark is reached", {id: false});
    match(rec, 'win10', firstOf(rec, (s) => s.endUp), where + ": 'win10' once, on the end card with all ten home", {id: false});
    none(rec, 'win8', where + ": no 'win8'");
    for (const n of ['toomany', 'turned', 'guard_walk', 'tunnel', 'slant', 'build', 'glide', 'refused']) none(rec, n, where + ": nothing of that kind happens, no '" + n + "'");
    const last = rec.steps.at(-1);
    check('SN1', where + ": on the end card of a passed level the tune's layer is 'end'", last.end && last.layer === 'end', 'end card ' + last.end + ', layer ' + last.layer);
  });
  scenario26('SN2b', 'soft-landing', async () => {
    const p = await game('SN2', 'soft-landing'); if (!p) return;
    const given = await playOn(p, 'soft-landing', {only: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'], stop: 'G.lems.filter((b) => b.glide).length >= 9'});
    await toEnd(p);
    const rec = await recording(p), where = 'Soft Landing, nine gliders';
    shapes(rec, where);
    jobs(rec, given, 'glide', where);
    glides(rec, where);
    lives(rec, where);
    check('SN2', where + ': set up: one fell too far and nine landed', hurts(rec).length === 1 && deaths(rec, 'fall').length === 1 && landings(rec).length >= 9, hurts(rec).length + ' hurting falls, ' + deaths(rec, 'fall').length + ' deaths, ' + landings(rec).length + ' landings');
    match(rec, 'win8', firstOf(rec, (s) => s.endUp), where + ": 'win8' once, on the end card of a level passed with fewer than ten", {id: false});
    none(rec, 'win10', where + ": no 'win10'");
  });
  scenario26('SN2c', 'stand-guard', async () => {
    const p = await game('SN2', 'stand-guard'); if (!p) return;
    const given = await playOn(p, 'stand-guard'); await toEnd(p);
    const rec = await recording(p), where = 'Stand Guard';
    shapes(rec, where);
    jobs(rec, given, 'guard', where);
    jobs(rec, given, 'tunnel', where);
    strokes(rec, 'tunnel', where);
    const turns = [];
    for (let k = 1; k < rec.steps.length; k++) for (const [id, b] of Object.entries(rec.steps[k].lems)) {
      const a = rec.steps[k - 1].lems[id];
      if (!a || !a.alive || a.state !== 'walk' || a.aim || b.dir === a.dir) continue;
      // the walker may still be a step's walk (1.2 units) short of the guard's reach at the look before it turned
      const g = Object.entries(rec.steps[k].lems).find(([i, o]) => i !== id && o.alive && o.state === 'guard' && (o.x - a.x) * a.dir > 0 && Math.abs(o.x - a.x) < 10.5 && Math.abs(o.y - a.y) < 16);
      if (g) turns.push({k, id: +id, guard: +g[0]});
    }
    match(rec, 'turned', turns, where + ": one 'turned' each time a guard turns a walker (id: the walker's or the guard's)", {ids: (x, e) => x.id === e.id || x.id === e.guard});
    match(rec, 'guard_walk', lemEvents(rec, (a, b) => a?.state === 'guard' && b.state === 'walk'), where + ": one 'guard_walk' when a guard is sent walking, with its id");
    lives(rec, where);
  });
  scenario26('SN2d', 'turn-back', async () => {
    const p = await game('SN2', 'turn-back'); if (!p) return;
    const given = await playOn(p, 'turn-back'); await toEnd(p);
    const rec = await recording(p), where = 'Turn Back';
    shapes(rec, where);
    jobs(rec, given, 'slant', where);
    strokes(rec, 'slant', where);
    lives(rec, where);
  });
  scenario26('SN2e', 'up-and-over', async () => {
    const p = await game('SN2', 'up-and-over'); if (!p) return;
    const given = await playOn(p, 'up-and-over'); await toEnd(p);
    const rec = await recording(p), where = 'Up and Over';
    shapes(rec, where);
    jobs(rec, given, 'build', where);
    const pieces = lemEvents(rec, (a, b) => a?.state === 'build' && Math.abs(b.x - a.x) >= 2 && b.y < a.y - 1);
    match(rec, 'build', pieces, where + ": one 'build' for each stair piece laid, with the builder's id");
    const by = new Map(); for (const e of of(rec, 'build')) by.set(e.id, [...(by.get(e.id) ?? []), e.n]);
    check('SN2', where + ": along each stair n is the piece's number: it starts at 0 or 1 and goes up by one a piece", by.size > 0 && [...by.values()].every((l) => (l[0] === 0 || l[0] === 1) && l.every((n, i) => n === l[0] + i)), J([...by]));
    lives(rec, where);
  });
  scenario26('SN2f', 'soft-landing', async () => {
    const p = await game('SN2', 'soft-landing'); if (!p) return;
    await toEnd(p); await C.wait(400); await C.step(p, 0.4);
    const rec = await recording(p), where = 'Soft Landing left alone (all fall)';
    shapes(rec, where);
    lives(rec, where);
    match(rec, 'toomany', firstOf(rec, (s) => s.cardUp === 'hopeless'), where + ": 'toomany' once, with the too-many-lost card", {id: false});
    for (const n of ['win10', 'win8', 'pass']) none(rec, n, where + ": lost: no '" + n + "'");
    const s = await S(p), m = (await soundThings(p)).music;
    check('SN1', "on a lost level's end card the tune is not on", !!s.dom.end && m.on === false, 'end card ' + !!s.dom.end + ', G.music ' + J(m));
  });
  scenario26('SN2g', 'stand-guard', async () => {
    const p = await game('SN2', 'stand-guard'); if (!p) return;
    await C.until(p, 'G.lost >= 3', 120, 0.05); await C.step(p, 0.05);
    const rec = await recording(p), where = 'Stand Guard left alone (three drown)';
    shapes(rec, where);
    check('SN2', where + ': set up: three drowned', deaths(rec, 'water').length >= 3, deaths(rec, 'water').length + ' drowned');
    lives(rec, where);
  });
  scenario26('SN2h', 'dig-down', async () => {
    const p = await game('SN2', 'dig-down'); if (!p) return;
    await p.evaluate(() => { const G = window.__demo; for (const k in G.counts) G.counts[k] = 0; });     // S1 (2.8): the card waits while a job can be given
    await C.until(p, 'G.card?.kind === "stuck"', 150, 0.1);
    for (let i = 0; i < 10; i++) await C.step(p, 0.1);
    const rec = await recording(p);
    match(rec, 'stuck', firstOf(rec, (s) => s.cardUp === 'stuck'), "Dig Down left alone: 'stuck' once, with the stuck card", {id: false});
  });
  // the buttons and the refusals
  scenario26('SN2i', 'dig-down', async () => {
    const p = await soundPage('SN2', 'dig-down', {home: true}); if (!p) return;
    await record(p);
    let a = await added(p, () => C.tapSel(p, '#cardA'));
    check('SN2', "Play adds one 'play' and no 'button'", a.filter((e) => e.event === 'play').length === 1 && !a.some((e) => e.event === 'button'), names(a));
    const one = async (what, sel, allowed) => {
      a = await added(p, () => C.tapSel(p, sel));
      const got = a.filter((e) => ['pause', 'speed', 'button'].includes(e.event));
      check('SN2', what + " adds one '" + allowed.join("' or '") + "'", got.length === 1 && allowed.includes(got[0].event), names(a));
      await C.step(p, 0.3);
    };
    await one('the pause button', '#pause', ['pause']);
    await one('"Resume"', '#resume', ['pause', 'button']);
    await one('the speed button', '#fast', ['speed']);
    await one('the speed button again', '#fast', ['speed']);
    await one('the speed button back to 1×', '#fast', ['speed']);
    await one('the zoom button (another button)', '#zoom', ['button']);
    const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 290 && b.y < 310 && b.x > 140 && b.x < 165)?.id', 60, 'a walker on the ice', 0.05);
    await C.tapSel(p, C.jobSel('dig')); await C.step(p, 0.05);
    a = await added(p, () => C.tapLem(p, id));
    check('SN2', "a job refused with a reason (Dig on ice, R1) adds one 'refused', and no 'job_dig'", a.filter((e) => e.event === 'refused').length === 1 && !a.some((e) => e.event === 'job_dig'), names(a) + ', line "' + (await S(p)).say + '"');
    const q = await soundPage('SN2', 'soft-landing'); if (!q) return;
    await record(q);
    await C.tapSel(q, '#cardA');
    await C.tapSel(q, C.jobSel('glide'));
    const w = await P.when(q, 'L.find((b) => b.state === "walk")?.id');
    await C.tapLem(q, w);
    await P.when(q, 'L.every((b) => b.id === ' + w + ' || Math.abs(b.x - G.lems[' + w + '].x) > 26)', 20, 'the glider to stand clear');
    a = await added(q, () => C.tapLem(q, w));
    const r = a.filter((e) => e.event === 'refused');
    check('SN2', "a tap refused with a reason (a second glider, L2) adds one 'refused' with that lemming's id", r.length === 1 && r[0].id === w && !a.some((e) => e.event === 'job_glide'), names(a) + ' (lemming ' + w + ')');
  });
  // the opening's close-up waves with one 'out' (Z2)
  scenario26('SN2j', 'dig-down', async () => {
    const p = await soundPage('SN2', 'dig-down', {intro: true}); if (!p) return;
    await record(p);
    await C.tapSel(p, '#cardA');
    await C.until(p, 'G.intro === null', 8, 0.05);
    let rec = await recording(p);
    const during = of(rec, 'out').filter((e) => stepAt(rec, e.k).spawned === 0);
    check('SN2', "the opening close-up waves with one 'out' (before anybody has come out)", rec.steps.some((s) => s.intro !== null) && during.length === 1, "G.intro seen " + J([...new Set(rec.steps.map((s) => s.intro))]) + ", 'out' before the first lemming: " + during.length);
    await P.when(p, 'G.spawned >= 2', 30, 'two out', 0.05);
    rec = await recording(p);
    check('SN2', "and after it one 'out' for each lemming that comes out", of(rec, 'out').length === during.length + rec.steps.at(-1).spawned, of(rec, 'out').length + " 'out', " + rec.steps.at(-1).spawned + ' out of the burrow, ' + during.length + ' at the opening');
    // "Start again" asks "Leave this game?" first where a game is on, and may then start the new one at once or show the start card
    const from = (await recording(p)).sounds.length, k0 = (await recording(p)).steps.length;
    await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
    await C.step(p, 0);
    if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
    const second = await p.evaluate(() => ({intro: window.__demo.intro ?? null, spawned: window.__demo.spawned}));
    await C.until(p, 'G.intro === null', 8, 0.05); await C.step(p, 0.05);
    rec = await recording(p);
    const short = rec.sounds.slice(from).filter((e) => e.event === 'out' && stepAt(rec, e.k).spawned === 0);
    check('SN2', "the short second opening (no close-up) has no 'out'", second.intro === 'out' && second.spawned === 0 && rec.steps.length > k0 && !short.length, "the second opening began as " + J(second) + '; ' + short.length + " 'out' before anybody was out");
  });

  // SN1
  scenario26('SN1a', 'dig-down', async () => {
    const p = await soundPage('SN1', 'dig-down'); if (!p) return;
    await C.step(p, 2); await C.wait(700);
    const n = await p.evaluate(() => window.__demo.sounds.length), on = (await soundThings(p)).music.on;
    check('SN1', 'before the first tap of a visit G.sounds is empty and the tune is not on', n === 0 && on === false, n + ' entries, on ' + on);
    // a point on no button: the start card's words, else the bare screen above the card
    const at = await p.evaluate(() => { for (let y = 90; y < innerHeight; y += 12) { const e = document.elementFromPoint(innerWidth * 0.5, y); if (e && !e.closest('button,a,[role=button]')) return [innerWidth * 0.5, y]; } return null; });
    if (!at) return check('SN1', 'set up: a place on no button to tap', false, 'none found');
    await C.tapAt(p, ...at); await C.step(p, 0.5); await C.wait(100);
    const t = await soundThings(p), u = await S(p);
    check('SN1', 'the first tap, on no button, turns the tune on, on the start card already', t.music.on === true && u.card === 'start' && u.time === 0, 'G.music ' + J(t.music) + ', card ' + u.card);
    check('SN1', "its layer is 'calm'", t.music.layer === 'calm', J(t.music));
    await C.tapSel(p, '#cardA'); await C.step(p, 3);
    const v = await soundThings(p);
    check('SN1', 'and the tune plays on through the level', v.music.on === true && v.music.layer === 'calm', J(v.music));
  });
  scenario26('SN1b', 'dig-down', async () => {
    const p = await game('SN1', 'dig-down'); if (!p) return;
    await C.step(p, 6);
    await playOn(p, 'dig-down'); await C.until(p, 'G.passed', 300, 0.05);
    const rec = await recording(p);
    const steps = rec.steps.filter((s) => s.card === null && !s.over && !s.paused && !s.end && s.watch > 0);
    const busy = steps.map((s) => Object.values(s.lems).some((b) => b.alive && ['dig', 'tunnel', 'slant', 'build'].includes(b.state)));
    const long = {busy: 0, calm: 0}, wrong = [];
    for (let a = 0, b; a < steps.length; a = b) {
      for (b = a; b < steps.length && busy[b] === busy[a]; b++);
      const want = busy[a] ? 'busy' : 'calm';
      if (steps[b - 1].watch - steps[a].watch <= 4.3) continue;
      long[want]++;
      for (let k = a; k < b; k++) if (steps[k].watch - steps[a].watch > 4.15 && steps[k].layer !== want) { wrong.push({want, watch: +steps[k].watch.toFixed(2), layer: steps[k].layer, since: +steps[a].watch.toFixed(2)}); break; }
    }
    check('SN1', 'set up: the run has somebody at work for over 4 s on end, and nobody for over 4 s on end', long.busy > 0 && long.calm > 0, J(long));
    check('SN1', "somebody digging for more than 4 s on end: the layer is 'busy'", long.busy > 0 && !wrong.some((w) => w.want === 'busy'), brief(wrong.filter((w) => w.want === 'busy')));
    check('SN1', "nobody at work for more than 4 s on end: the layer is 'calm'", long.calm > 0 && !wrong.some((w) => w.want === 'calm'), brief(wrong.filter((w) => w.want === 'calm')));
    const changes = steps.filter((s, i) => i && s.layer !== steps[i - 1].layer).map((s) => s.watch);
    check('SN1', 'the layer changes no more often than once in 4 seconds', changes.length > 0 && changes.every((t, i) => !i || t - changes[i - 1] >= 3.9), changes.length ? 'changes at ' + changes.map((t) => t.toFixed(2)).join(' ') + ' s' : 'it never changed');
    check('SN1', 'the tune is on all through play', steps.length > 0 && steps.every((s) => s.on), steps.filter((s) => !s.on).length + ' of ' + steps.length + ' looks without it');
  });

  // SN3: what is added per watch second, at 2x and 4x, with several at work
  scenario26('SN3a', 'dig-down', async () => {
    for (const speed of [2, 4]) {
      const p = await game('SN3', 'dig-down'); if (!p) return;
      for (let k = 0; k < 3 && (await S(p)).speed !== speed; k++) await C.tapSel(p, '#fast');
      // three diggers side by side on the top floor, the rightmost first, so that all three are at work at once
      let given = 0;
      for (const x of [282, 268, 254]) {
        const id = await C.until(p, 'L.find((b) => b.state === "walk" && !b.aim && b.dir > 0 && b.y < 310 && Math.abs(b.x - ' + x + ') < 1.3)?.id', 30 / speed, 0.05 / speed);
        if (id !== null && (await P.giveJob(p, 'dig', id))) given++;
      }
      for (let i = 0; i < 40 / speed / 0.05 && !(await S(p)).over; i++) await C.step(p, 0.05);
      const rec = await recording(p), most = {};
      for (const name of new Set(rec.sounds.map((e) => e.event))) {
        const t = of(rec, name).map((e) => e.watch);
        most[name] = Math.max(...t.map((x, i) => t.filter((y, j) => j >= i && y - x < 0.999).length));
      }
      const workers = Math.max(...rec.steps.map((s) => Object.values(s.lems).filter((b) => b.alive && b.state === 'dig').length));
      note('SN3a at ' + speed + 'x: most entries of one name in a watch second ' + J(most) + ', most digging at once ' + workers);
      check('SN3', 'set up: ' + speed + '×, a busy game (three digs given, at least two digging at once, things heard)', given === 3 && workers >= 2 && rec.sounds.length > 20, given + ' given, ' + workers + ' at once, ' + rec.sounds.length + ' entries');
      // every watch second of the time three are digging holds a 'dig': no gap over 1 s between its start, the entries and its end
      const three = [];
      rec.steps.forEach((s, k) => {
        if (Object.values(s.lems).filter((b) => b.alive && b.state === 'dig').length < 3) return;
        if (three.at(-1)?.last === k - 1) Object.assign(three.at(-1), {last: k, to: s.watch}); else three.push({last: k, from: s.watch, to: s.watch});
      });
      const digs = of(rec, 'dig').map((e) => e.watch), silent = [];
      for (const {from, to} of three) {
        const t = [from, ...digs.filter((x) => x >= from - 1e-6 && x <= to + 1e-6), to];
        const gap = Math.max(...t.slice(1).map((x, i) => x - t[i]));
        if (gap > 1 + 1e-6 || t.length === 2) silent.push({from: +from.toFixed(2), to: +to.toFixed(2), entries: t.length - 2, longestGap: +gap.toFixed(2)});
      }
      const long = three.map((r) => +(r.to - r.from).toFixed(2));
      note('SN3a at ' + speed + 'x: three were digging together for ' + J(long) + ' watch seconds' + (long.some((x) => x >= 1) ? '' : ": under 1 s, so only 'at least one dig in that time' is asked"));
      check('SN3', 'at ' + speed + "×, while three dig 'dig' is still added in every watch second (at least one): thinned is not silenced", three.length > 0 && !silent.length, three.length ? silent.length ? brief(silent) + ", 'dig' entries in all " + digs.length : '' : 'set up: three never dug at once');
      check('SN3', 'at ' + speed + '×, in any one watch second no one name is added to G.sounds more than eight times', rec.sounds.length > 0 && Object.values(most).every((n) => n <= 8), J(most));
      // SN3 (2.7): 'land' no more than three a second; a working lemming's strokes no more than two a second for each lemming
      const each = {};
      for (const e of rec.sounds) if (['dig', 'tunnel', 'slant'].includes(e.event)) (each[e.event + '#' + e.id] ??= []).push(e.watch);
      const busiest = Math.max(0, ...Object.values(each).map((t) => Math.max(...t.map((x, i) => t.filter((y, j) => j >= i && y - x < 0.999).length))));
      check('SN3', 'at ' + speed + "×, 'land' no more than three times a second, and one lemming's strokes no more than twice a second", (most.land ?? 0) <= 3 && busiest > 0 && busiest <= 2, "'land' " + (most.land ?? 0) + ", one lemming's strokes " + busiest);
      await p.shut();
    }
  });

  // SN4
  const buttonLook = (p, id) => p.evaluate((id) => {
    const e = document.getElementById(id); if (!e) return null;
    const r = e.getBoundingClientRect(), c = getComputedStyle(e), box = document.getElementById(id === 'soundCard' ? 'card' : 'pauseBar')?.getBoundingClientRect();
    const rad = c.borderTopLeftRadius, px = rad.endsWith('%') ? parseFloat(rad) / 100 * r.width : parseFloat(rad);
    return {w: r.width, h: r.height, x: r.left, y: r.top, r: r.right, round: Math.abs(r.width - r.height) <= 2 && px >= r.width / 2 - 1, radius: rad, pressed: e.getAttribute('aria-pressed'), shown: r.width > 1 && c.display !== 'none' && c.visibility !== 'hidden', box: box ? {x: box.left, y: box.top, r: box.right} : null};
  }, id);
  const soundState = async (p, id) => { const t = await soundThings(p), b = await buttonLook(p, id); return {soundOn: t.on, music: t.music.on, pressed: b?.pressed ?? null}; };
  const isOn = (s) => s.soundOn === true && s.music === true && s.pressed === 'true';
  const isOff = (s) => s.soundOn === false && s.music === false && s.pressed === 'false';
  async function hasButton(p, id) {
    const b = await buttonLook(p, id);
    if (b?.shown) return b;
    check('SN4', 'there is a sound button #' + id, false, '#' + id + (b ? ' is not shown' : ' is missing'));
    return null;
  }
  async function tapSound(p, id, where) {
    await p.evaluate(() => { window.__pressed?.splice(0); });
    const n = (await S(p)).nAnswers;
    await C.tapSel(p, '#' + id); await C.step(p, 0.3); await C.wait(350);
    const pressed = await p.evaluate(() => window.__pressed?.slice() ?? []), a = await C.answersFrom(p, n);
    check('SN4', where + ': #' + id + ' shows a pressed flash (P1)', pressed.includes(id), 'pressed: ' + J(pressed));
    check('SN4', where + ": a tap on it gives one answer {kind: 'button', id} (T2)", a.length === 1 && a[0].kind === 'button' && [id, 'sound'].includes(a[0].id), J(a));
  }
  async function looks(p, id, where) {
    const b = await hasButton(p, id); if (!b) return null;
    check('SN4', where + ': #' + id + ' is at least 44 pixels each way', b.w >= 43.5 && b.h >= 43.5, b.w.toFixed(1) + ' x ' + b.h.toFixed(1));
    check('SN4', where + ': #' + id + ' is round', b.round, b.w.toFixed(1) + ' x ' + b.h.toFixed(1) + ', border-radius ' + b.radius);
    return b;
  }
  scenario26('SN4a', 'dig-down', async () => {
    const p = await soundPage('SN4', 'dig-down', {home: true}); if (!p) return;
    const b = await looks(p, 'soundCard', 'start card'); if (!b) return;
    check('SN4', "#soundCard is in the start card's top right corner (within 24 pixels of its top and right edges)", !!b.box && b.box.r - b.r >= -2 && b.box.r - b.r <= 24 && b.y - b.box.y >= -2 && b.y - b.box.y <= 24, 'button right ' + Math.round(b.r) + ' top ' + Math.round(b.y) + ', card ' + J(b.box));
    check('SN4', 'aria-pressed is "true" while sound is on (G.soundOn true at the start)', b.pressed === 'true' && (await soundThings(p)).on === true, 'aria-pressed ' + b.pressed + ', G.soundOn ' + (await soundThings(p)).on);
    // an ordinary tap first, so that the tune is on (SN1)
    await C.tapSel(p, '#cardA'); await C.step(p, 1); await C.tapSel(p, '#pause'); await C.step(p, 0.3);
    const c = await looks(p, 'sound', 'pause bar'); if (!c) return;
    const res = await p.evaluate(() => ['resume', 'sound', 'homePause'].map((i) => { const r = document.getElementById(i)?.getBoundingClientRect(); return r && r.width > 1 ? [r.left, r.right] : null; }));
    check('SN4', 'on the pause bar #sound stands between "Resume" and "All games"', res.every(Boolean) && res[0][1] <= res[1][0] + 1 && res[1][1] <= res[2][0] + 1, 'left-right of resume, sound, homePause: ' + J(res));
    check('SN4', '#sound says aria-pressed "true" while sound is on', c.pressed === 'true', c.pressed);
    await tapSound(p, 'sound', 'pause bar, to off');
    let s = await soundState(p, 'sound');
    check('SN4', 'a tap turns all sound off: G.soundOn false, the tune not on, aria-pressed "false"', isOff(s), J(s));
    await C.tapSel(p, '#resume'); await C.step(p, 2);
    s = await soundState(p, 'sound');
    check('SN4', 'and it stays off after Resume', s.soundOn === false && s.music === false, J(s));
    await C.tapSel(p, '#pause'); await C.step(p, 0.3);
    await tapSound(p, 'sound', 'pause bar, to on');
    s = await soundState(p, 'sound');
    check('SN4', 'the next tap turns it on again', s.soundOn === true && s.pressed === 'true', J(s));
    await C.tapSel(p, '#resume'); await C.step(p, 1);
    s = await soundState(p, 'sound');
    check('SN4', 'and after Resume the tune is on', s.music === true, J(s));
    const q = await soundPage('SN4', 'dig-down'); if (!q) return;
    if (!(await hasButton(q, 'soundCard'))) return;
    await tapSound(q, 'soundCard', 'start card, to off (the first tap of the visit)');
    s = await soundState(q, 'soundCard');
    check('SN4', 'on the start card the tap turns all sound off', isOff(s), J(s));
    await tapSound(q, 'soundCard', 'start card, to on');
    s = await soundState(q, 'soundCard');
    check('SN4', 'and the next tap on again, the tune with it', isOn(s), J(s));
  });
  scenario26('SN4b', 'dig-down', async () => {
    const p = await soundPage('SN4', 'dig-down'); if (!p) return;
    if (!(await hasButton(p, 'soundCard'))) return;
    for (const want of [false, true]) {
      const word = want ? 'on' : 'off';
      let q = p;
      if (want) { q = await sameContext(p); await C.load(q, p.url0); }
      if ((await soundThings(q)).on !== want) { await C.tapSel(q, '#soundCard'); await C.step(q, 0.1); }
      check('SN4', 'set up: sound turned ' + word, (await soundThings(q)).on === want, 'G.soundOn ' + (await soundThings(q)).on);
      await C.tapSel(q, '#next'); await C.step(q, 0.2);
      await C.ready(q);
      let b = await buttonLook(q, 'soundCard'), t = await soundThings(q);
      const name = (await S(q)).name;
      check('SN4', 'turned ' + word + ', it is kept for the visit: the same on another level', name === 'Stand Guard' && t.on === want && b?.pressed === String(want), name + ', G.soundOn ' + t.on + ', aria-pressed ' + b?.pressed);
      const again = await sameContext(p);
      await C.load(again, p.url0);
      b = await buttonLook(again, 'soundCard'); t = await soundThings(again);
      check('SN4', 'turned ' + word + ', it is remembered for next time (the page opened again in the same browser)', t.on === want && b?.pressed === String(want), 'G.soundOn ' + t.on + ', aria-pressed ' + b?.pressed);
      await again.close();
    }
  });
  scenario26('SN4c', 'dig-down', async () => {
    const p = await C.openPage(env, '360x640', {level: 'dig-down', dpr: 1, home: true}); track(p);
    if (!(await hasSound(p, 'SN4'))) return;
    await C.tapSel(p, '#pause'); await C.step(p, 0.3);
    if (!(await looks(p, 'sound', '360 wide'))) return;
    const r = await p.evaluate(() => ['resume', 'sound', 'homePause'].map((i) => { const b = document.getElementById(i)?.getBoundingClientRect(); return b && b.width > 1 ? {mid: b.top + b.height / 2, l: b.left, r: b.right} : null; }));
    check('SN4', 'at 360 wide the pause bar with #sound is still on one line, all of it on screen', r.every(Boolean) && r.every((b) => Math.abs(b.mid - r[0].mid) <= 8 && b.l >= 0 && b.r <= 360), J(r));
  });

  // SN5
  const hide = (p, h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => h}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => (h ? 'hidden' : 'visible')}); document.dispatchEvent(new Event('visibilitychange')); }, h);
  scenario26('SN5a', 'dig-down', async () => {
    const p = await soundPage('SN5', 'dig-down', {home: true}); if (!p) return;
    await C.tapSel(p, '#cardA'); await C.step(p, 2);
    const tune = async () => (await soundThings(p)).music.on;
    const later = async () => { await C.wait(300); await C.step(p, 0.3); return tune(); };
    const is = async (rule, name, want) => { const on = await tune(); check(rule, name, on === want, 'G.music.on ' + on); };
    await is('SN5', 'set up: the tune is on in play', true);
    await C.tapSel(p, '#pause'); await later();
    await is('SN5', 'paused: within 0.3 s the tune is not on', false);
    await C.tapSel(p, '#resume'); await C.step(p, 0.3);
    await is('SN5', 'on Resume it is on again', true);
    await P.giveJob(p, 'dig', await P.onSnow(p)); await C.step(p, 1);
    await C.tapSel(p, '#again');
    check('SN5', 'set up: the leave card is up', (await S(p)).card === 'leave', 'card ' + (await S(p)).card);
    await later();
    await is('SN5', 'with a leave card up: within 0.3 s the tune is not on', false);
    await C.tapSel(p, '#cardB'); await C.step(p, 0.3);
    await is('SN5', 'on "Keep playing" it is on again', true);
    await C.step(p, 1);
    const way = ' (the page is told so by overriding document.hidden and visibilityState and sending visibilitychange)';
    await hide(p, true); await C.step(p, 0);
    await is('SN5', 'page hidden: the tune is not on at once' + way, false);
    await C.step(p, 1);
    await is('SN5', 'it stays off while hidden', false);
    await hide(p, false); await C.step(p, 0.3);
    if ((await S(p)).paused) { note('SN5a: the page was paused after being hidden: "Resume" tapped'); await C.tapSel(p, '#resume'); await C.step(p, 0.3); }
    await is('SN5', 'shown again: the tune is on again', true);
    await C.tapSel(p, '#pause'); await C.step(p, 0.3);
    await hide(p, true); await C.step(p, 0); await hide(p, false); await C.step(p, 0.3);
    await is('SN5', 'hidden and shown while paused: the tune stays off until Resume', false);
    await C.tapSel(p, '#resume'); await C.step(p, 0.3);
    await is('SN5', 'and on Resume it is on', true);
  });

  // SN6: this Chrome has no navigator.audioSession, so the page is given one before it loads
  const SESSION = () => { Object.defineProperty(navigator, 'audioSession', {configurable: true, value: {type: 'auto'}}); };
  scenario26('SN6a', 'dig-down', async () => {
    if (!(await soundPage('SN6', 'dig-down'))) return;
    for (const qa of [false, true]) {
      const p = await C.openPage(env, opt.size, {level: 'dig-down', dpr: 1, slow: true, qa}); track(p);
      await p.evaluateOnNewDocument(SESSION);
      await p.goto(p.url0, {waitUntil: 'load', timeout: 120000});
      await C.ready(p); await C.wait(300);
      const c = await C.centre(p, '#cardA');
      if (!c) { check('SN6', 'set up: a start card to tap', false, 'no #cardA'); continue; }
      await C.tapAt(p, ...c); await C.wait(800);
      const type = await p.evaluate(() => navigator.audioSession?.type);
      if (qa) note("SN6a: with ?qa=1 navigator.audioSession.type after the first tap is '" + type + "' (TAPS does not say; not checked)");
      else check('SN6', "where the browser has navigator.audioSession the game sets its type to 'playback' (looked at after the first tap, without ?qa=1)", type === 'playback', 'type ' + J(type));
      await p.shut();
    }
  });

  // SN7: audio contexts, counted from before the page loads
  const COUNT = () => {
    window.__ac = [];
    for (const name of ['AudioContext', 'webkitAudioContext']) {
      const Real = window[name]; if (!Real) continue;
      window[name] = new Proxy(Real, {construct(t, a, nt) { const o = Reflect.construct(t, a, nt); window.__ac.push(o); return o; }});
    }
  };
  async function counted(level, o) {
    const p = await C.openPage(env, opt.size, {level, dpr: 1, slow: true, ...o}); track(p);
    await p.evaluateOnNewDocument(COUNT);
    return p;
  }
  const contexts = (p) => p.evaluate(() => window.__ac.map((c) => c.state));
  scenario26('SN7a', 'dig-down', async () => {
    if (!(await soundPage('SN7', 'dig-down'))) return;
    const p = await counted('dig-down', {});
    await C.load(p, p.url0); await C.startPlaying(p);
    await P.solve(p, 'dig-down'); await P.runOut(p); await P.endUp(p);
    const s = await S(p);
    check('SN7', 'set up: a whole level played to its end card', s.over && !!s.dom.end, P.describe(s));
    check('SN7', 'with ?qa=1 no audio context is ever made, through a whole played level', (await contexts(p)).length === 0, J(await contexts(p)));
    const f = await counted('dig-down', {film: true});
    await f.goto(f.url0, {waitUntil: 'load', timeout: 120000});
    await f.waitForFunction('window.__demo && window.__demo.level && typeof window.__film === "function"', {timeout: 60000, polling: 50});
    await C.film(f, 1);
    await f.waitForFunction('window.__demo.view', {timeout: 30000, polling: 50});
    await C.film(f, 80); await C.wait(300);
    check('SN7', 'film mode (?film=1) is silent: no audio context is made through the demo', (await contexts(f)).length === 0, J(await contexts(f)));
  });
  scenario26('SN7b', 'dig-down', async () => {
    if (!(await soundPage('SN7', 'dig-down'))) return;
    const p = await counted('dig-down', {qa: false});
    await p.goto(p.url0, {waitUntil: 'load', timeout: 120000});
    await C.ready(p); await C.wait(2000);
    let c = await contexts(p);
    check('SN7', 'without ?qa=1 no audio context is running before the first tap', !c.includes('running'), J(c));
    const at = await C.centre(p, '#cardA');
    if (!at) return check('SN1', 'set up: a start card to tap', false, 'no #cardA');
    await C.tapAt(p, ...at); await C.wait(1000);
    c = await contexts(p);
    check('SN1', 'the first tap unlocks sound: without ?qa=1 an audio context is running after it', c.includes('running'), J(c));
  });
  scenario26('SN7c', 'dig-down', async () => {
    const p = await game('SN7', 'dig-down'); if (!p) return;
    await C.step(p, 0.2);
    const zoom = await C.centre(p, '#zoom');
    if (!zoom) return check('SN7', 'set up: a zoom button to fill the list with', false, 'no #zoom');
    // SN3 thins every name to eight a second: the taps are stepped 0.14 s apart (about seven a second) so that each is kept
    for (let i = 0; i < 530; i++) {
      await C.rawTap(p, ...zoom);
      await p.evaluate(() => window.__qaStep(0.14));
    }
    await C.settle(p, 100); await C.step(p, 0.1);
    const rec = await recording(p), list = await p.evaluate(() => window.__demo.sounds.map((e) => ({event: e.event, at: e.at})));
    check('SN7', 'set up: more than 500 sounds were made', rec.sounds.length > 500, rec.sounds.length + ' entries seen in all');
    check('SN7', 'G.sounds never holds more than 500', rec.maxLen <= 500 && list.length <= 500, 'held up to ' + rec.maxLen);
    const last = rec.sounds.at(-1);
    check('SN7', "and keeps the newest: it holds 500, the last one made among them, the first ('play') gone", list.length === 500 && list.at(-1).event === last?.event && list.at(-1).at === last?.at && !list.some((e) => e.event === 'play'), list.length + ' held, first ' + J(list[0]) + ', last ' + J(list.at(-1)) + ', last made ' + J(last && {event: last.event, at: last.at}));
  });
}
