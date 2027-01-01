// TAPS 2.6, "Cuter" (C2, C3, Z2, E2, H1): scenarios for tests/scenarios.mjs, written from TAPS.md alone before the page had them.
// They are registered with T.scenario26(tag, level, fn): tag v26, skipped unless --with26 is given (see scenarios.mjs).
//
// What is drawn is seen from outside: drawImage is wrapped before the page loads (HOOK below), and for every draw that takes
// a cell of a coat sheet or of a close-up sheet the sheet, the cell and the place on the screen are kept.
// ASSUMPTIONS, not in TAPS (measured on the 2.5 page and its pictures):
//   - a coat sheet is a grid of 256 x 320 cells, 8 across, counted row by row from 0 (today 31 cells; TAPS 2.6 adds 31 joy,
//     32 wave_1, 33 front_blink). The old wave cell is 15 (today's sheet and today's leaving);
//   - a close-up sheet is a grid of 640 x 800 cells counted row by row in the order TAPS names them: front, front_blink,
//     wave, wave_1;
//   - a coat's number in G.drawn.coats is its file's: 1 = lem.webp, N = lem_N.webp, hero_N.webp;
//   - a lemming's cell is drawn with its feet point half way across and 0.86 of the way down, on the lemming's x, y; its width
//     is 55 level units times 0.96 + 0.06 * lane, its height 1.25 times that ("as before", C2). lane is the lemming's own
//     field in G.lems (engine/rules.js); where the page's lemmings have none it is frac(id * 0.37).
// Every scenario first looks for the thing it needs and stops with one FAIL if it is not there. V26_TRY=1 in the environment
// makes it go on regardless (and calls coats 2, 4 and 6 little when the page names none): only for trying the machinery on
// an older page, never for a run that judges one: with it set, one check of rule ERR always fails.
import * as C from './messy_common.mjs';
import * as P from './messy_play.mjs';

const TRY = process.env.V26_TRY === '1';
const JOY = 31, WAVE1 = 32, BLINK = 33, WAVE = 15;
const HERO = {front: 0, front_blink: 1, wave: 2, wave_1: 3};
const before = (id, lane) => 0.96 + 0.06 * (typeof lane === 'number' ? lane : (id * 0.37) % 1);   // today's size factor of a lemming's cell
const CELL_W = 55, CELL_H = 68.75;
const STAGES = ['jump', 'wave', 'in'];

// ------------------------------------------------------------------ inside the page, before it loads
function HOOK(TRY) {
  const V = window.__v26 = {log: null, other: new Set()};
  // a picture drawn that is taken for neither a coat sheet nor a close-up sheet: for the failure words
  const unknown = (img) => {
    const src = String(img.src || img.__src || ''), name = /^data:/.test(src) ? 'data:' : /^blob:/.test(src) ? 'blob:' : src.split(/[?#]/)[0].split('/').pop();
    if (V.other.size < 25) V.other.add((name || img.constructor.name) + ' ' + (img.naturalWidth || img.videoWidth || img.width) + 'x' + (img.naturalHeight || img.videoHeight || img.height));
  };
  const what = (img) => {
    if (img.__sheet) return img.__sheet;
    const src = String(img.src || img.__src || ''), name = src.split(/[?#]/)[0].split('/').pop();
    const W = img.naturalWidth || img.videoWidth || img.width, H = img.naturalHeight || img.videoHeight || img.height;
    let m;
    if ((m = /^hero_(\d+)\.webp$/.exec(name))) return {k: 'hero', n: +m[1], W, H};
    if ((m = /^lem(?:_(\d+))?\.webp$/.exec(name))) return {k: 'coat', n: +(m[1] ?? 1), W, H};
    if (W === 2048 && (H === 1280 || H === 1600) && !(img instanceof HTMLCanvasElement)) return {k: 'coat', n: /^(data|blob):/.test(src) ? 1 : null, W, H};
    return null;
  };
  const cib = window.createImageBitmap;
  if (cib) window.createImageBitmap = function (src, ...a) { return cib.call(this, src, ...a).then((b) => { const i = src && (src.src || src.__src); if (i) b.__src = i; return b; }); };
  const box = (m, x, y, w, h) => { const xs = [], ys = []; for (const [u, v] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { xs.push(m.a * u + m.c * v + m.e); ys.push(m.b * u + m.d * v + m.f); } const l = Math.min(...xs), t = Math.min(...ys); return {x: l, y: t, w: Math.max(...xs) - l, h: Math.max(...ys) - t,
    // the feet point and the two sides as drawn, which hold also when the cell is drawn tilted
    fx: m.a * (x + 0.5 * w) + m.c * (y + 0.86 * h) + m.e, fy: m.b * (x + 0.5 * w) + m.d * (y + 0.86 * h) + m.f, tw: Math.hypot(m.a, m.b) * Math.abs(w), th: Math.hypot(m.c, m.d) * Math.abs(h)}; };
  for (const X of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].filter(Boolean)) {
    const {drawImage, clearRect} = X.prototype;
    X.prototype.clearRect = function (x, y, w, h) {
      const c = this.canvas;
      if (c.__spr?.length) { const r = box(this.getTransform(), x, y, w, h); c.__spr = c.__spr.filter((s) => { const cx = s.x + s.w / 2, cy = s.y + s.h / 2; return !(cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h); }); }
      return clearRect.call(this, x, y, w, h);
    };
    X.prototype.drawImage = function (img, ...a) {
      try {
        const iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height;
        let sx = 0, sy = 0, sw = iw, sh = ih, dx, dy, dw = iw, dh = ih;
        if (a.length >= 8) [sx, sy, sw, sh, dx, dy, dw, dh] = a; else if (a.length >= 4) [dx, dy, dw, dh] = a; else [dx, dy] = a;
        const c = this.canvas, m = this.getTransform(), sheet = what(img), items = [];
        if (!sheet && !img.__spr?.length && V.log) unknown(img);
        if (sheet) {
          const cw = sheet.k === 'coat' ? 256 : 640, ch = sheet.k === 'coat' ? 320 : 800;
          if (sw > cw * 1.5 || sh > ch * 1.5) c.__sheet = sheet;          // a whole sheet copied (a tinted copy, say)
          else items.push({k: sheet.k, n: sheet.n, W: sheet.W, H: sheet.H, sw, sh, cell: Math.floor((sy + sh / 2) / ch) * Math.round(sheet.W / cw) + Math.floor((sx + sw / 2) / cw), ...box(m, dx, dy, dw, dh)});
        } else if (img.__spr?.length) {                                   // a canvas a cell was drawn on first
          for (const s of img.__spr) {
            const cx = s.x + s.w / 2, cy = s.y + s.h / 2; if (cx < sx || cx > sx + sw || cy < sy || cy > sy + sh) continue;
            items.push({...s, ...box(m, dx + (s.x - sx) * dw / sw, dy + (s.y - sy) * dh / sh, s.w * dw / sw, s.h * dh / sh)});
          }
        }
        if (!items.length) { const r = box(m, dx, dy, dw, dh); if (c.__spr?.length && r.w >= c.width * 0.9 && r.h >= c.height * 0.9) c.__spr = []; }
        else for (const s of items) {
          s.alpha = this.globalAlpha;
          c.__spr = (c.__spr ?? []).filter((o) => Math.hypot(o.x + o.w / 2 - s.x - s.w / 2, o.y + o.h / 2 - s.y - s.h / 2) > 0.2 * s.w).slice(-60);
          c.__spr.push(s);
          if (V.log && V.log.length < 4000 && s.alpha > 0.05) V.log.push({c, s});
        }
      } catch (e) { V.error = String(e); }
      return drawImage.call(this, img, ...a);
    };
  }
  // a sprite of a canvas that is in the page, in CSS pixels
  V.css = (c, s) => { const r = c.getBoundingClientRect(), kx = r.width / c.width, ky = r.height / c.height; return {k: s.k, n: s.n, cell: s.cell, W: s.W, H: s.H, sw: s.sw, sh: s.sh, x: r.left + s.x * kx, y: r.top + s.y * ky, w: s.w * kx, h: s.h * ky, fx: r.left + s.fx * kx, fy: r.top + s.fy * ky, tw: s.tw * kx, th: s.th * ky, on: c.id || 'canvas', inEnd: !!c.closest('#end')}; };
  const seen = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const st = getComputedStyle(n); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity < 0.05) return false; } return e.getBoundingClientRect().width > 1; };
  // what of an element can be seen: its box cut by every ancestor that does not let its content stick out
  V.clip = (e) => {
    const r = e.getBoundingClientRect(), o = {l: r.left, t: r.top, r: r.right, b: r.bottom};
    for (let n = e.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      const st = getComputedStyle(n), q = n.getBoundingClientRect();
      if (st.overflowX !== 'visible') { o.l = Math.max(o.l, q.left); o.r = Math.min(o.r, q.right); }
      if (st.overflowY !== 'visible') { o.t = Math.max(o.t, q.top); o.b = Math.min(o.b, q.bottom); }
    }
    return o;
  };
  // the names of the pictures shown as elements, for the failure words
  V.domNames = () => [...document.body.querySelectorAll('*')].map((e) => { const bg = getComputedStyle(e).backgroundImage, url = e.tagName === 'IMG' ? e.currentSrc || e.src : (/url\("?([^")]+)"?\)/.exec(bg) ?? [])[1]; return url && seen(e) ? (/^data:/.test(url) ? 'data:' : url.split(/[?#]/)[0].split('/').pop()) : null; }).filter(Boolean).slice(0, 25);
  // step the stopped clock and give back what was drawn in that step on canvases that are in the page
  // (a second canvas laid over the game may be drawn once and left: what is on it counts for as long as it is seen)
  V.frame = (dt) => {
    V.log = []; window.__qaStep(dt); const out = V.log.filter(({c}) => c.id === 'view' && seen(c)).map(({c, s}) => V.css(c, s)); V.log = null;
    for (const c of document.querySelectorAll('canvas')) if (c.id !== 'view' && c.__spr?.length && seen(c)) out.push(...c.__spr.filter((s) => s.alpha > 0.05).map((s) => V.css(c, s)));
    return out;
  };
  // pictures put on the page as elements: <img>, or a sheet as a background
  V.dom = () => {
    const out = [];
    for (const e of document.body.querySelectorAll('*')) {
      const bg = getComputedStyle(e).backgroundImage, url = e.tagName === 'IMG' ? e.currentSrc || e.src : (/url\("?([^")]+)"?\)/.exec(bg) ?? [])[1];
      const m = url && /(?:^|\/)(hero|lem)(?:_(\d+))?\.webp(?:[?#]|$)/.exec(url); if (!m || !seen(e)) continue;
      const r = e.getBoundingClientRect(), st = getComputedStyle(e), k = m[1] === 'hero' ? 'hero' : 'coat';
      let cell = null;
      if (e.tagName !== 'IMG') {
        const size = st.backgroundSize.split(' '), pos = [st.backgroundPositionX, st.backgroundPositionY], el = [e.offsetWidth, e.offsetHeight];
        const big = [0, 1].map((i) => (/%$/.test(size[i] ?? '') ? el[i] * parseFloat(size[i]) / 100 : parseFloat(size[i])));
        const at = [0, 1].map((i) => (/%$/.test(pos[i]) ? (el[i] - big[i]) * parseFloat(pos[i]) / 100 : parseFloat(pos[i])));
        if (big.every((v) => v > 0)) cell = Math.round(-at[1] / el[1]) * Math.round(big[0] / el[0]) + Math.round(-at[0] / el[0]);
      }
      out.push({k, n: +(m[2] ?? 1), cell, x: r.left, y: r.top, w: r.width, h: r.height, on: e.id || e.tagName, inEnd: !!e.closest('#end'), clip: V.clip(e)});
    }
    return out;
  };
  // G.drawn, read tolerantly. null = not there; {bad} = there but not understood
  V.coats = () => {
    const c = window.__demo?.drawn?.coats; if (!c) return null;
    const list = Array.isArray(c) ? c.map((e) => (Array.isArray(e) ? {id: e[0], ...(typeof e[1] === 'object' ? e[1] : {coat: e[1]})} : e)) : Object.entries(c).map(([id, v]) => ({id: +id, ...(typeof v === 'object' ? v : {coat: v})}));
    return list.map((e) => ({id: Number(e.id), coat: Number(e.coat), little: typeof e.little === 'boolean' ? e.little : TRY ? [2, 4, 6].includes(Number(e.coat)) : null}));
  };
  const idOf = (x) => Number(x !== null && typeof x === 'object' ? x.id : x);
  V.leaving = () => (window.__demo.drawn?.leaving ?? []).map(idOf);
  V.stages = () => {
    let s = window.__demo.drawn?.leaveStage; if (s === undefined || s === null) return null;
    if (s instanceof Map) s = Object.fromEntries(s);
    if (Array.isArray(s)) {
      if (s.every((x) => typeof x === 'string')) { const ids = V.leaving(); return ids.length === s.length ? Object.fromEntries(ids.map((id, i) => [id, s[i]])) : {bad: JSON.stringify(s)}; }
      if (s.every((x) => Array.isArray(x))) return Object.fromEntries(s);
      if (s.every((x) => x && typeof x === 'object' && 'id' in x)) return Object.fromEntries(s.map((x) => [x.id, x.stage ?? x.s]));
      return {bad: JSON.stringify(s).slice(0, 200)};
    }
    return typeof s === 'object' ? {...s} : {bad: JSON.stringify(s)};
  };
  V.row = () => { const r = window.__demo.drawn?.endRow; if (r === undefined || r === null) return null; return Array.isArray(r) ? r.map(idOf) : {bad: JSON.stringify(r).slice(0, 200)}; };
  // what each id has been listed as, over the whole page's life
  V.known = {};
  V.learn = () => { for (const e of V.coats() ?? []) V.known[e.id] = e; return V.known; };
  V.record = () => { if (V.recording) return; V.recording = true; const f = window.__qaStep; const g = (s) => { const r = f(s); V.learn(); return r; }; g.counted = f.counted; window.__qaStep = g; V.learn(); };
}

export function register(T) {
  const {scenario26, check, note, open, track, S, opt, env, sameList} = T;
  const r2 = (x) => (typeof x === 'number' ? +x.toFixed(2) : x);
  const J = (x) => JSON.stringify(x, (k, v) => r2(v));
  // one FAIL and stop, when what a scenario needs is not on the page
  const need = (rule, name, ok, saw) => { if (ok) return true; check(rule, name, false, saw); if (TRY) note('V26_TRY: going on past a missing: ' + name); return TRY; };

  // With V26_TRY the run goes past what is missing: it must never read as a judgement of a page. Made here, not as a
  // scenario, so that --only cannot leave it out. (Without --with26 nothing of this file runs, so nothing is said.)
  if (TRY && T.W26 !== false) check('ERR', 'V26_TRY is not set (with it this run goes past what is missing and judges nothing)', false, 'V26_TRY=1');

  async function hooked(level, o = {}, size = opt.size) {
    const p = track(await C.openPage(env, size, {level, dpr: 1, ...o, slow: true}));
    await p.evaluateOnNewDocument(HOOK, TRY);
    if (o.refuse) { await p.setRequestInterception(true); p.refused = []; p.on('request', (r) => { if (o.refuse.test(r.url())) { p.refused.push(r.url().split('/').pop()); r.abort('blockedbyclient'); } else r.continue(); }); }
    await C.load(p, p.url0);
    await p.waitForNetworkIdle({idleTime: 700, timeout: 30000}).catch(() => {});      // the coats and close-ups load behind the game
    await C.wait(150);
    if (o.play !== false) await C.startPlaying(p); else await C.step(p, 0);
    await p.evaluate(() => window.__v26.record());
    return p;
  }
  const known = (p) => p.evaluate(() => window.__v26.learn());
  // step until every lemming of the level has been listed in G.drawn.coats
  const everyone = (p) => p.evaluate(() => { const V = window.__v26, G = window.__demo; for (let t = 0; t < 70 && Object.keys(V.learn()).length < G.level.total && !G.over; t += 0.2) window.__qaStep(0.2); return V.learn(); });
  // is `little` there at all?
  async function needLittle(p) {
    await C.until(p, 'window.__v26.coats()?.length > 0', 15, 0.1);
    const c = await p.evaluate(() => window.__v26.coats());
    return need('C3', 'G.drawn.coats gives little (true or false) for each', !!c?.length && c.every((e) => typeof e.little === 'boolean'), 'G.drawn.coats ' + String(J(await p.evaluate(() => window.__demo.drawn?.coats))).slice(0, 200));
  }

  // ------------------------------------------------------------------ what is drawn for each lemming
  // Plays on, and adds up per pose and per little / full what was drawn. A draw is matched to a lemming by its coat and
  // nearness. Kept on the page in window.__poses.
  const watchPoses = (p) => p.evaluate((BEF) => {
    const before = new Function('return ' + BEF)(), V = window.__v26, G = window.__demo, f = window.__qaStep;
    const poses = window.__poses = {};
    // whether what is drawn can be matched to G.drawn.coats at all
    const match = window.__match = {draws: 0, near: 0, matched: 0, sheets: {}};
    const g = (dt) => {
      V.log = []; const r = f(dt); const log = V.log; V.log = null;
      const v = G.view, stages = V.stages() ?? {}, leaving = V.leaving();
      for (const {c, s} of log) {
        if (c.id !== 'view' || s.k !== 'coat') continue;
        const d = V.css(c, s), R = c.getBoundingClientRect(), k = v.z / v.dpr;
        const w = d.tw / k, h = d.th / k, fx = (d.fx - R.left) / k + v.x0, fy = (d.fy - R.top) / k + v.y0;
        const around = G.lems.filter((b) => (b.alive || leaving.includes(b.id)) && Math.abs(b.x - fx) < 14 && Math.abs(b.y - fy) < 30);
        const near = around.filter((b) => V.known[b.id]?.coat === s.n);
        if (s.sh >= 300) { match.draws++; match.sheets[s.n] = 1; if (around.length) match.near++; if (near.length) match.matched++; }
        if (near.length !== 1) continue;                                    // nobody, or two of one coat together
        const b = near[0], out = leaving.includes(b.id) || b.state === 'exit';
        if (s.sh < 300 || (!out && b.state === 'dead') || (G.drawn.rising ?? []).includes(b.id)) continue;    // climbing out of the burrow (B1), or a puff
        // without leaveStage (an older page) the wave at the door is known by today's cells 13 and 15
        const pose = out ? 'door:' + (stages[b.id] ?? (s.cell === 13 || s.cell === 15 ? 'wave' : 'other')) : b.state;
        const a = poses[pose + (V.known[b.id].little === true ? '|little' : '|full')] ??= {n: 0, rw: [9, 0], rh: [9, 0], dx: 0, dy: 0, sum: 0, up: 0};
        const rw = w / (55 * before(b.id, b.lane)), rh = h / (68.75 * before(b.id, b.lane));
        a.n++; a.sum += rw; a.up += fy - b.y;
        a.rw = [Math.min(a.rw[0], rw), Math.max(a.rw[1], rw)]; a.rh = [Math.min(a.rh[0], rh), Math.max(a.rh[1], rh)];
        a.dx = Math.max(a.dx, Math.abs(fx - b.x)); a.dy = Math.max(a.dy, Math.abs(fy - b.y));
      }
      return r;
    };
    g.counted = f.counted; window.__qaStep = g;
  }, before.toString());

  // ------------------------------------------------------------------ C2: the bigger sheets, a walker as before
  scenario26('C2', 'dig-down', async () => {
    const p = await hooked('dig-down');
    const got = await p.evaluate(() => {
      const V = window.__v26, G = window.__demo, sheets = {}, sizes = {}, walk = [];
      for (let t = 0; t < 40 && !G.over; t += 0.1) {
        V.log = []; window.__qaStep(0.1); const log = V.log; V.log = null;
        const v = G.view, co = V.learn();
        for (const {c, s} of log) {
          if (s.k !== 'coat') continue;
          sheets[s.n] = s.W + 'x' + s.H;
          const size = Math.round(s.sw) + 'x' + Math.round(s.sh); sizes[size] = (sizes[size] ?? 0) + 1;
          if (c.id !== 'view') continue;
          const d = V.css(c, s), R = c.getBoundingClientRect(), k = v.z / v.dpr;
          const fx = (d.fx - R.left) / k + v.x0, fy = (d.fy - R.top) / k + v.y0;
          const near = G.lems.filter((b) => b.alive && co[b.id]?.coat === s.n && Math.abs(b.x - fx) < 8 && Math.abs(b.y - fy) < 8);
          if (near.length === 1 && near[0].state === 'walk' && s.sh >= 300 && !(G.drawn.rising ?? []).includes(near[0].id)) walk.push({id: near[0].id, lane: near[0].lane, little: co[near[0].id].little === true, cell: s.cell, w: d.tw / k, h: d.th / k, dx: fx - near[0].x, dy: fy - near[0].y});
        }
        if (Object.keys(sheets).length >= 9 && t > 20) break;
      }
      return {sheets, sizes, walk};
    });
    const coats = Object.keys(got.sheets), name = 'all nine coat sheets are drawn from, each 2048 by 1600';
    const big = coats.length === 9 && !coats.includes('null') && coats.every((n) => got.sheets[n] === '2048x1600');
    if (!need('C2', name, big, 'sheets drawn from (coat: size) ' + J(got.sheets))) return;
    if (big) check('C2', name, true);
    const common = Object.entries(got.sizes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
    check('C2', 'the cells of before are in their places: a draw from a sheet takes one cell of 256 by 320 (assumed grid)', /^25[56]x(319|320)$/.test(common), 'shape not understood: commonest source rectangle ' + common);
    const full = got.walk.filter((w) => !w.little);
    check('C2', 'a walker is still drawn from the cells 0 to 30 (cells counted row by row: an assumption)', got.walk.length > 100 && got.walk.every((w) => w.cell >= 0 && w.cell <= 30), got.walk.length + ' walking draws, cells ' + [...new Set(got.walk.map((w) => w.cell))].join(' '));
    const badSize = full.filter((w) => Math.abs(w.w / (CELL_W * before(w.id, w.lane)) - 1) > 0.01 || Math.abs(w.h / (CELL_H * before(w.id, w.lane)) - 1) > 0.01);
    check('C2', 'a full-size walker\'s cell is drawn at the size it was before (55 x 68.75 units times its own factor)', full.length > 100 && !badSize.length, badSize.length + ' of ' + full.length + ' differ: ' + J(badSize.slice(0, 3)));
    const badFeet = got.walk.filter((w) => Math.abs(w.dx) > 0.8 || Math.abs(w.dy) > 2.5);
    check('C2', 'and its feet point is where it was (half way across, 0.86 down, on the lemming\'s x, y)', got.walk.length > 100 && !badFeet.length, badFeet.length + ' of ' + got.walk.length + ' off: ' + J(badFeet.slice(0, 3)));
  });

  // ------------------------------------------------------------------ C3: little ones
  scenario26('C3', 'dig-down', async () => {
    const sets = [], shape = [], split = [], counts = [], short = [];
    for (const name of C.LEVELS) {
      const p = await hooked(name);
      if (!(await needLittle(p))) return;
      const all = Object.values(await everyone(p)), title = C.LEVEL[name].text.name;
      if (all.length < 10) short.push(title + ' ' + all.length);
      if (!all.every((e) => typeof e.little === 'boolean')) shape.push(title);
      const by = {};
      for (const e of all) (by[e.coat] ??= new Set()).add(e.little);
      if (Object.values(by).some((s) => s.size > 1)) split.push(title);
      sets.push({title, little: Object.keys(by).filter((c) => by[c].has(true)).join(',')});
      counts.push({title, n: all.filter((e) => e.little).length});
      await p.shut();
    }
    const said = sets.map((s) => s.title + ': ' + s.little).join('; ');
    check('C3', 'all ten levels: G.drawn.coats gives little (true or false) for each of the ten lemmings', !shape.length && !short.length, 'not given in: ' + shape.join(', ') + '; fewer than ten seen: ' + short.join(', '));
    check('C3', 'the little ones are exactly the lemmings of their coats: two of one coat are both little or both not', !split.length, split.join(', '));
    check('C3', 'in every level they are the lemmings in three of the nine coats', sets.every((s) => s.little.split(',').filter(Boolean).length === 3), said);
    check('C3', 'the same three coats in every level', new Set(sets.map((s) => s.little)).size === 1 && sets[0].little !== '', said);
    check('C3', 'so 3 or 4 of the ten are little in each level', counts.every((c) => c.n === 3 || c.n === 4), J(counts));
    note('C3: the little coats are ' + [...new Set(sets.map((s) => s.little))].join(' | '));
  });

  const WORK = ['dig', 'build', 'slant', 'tunnel', 'guard'];
  // the level's own solution, but every job that sets a lemming to work waits for a little one where its step is due
  async function littlePlay(p, name) {
    await C.loadSolution(p, name);
    await p.evaluate((WORK) => { for (const s of window.__sol) if (!s.release && WORK.includes(s.job)) { const w = s.when; s.when = (x, G) => window.__v26.known[x.id]?.little === true && w(x, G); } }, WORK);
    for (let fails = 0; fails <= 12;) {
      const due = await C.until(p, '(G.over || G.stuck) ? "stop" : ' + C.NEXT_DUE, 60, 0.1);
      if (due === 'stop' || due === null) break;
      const ok = due.release ? await P.releaseGuard(p, due.id) : await P.giveJob(p, due.job, due.id);
      if (ok) await p.evaluate((k) => { window.__done[k] = true; }, due.key); else { fails++; await C.step(p, 0.1); }
    }
    await C.until(p, 'G.over || G.stuck', 60, 0.1);
  }

  scenario26('C3b', 'dig-down', async () => {
    const all = {}, sheets = new Set(), coats = new Set();
    let draws = 0, near = 0, matched = 0;
    const gather = async (p) => {
      for (const [k, a] of Object.entries(await p.evaluate(() => window.__poses))) {
        const t = all[k] ??= {n: 0, rw: [9, 0], rh: [9, 0], dx: 0, dy: 0, sum: 0, up: 0};
        t.n += a.n; t.sum += a.sum; t.up += a.up; t.dx = Math.max(t.dx, a.dx); t.dy = Math.max(t.dy, a.dy);
        t.rw = [Math.min(t.rw[0], a.rw[0]), Math.max(t.rw[1], a.rw[1])]; t.rh = [Math.min(t.rh[0], a.rh[0]), Math.max(t.rh[1], a.rh[1])];
      }
      const m = await p.evaluate(() => window.__match);
      draws += m.draws; near += m.near; matched += m.matched; Object.keys(m.sheets).forEach((n) => sheets.add(n));
      for (const e of Object.values(await known(p))) coats.add(String(e.coat));
    };
    // can the sheets and the coat numbers be matched to what is drawn? If not, say so and judge no size
    const understood = async (p) => {
      const bad = [...coats].filter((n) => !Number.isFinite(+n)), missing = [...coats].filter((n) => !sheets.has(n));
      const what = !draws ? 'sheet not recognised' : bad.length || matched < 0.8 * near ? 'shape not understood' : missing.length ? 'sheet not recognised' : null;
      if (!what) return true;
      check('C3', 'set up: the sheets and coat numbers can be matched to the lemmings that are drawn', false, what + ': ' + draws + ' draws from coat sheets, ' + matched + ' of ' + near + ' beside a lemming match its coat; sheets taken for coats ' + J([...sheets]) + ', coats of the lemmings ' + J([...coats]) + ', never drawn from ' + J(missing) + '; other pictures drawn ' + J(await p.evaluate(() => [...window.__v26.other])) + '; G.drawn.coats ' + String(J(await p.evaluate(() => window.__demo.drawn?.coats))).slice(0, 200));
      return false;
    };
    // each level twice: its solution as it is (full-size ones at work), then with the working jobs given to little ones
    for (const little of [false, true]) {
      for (const name of ['dig-down', 'stand-guard', 'up-and-over', 'soft-landing', 'turn-back']) {
        const p = await hooked(name);
        if (!(await needLittle(p))) return;
        await watchPoses(p);
        try { if (little) await littlePlay(p, name); else { await P.solve(p, name, {inc: 0.1, limit: 120}); await C.until(p, 'G.over', 120, 0.1); } }
        catch (e) { note('C3b: ' + name + (little ? ' (jobs to little ones)' : '') + ' was not played to its end: ' + e.message.split('\n')[0].slice(0, 160)); }
        await gather(p);
        if (name === 'dig-down' && !little && !(await understood(p))) return;
        await p.shut();
      }
    }
    // no little one has worked anywhere: make one a guard, which can be done on any ground
    if (!WORK.some((s) => all[s + '|little'])) {
      const p = await hooked('stand-guard');
      await watchPoses(p);
      const id = await loneWalker(p, true) ?? await C.until(p, 'L.find((b) => b.state === "walk" && window.__v26.known[b.id]?.little === true)?.id', 60, 0.05);
      if (id !== null && await P.giveJob(p, 'guard', id)) await C.step(p, 4);
      else note('C3b: no little one could be made a guard');
      await gather(p);
      await p.shut();
    }
    const unseen = ['walk', 'fall', ...WORK, 'door:wave'].filter((s) => !all[s + '|little']), unfull = ['walk', 'fall', ...WORK, 'door:wave'].filter((s) => !all[s + '|full']);
    if (unseen.length) note('C3b: no little one was seen in these poses, so they are not judged: ' + unseen.join(', '));
    if (unfull.length) note('C3b: no full-size one was seen in these poses: ' + unfull.join(', '));
    if (!all['walk|little'] || !all['walk|full']) check('C3', 'set up: a little one walking beside a full-size one is seen', false, 'set up: poses seen ' + (Object.keys(all).join(' ') || 'none') + '; ' + draws + ' draws from coat sheets');
    for (const [what, poses] of [['walking', ['walk']], ['falling', ['fall']], ['at work', WORK]]) {
      const get = (kind) => poses.map((s) => [s, all[s + '|' + kind]]).filter(([, a]) => a);
      const little = get('little'), full = get('full');
      const sized = (list, k) => list.every(([, a]) => [a.rw, a.rh].every(([lo, hi]) => Math.abs(lo - k) <= 0.025 && Math.abs(hi - k) <= 0.025));
      const saw = (list) => J(Object.fromEntries(list.map(([s, a]) => [s, {n: a.n, w: a.rw, h: a.rh, feetOff: [a.dx, a.dy]}])));
      if (!little.length) { note('C3b: ' + what + ': no little one seen, not judged'); continue; }
      const jobs = what === 'at work' ? ' (seen: ' + little.map(([s]) => s).join(', ') + ')' : '';
      check('C3', what + jobs + ': a little one\'s cell is 0.8 as wide and as high as a full-size one\'s', sized(little, 0.8) && sized(full, 1), 'as shares of the size before: little ' + saw(little) + ', full ' + saw(full));
      check('C3', what + jobs + ': and its feet point is at the same share of the cell, on its x, y (drawn small about its feet)', little.every(([, a]) => a.dx <= 0.9 && a.dy <= 2.5), 'little ' + saw(little));
    }
    // at the door the picture also shrinks as it goes in (E1), so little is compared with full in the same stage
    const l = all['door:wave|little'], f = all['door:wave|full'];
    const mean = (a) => a.sum / a.n;
    if (!l || !f) { note('C3b: a little and a full-size one were not both seen waving at the door: the door is not judged'); return; }
    check('C3', 'going in at the door (the wave): a little one is 0.8 as wide as a full-size one', Math.abs(mean(l) / mean(f) - 0.8) <= 0.03, 'mean share of the size before: little ' + r2(mean(l)) + ', full ' + r2(mean(f)));
    check('C3', 'going in at the door (the wave): its feet are at the height a full-size one\'s are', Math.abs(l.up / l.n - f.up / f.n) <= 2.5, 'feet below the lemming\'s y, units: little ' + r2(l.up / l.n) + ', full ' + r2(f.up / f.n));
  });

  // a walking lemming of the kind asked for, with no other nearer than 24 px across: its id, or null
  const loneWalker = async (p, little) => {
    const s = await S(p), k = C.scale(s);
    return C.until(p, 'L.find((b) => b.state === "walk" && b.x > 100 && b.x < 380 && window.__v26.learn()[b.id] && window.__v26.known[b.id].little === ' + little + ' && L.every((o) => o === b || Math.abs(o.x - b.x) > ' + (24 / k).toFixed(1) + ' || Math.abs(o.y - b.y) > 60))?.id', 60, 0.05);
  };
  async function unchoose(p) { if (!(await S(p)).chosen) return; const at = await C.emptyPoint(p); if (at) { await C.tapAt(p, ...at); await C.step(p, 0); } }

  scenario26('C3c', 'dig-down', async () => {
    const p = await hooked('dig-down');
    if (!(await needLittle(p))) return;
    // the tap goes straight above the body middle, where a smaller reach or a middle moved down would show
    const choosesAt = async (id, d) => {
      const s = await S(p), b = s.lems.find((x) => x.id === id), [x, y] = C.bodyXY(s, b);
      if ((await C.hit(p, x, y - d)).what !== 'level') return false;
      await C.tapAt(p, x, y - d); await C.step(p, 0);
      const got = (await S(p)).chosen?.id === id;
      await unchoose(p);
      return got;
    };
    const full = await loneWalker(p, false);
    if (full === null) return check('C3', 'set up: a full-size walker on its own', false, 'none found');
    let far = null;
    for (let d = 46; d >= 10 && far === null; d--) if (await choosesAt(full, d)) far = d;
    if (far !== null) far -= 1;                                  // a pixel inside: the furthest itself is on the edge
    const little = await loneWalker(p, true);
    if (far === null || little === null) return check('C3', 'set up: how far a tap still chooses a full-size one, and a little walker on its own', false, 'full ' + far + ' px, little ' + little);
    check('C3', 'a tap as far from a little one\'s body middle as still chooses a full-size one chooses it too', await choosesAt(little, far), 'not chosen at ' + far + ' px above (the full-size one is chosen from ' + (far + 1) + ')');
  });

  scenario26('C3d', 'stand-guard', async () => {
    const ring = {}, mark = {};
    for (const little of [false, true]) {
      const who = little ? 'little' : 'full';
      let p = await hooked('stand-guard');
      if (!(await needLittle(p))) return;
      let id = await loneWalker(p, little);
      if (id === null) return check('C3', 'set up: a ' + who + ' walker on its own (ring)', false, 'none found');
      await C.tapLem(p, id);
      if ((await S(p)).chosen?.id !== id) return check('C3', 'set up: the ' + who + ' walker is chosen', false, J((await S(p)).chosen));
      const seen = [];
      for (let i = 0; i < 24; i++) { const list = await C.rings(p, 0.05), b = (await S(p)).lems.find((x) => x.id === id); if (b) for (const x of C.ringsNear(list, b)) seen.push({r: x.r, dx: x.x - b.x, dy: x.y - b.y}); }
      const span = (k) => [Math.min(...seen.map((x) => x[k])), Math.max(...seen.map((x) => x[k]))];
      ring[who] = seen.length ? {r: span('r'), dx: span('dx'), dy: span('dy')} : null;
      await p.shut();
      p = await hooked('stand-guard');
      id = await loneWalker(p, little);
      if (id === null || !(await P.giveJob(p, 'guard', id))) return check('C3', 'set up: a ' + who + ' lemming made a guard', false, 'id ' + id + ', ' + P.describe(await S(p)));
      await C.step(p, 4);
      const s = await S(p), m = s.drawn?.guardMarks?.find((x) => x.id === id), b = s.lems.find((x) => x.id === id);
      if (m && b) { const [sx, sy] = T.screenXY(s, b.x, b.y); mark[who] = {w: m.w, h: m.h, dx: m.x + m.w / 2 - sx, dy: m.y + m.h - sy, bright: m.bright}; }
      await p.shut();
    }
    const close = (a, b, tol) => !!a && !!b && Object.entries(tol).every(([k, t]) => [].concat(a[k]).every((v, i) => Math.abs(v - [].concat(b[k])[i]) <= t));
    check('C3', 'a little one\'s chosen ring has the size and place, from its feet, that a full-size one\'s has', close(ring.little, ring.full, {r: 0.8, dx: 0.8, dy: 2}), 'level units: little ' + J(ring.little) + ', full ' + J(ring.full));
    check('C3', 'a little guard\'s mark has the size and place, from its feet, that a full-size guard\'s has', close(mark.little, mark.full, {w: 1, h: 1, dx: 1.5, dy: 1.5}), 'screen px: little ' + J(mark.little) + ', full ' + J(mark.full));
  });

  // ------------------------------------------------------------------ Z2: the close-up
  // Step through the look: G.intro, the clock, and the critter's pictures (close-up sheet or coat sheet; canvas or element)
  const look = (p, inc = 0.05, max = 6) => p.evaluate((inc, max) => {
    const V = window.__v26, G = window.__demo, seen = [];
    const one = (dt) => {
      const drawn = V.frame(dt), els = V.dom().filter((d) => !d.inEnd);
      // the job buttons are not the critter: leave out anything on the job bar
      const tray = document.getElementById('tray')?.getBoundingClientRect();
      // drawings at one place in one frame (a shadow, a cross-fade) are one critter: the newest is kept
      let who = [];
      for (const d of [...drawn, ...els]) {
        if (tray && tray.height && d.y + d.h / 2 > tray.top) continue;
        who = who.filter((o) => Math.hypot(o.x + o.w / 2 - d.x - d.w / 2, o.y + o.h / 2 - d.y - d.h / 2) > 0.3 * Math.max(o.w, d.w));
        who.push(d);
      }
      const b = G.drawn?.burrow;
      seen.push({burrow: b ? {x: b.x, y: b.y, w: b.w, h: b.h} : null, intro: G.intro ?? null, t: dt, time: G.time, spawned: G.spawned, lost: G.lost, out: G.lems.filter((b) => b.alive).length, counts: Object.values(G.counts).join(), z: G.view.z, who, W: innerWidth});
    };
    one(0);
    for (let t = 0; t < max && G.intro != null; t += inc) one(inc);
    return seen;
  }, inc, max);
  const seq = (seen) => seen.map((e) => e.intro).filter((v, i, a) => i === 0 || v !== a[i - 1]);
  const secs = (seen, stage) => seen.slice(1).reduce((n, e, i) => n + (seen[i].intro === stage ? e.t : 0), 0);
  const still = (seen) => seen.filter((e) => e.intro !== null).every((e) => e.time === 0 && e.spawned === 0 && e.lost === 0 && e.out === 0 && e.counts === seen[0].counts);
  const tapPlay = async (p) => { await C.ready(p); await C.step(p, 0); await C.tapSel(p, '#cardA'); };
  const firstCoat = async (p) => { await C.until(p, 'window.__v26.learn()[0]', 20, 0.1); return (await known(p))[0]?.coat; };
  const introNow = (p) => p.evaluate(() => window.__demo.intro ?? null);
  async function needClose(p) {
    const i = await introNow(p);
    return need('Z2', "after Play the first thing is the close-up: G.intro is 'close'", i === 'close', 'G.intro ' + J(i) + ' straight after Play');
  }
  // the critter's picture at each step of the close-up
  async function critter(p, where, seen, sheet, coat) {
    const close = seen.filter((e) => e.intro === 'close');
    // no close-up sheet seen at all: say that, and what was seen, in place of words that would blame the critter
    const lost = sheet === 'hero' && close.length && !close.some((e) => e.who.some((d) => d.k === 'hero'))
      ? 'close-up sheet not recognised; pictures seen: ' + J([...new Set(close.flatMap((e) => e.who.map((d) => d.k + ' ' + d.n + ' on ' + d.on)))]) + ', others drawn ' + J(await p.evaluate(() => [...window.__v26.other])) + ', shown as elements ' + J(await p.evaluate(() => window.__v26.domNames())) + '. ' : '';
    const none = close.filter((e) => !e.who.length).length, many = close.filter((e) => e.who.length > 1).length;
    check('Z2', where + ': one critter is drawn all through the close-up', close.length > 0 && !none && !many, (close.some((e) => e.who.length) ? '' : lost) + close.length + ' looks, ' + none + ' with none, ' + many + ' with more than one: ' + J(close.find((e) => e.who.length !== 1)?.who.slice(0, 3)));
    const who = close.flatMap((e) => e.who);
    check('Z2', where + ': it is drawn from ' + (sheet === 'hero' ? 'the close-up sheet hero_N.webp' : 'the ordinary sheet') + ' of the first lemming\'s coat', who.length > 0 && who.every((d) => d.k === sheet && d.n === coat), lost + 'first lemming\'s coat ' + coat + '; drawn from ' + [...new Set(who.map((d) => d.k + ' ' + d.n + ' on ' + d.on))].join(', '));
    // Z2: "the cell is drawn about 360 wide" (CSS pixels, on a phone); 2.7: the same for every critter, little ones too.
    // The looks of the pop into view are allowed their swing; the middle look is held closer.
    const widths = who.map((d) => d.w).sort((a, b) => a - b), mid = widths[widths.length >> 1];
    check('Z2', where + ': the cell is drawn about 360 CSS px wide, for every critter (middle look 320 to 389, every look 288 to 414)', widths.length > 0 && mid >= 360 * 0.89 && mid <= 360 * 1.08 && widths[0] >= 360 * 0.8 && widths.at(-1) <= 360 * 1.15,
      widths.length ? 'cell ' + r2(widths[0]) + ' to ' + r2(widths.at(-1)) + ' px, middle look ' + r2(mid) + ', screen ' + close[0].W : lost + 'no critter drawn');
    standing(where, close);
    return who;
  }
  // "standing by the burrow (on First Snow at the left side)": read leniently, at the first look that shows it
  function standing(where, close) {
    if (!close.length) return;                                  // no 'close' at all: that has failed already
    const at = close.find((e) => e.who.length), d = at?.who.at(-1);
    if (where !== 'First Snow') {
      const b = at?.burrow ?? close.find((e) => e.burrow)?.burrow;
      if (!b) { note('Z2: ' + where + ': G.drawn.burrow was not given during the close-up: where the critter stands is not judged'); return; }
      const far = d ? Math.hypot(Math.max(0, b.x - d.x - d.w, d.x - b.x - b.w), Math.max(0, b.y - d.y - d.h, d.y - b.y - b.h)) : null;
      check('Z2', where + ': at the start of the close-up it stands by the burrow (its drawn rectangle no further than its own width from G.drawn.burrow)', !!d && far <= d.w, d ? r2(far) + ' px apart: critter ' + J({x: d.x, y: d.y, w: d.w, h: d.h}) + ', burrow ' + J(b) : 'no critter drawn');
    } else check('Z2', where + ': at the start of the close-up it stands at the left side (its middle in the left half of the screen)', !!d && d.x + d.w / 2 <= at.W / 2 + 1, d ? 'its middle at x ' + r2(d.x + d.w / 2) + ' of ' + at.W : 'no critter drawn');
  }
  const runs = (list) => list.filter((v, i) => i === 0 || v !== list[i - 1]);

  scenario26('Z2', 'dig-down', async () => {
    const p = await hooked('dig-down', {intro: true, play: false});
    await tapPlay(p);
    if (!(await needClose(p))) return;
    const seen = await look(p);
    check('Z2', "G.intro is 'close', then 'out', then null", sameList(seq(seen), ['close', 'out', null]), 'G.intro ' + J(seq(seen)));
    check('Z2', "'close' lasts about 1.4 s (1.0 to 1.9)", secs(seen, 'close') >= 0.99 && secs(seen, 'close') <= 1.91, r2(secs(seen, 'close')) + ' s');
    check('Z2', "'out' lasts about 1.2 s (0.9 to 1.6)", secs(seen, 'out') >= 0.89 && secs(seen, 'out') <= 1.61, r2(secs(seen, 'out')) + ' s');
    check('Z2', 'the clock waits: time 0, nobody out, nothing lost, no job count changed until it is over', seen[0].intro !== null && still(seen), J(seen.find((e) => e.intro !== null && (e.time || e.out))));
    const coat = await firstCoat(p);
    const who = await critter(p, 'Dig Down', seen, 'hero', coat);
    const cells = runs(who.map((d) => d.cell));
    const iBlink = cells.indexOf(HERO.front_blink), iWave = cells.findIndex((c) => c === HERO.wave || c === HERO.wave_1);
    check('Z2', 'it blinks once, and after that waves (cells of the close-up sheet assumed in TAPS\' order)', cells.filter((c) => c === HERO.front_blink).length === 1 && iBlink >= 0 && iWave > iBlink, 'cells in turn: ' + cells.join(' '));
    check('Z2', 'the two wave pictures in turn', cells.includes(HERO.wave) && cells.includes(HERO.wave_1), 'cells in turn: ' + cells.join(' '));
    // during 'out' the same critter shrinks to about its real size
    const out = seen.filter((e) => e.intro === 'out').map((e) => e.who.find((d) => d.n === coat)?.w).filter(Boolean);
    const after = await S(p), lane0 = await p.evaluate(() => window.__demo.lems.find((b) => b.id === 0)?.lane), real = CELL_W * before(0, lane0) * ((await known(p))[0]?.little ? 0.8 : 1) * C.scale(after);
    check('Z2', "while the picture pulls back ('out') the critter shrinks to about its real size", out.length > 3 && out.every((w, i) => i === 0 || w <= out[i - 1] * 1.06) && out.at(-1) <= real * 1.5 && out.at(-1) >= real * 0.6, 'cell widths px ' + J(out.filter((_, i) => i % 4 === 0)) + ' ... last ' + r2(out.at(-1)) + ', a lemming\'s here ' + r2(real));
    // the pinch's greatest zoom, found by pinching in an ordinary game
    const q = await hooked('dig-down');
    let z = 0;
    for (let i = 0; i < 8; i++) { const [W, H] = (await S(q)).inner; await C.pinch(q, W / 2, H / 2, 25, W * 0.45); await C.step(q, 0.5); const now = (await S(q)).view.z; if (now <= z * 1.005) break; z = now; }
    const zc = seen.filter((e) => e.intro === 'close').map((e) => e.z);
    check('Z2', 'during the close-up the level behind is at the pinch\'s greatest zoom (G.view.z against a pinch as far as it goes)', zc.length > 0 && zc.every((v) => Math.abs(v / z - 1) <= 0.03), 'G.view.z in the close-up ' + r2(Math.min(...zc)) + ' to ' + r2(Math.max(...zc)) + ', pinched ' + r2(z));
  });

  scenario26('Z2b', 'level1', async () => {
    const p = await hooked('level1', {intro: true, play: false});
    await tapPlay(p);
    if (!(await needClose(p))) return;
    const seen = await look(p);
    check('Z2', "First Snow: 'close', then 'out', then null, the clock waiting", sameList(seq(seen), ['close', 'out', null]) && still(seen), 'G.intro ' + J(seq(seen)));
    await critter(p, 'First Snow', seen, 'hero', await firstCoat(p));
  });

  scenario26('Z2c', 'dig-down', async () => {
    const p = await hooked('dig-down', {intro: true, play: false, refuse: /\/hero_\d+\.webp(\?|$)/});
    await tapPlay(p);
    if (!(await needClose(p))) return;
    check('Z2', 'set up: the close-up sheets were asked for and refused', p.refused.length > 0, 'no request for hero_*.webp was made');
    const seen = await look(p);
    check('Z2', "with every hero_*.webp refused it does not wait: 'close' straight after Play, then 'out', then null", sameList(seq(seen), ['close', 'out', null]), 'G.intro ' + J(seq(seen)));
    check('Z2', 'and lasts as long (close 1.0 to 1.9, out 0.9 to 1.6)', secs(seen, 'close') >= 0.99 && secs(seen, 'close') <= 1.91 && secs(seen, 'out') >= 0.89 && secs(seen, 'out') <= 1.61, 'close ' + r2(secs(seen, 'close')) + ', out ' + r2(secs(seen, 'out')));
    const who = await critter(p, 'sheets refused', seen, 'coat', await firstCoat(p));
    const cells = runs(who.map((d) => d.cell));
    check('C2', 'there its blink is cell 33, front_blink (cells counted row by row: an assumption)', cells.includes(BLINK), 'cells in turn: ' + cells.join(' '));
    check('C2', 'and its wave is the old wave cell (15) and cell 32, wave_1, in turn', cells.includes(WAVE) && cells.includes(WAVE1), 'cells in turn: ' + cells.join(' '));
  });

  scenario26('Z2d', 'dig-down', async () => {
    let p = await hooked('dig-down', {intro: true, play: false});
    await tapPlay(p);
    if (!(await needClose(p))) return;
    await look(p); await C.step(p, 1);
    await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
    await C.ready(p); await C.step(p, 0);
    if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
    const seen = await look(p);
    const heroes = seen.flatMap((e) => e.who).filter((d) => d.k === 'hero').length;
    check('Z2', "a second play of the level: 'out' only, about 0.4 s (0.25 to 0.65), and no close-up", sameList(seq(seen), ['out', null]) && secs(seen, 'out') >= 0.24 && secs(seen, 'out') <= 0.66 && !heroes, 'G.intro ' + J(seq(seen)) + ', out ' + r2(secs(seen, 'out')) + ' s, close-up pictures drawn ' + heroes);
    await p.shut();
    for (const [what, stage, act] of [
      ["a tap on the level during 'close'", 'close', async (q) => { const [W, H] = (await S(q)).inner; await C.tapAt(q, W / 2, H * 0.55); }],
      ["a tap on a job button during 'close'", 'close', async (q) => { await C.tapAt(q, ...(await C.centre(q, C.jobSel('dig')))); }],
      ["a tap on the level during 'out'", 'out', async (q) => { const [W, H] = (await S(q)).inner; await C.tapAt(q, W / 2, H * 0.55); }]]) {
      p = await hooked('dig-down', {intro: true, play: false});
      await tapPlay(p);
      if (stage === 'out') await C.until(p, 'G.intro === "out"', 4, 0.05); else await C.step(p, 0.4);
      const was = await introNow(p);
      await act(p); await C.step(p, 0);
      const now = await introNow(p), t0 = (await S(p)).time; await C.step(p, 1);
      const t1 = (await S(p)).time;
      check('Z2', what + ' skips it at once, and the clock runs', was === stage && now === null && Math.abs(t1 - t0 - 1) < 0.1, 'G.intro ' + J(was) + ' -> ' + J(now) + ', 1 s moved ' + r2(t1 - t0));
      await p.shut();
    }
    for (const intro of [false, true]) {
      const f = await open('dig-down', {film: true, intro});
      const got = await f.evaluate(() => { const G = window.__demo, v = []; let hero = 0; for (let i = 0; i < 90; i++) { v.push(G.intro ?? null); window.__film(1 / 30); hero += [...document.querySelectorAll('img')].filter((e) => /hero_/.test(e.src) && e.getBoundingClientRect().width > 1).length; } return {v: [...new Set(v)], time: G.time, hero}; });
      check('Z2', 'never in film mode (?film=1' + (intro ? '&intro=1' : '') + ')', sameList(got.v, [null]) && got.time > 1.5 && !got.hero, J(got));
      await f.shut();
    }
    p = await hooked('dig-down', {play: false});
    await C.tapSel(p, '#cardA');
    const a = await introNow(p), t0 = (await S(p)).time; await C.step(p, 1);
    check('Z2', 'skipped with ?qa=1 alone: G.intro null and the clock runs at once', a === null && Math.abs((await S(p)).time - t0 - 1) < 0.1, 'G.intro ' + J(a));
  });

  // ------------------------------------------------------------------ E2: a jump for joy
  scenario26('E2', 'dig-down', async () => {
    const p = await hooked('dig-down');
    await p.evaluate(() => {
      const V = window.__v26, G = window.__demo, f = window.__qaStep, rec = window.__door = []; let watch = 0;
      const g = (dt) => {
        V.log = []; const r = f(dt); const log = V.log; V.log = null; V.learn(); if (!G.paused) watch += dt;
        const ids = V.leaving(), stages = V.stages(), draws = {};
        const v = G.view;
        for (const id of ids) {
          const b = G.lems.find((x) => x.id === id), coat = V.known[id]?.coat;
          if (!b || ids.filter((o) => V.known[o]?.coat === coat).length > 1) continue;     // two of one coat: not told apart
          let best = null;
          for (const {c, s} of log) {
            if (c.id !== 'view' || s.k !== 'coat' || s.n !== coat) continue;
            const d = V.css(c, s), R = c.getBoundingClientRect(), k = v.z / v.dpr;
            const fx = (d.fx - R.left) / k + v.x0, fy = (d.fy - R.top) / k + v.y0, off = Math.abs(fx - b.x);
            if (off < 16 && Math.abs(fy - b.y) < 45 && (!best || off < best.off)) best = {cell: s.cell, rise: b.y - fy, off};
          }
          if (best) draws[id] = best;
        }
        rec.push({watch, ids, stages, draws, need: G.level.need});
        return r;
      };
      g.counted = f.counted; window.__qaStep = g;
    });
    await P.solve(p, 'dig-down', {inc: 0.05, stop: 'G.drawn.leaving.length > 0'});
    await C.until(p, 'G.drawn.leaving.length > 0', 200, 0.05);
    const st = await p.evaluate(() => window.__v26.stages());
    if (!need('E2', 'G.drawn.leaveStage gives a stage for each lemming in G.drawn.leaving', !!st && !st.bad && Object.keys(st).length > 0, st === null ? 'G.drawn.leaveStage is missing' : 'shape not understood: ' + J(st))) return;
    await P.solve(p, 'dig-down', {inc: 0.05});
    await C.until(p, 'G.over', 400, 0.05);
    await P.endUp(p);
    const rec = await p.evaluate(() => window.__door), ids = [...new Set(rec.flatMap((e) => e.ids))];
    const bad = rec.flatMap((e) => e.ids.filter((id) => !STAGES.includes(e.stages?.[id])).map((id) => ({id, stage: e.stages?.[id] ?? null, has: e.stages})));
    check('E2', "every id listed has a stage, and only 'jump', 'wave' or 'in'", ids.length === 10 && !bad.length, ids.length + ' seen leaving; ' + bad.length + ' bad, first ' + J(bad[0]));
    const per = ids.map((id) => { const mine = rec.filter((e) => e.ids.includes(id)), next = rec[rec.lastIndexOf(mine.at(-1)) + 1]; return {id, stages: runs(mine.map((e) => e.stages?.[id])), time: next ? next.watch - mine[0].watch : null, draws: mine.filter((e) => e.draws[id]).map((e) => ({stage: e.stages?.[id], ...e.draws[id]}))}; });
    const order = per.filter((x) => !sameList(x.stages, STAGES));
    check('E2', "each goes 'jump', then 'wave', then 'in', and never back", per.length === 10 && !order.length, J(order.slice(0, 3).map((x) => ({id: x.id, stages: x.stages}))));
    const own = (t, lo, hi) => t !== null && t >= lo - 0.01 && t <= hi + 0.01, long = per.filter((x) => !own(x.time, 1.1, 1.9));
    // only the one that makes the pass mark, the need-th to be listed, may wave longer; of two first listed at one step, either
    const pass = rec[0]?.need, listed = (id) => rec.findIndex((e) => e.ids.includes(id)), wavers = ids.length >= pass ? ids.filter((id) => listed(id) === listed(ids[pass - 1])) : [];
    check('E2', 'about 1.4 s a lemming (1.1 to 1.9; only the one that makes the pass mark, number ' + pass + ' to be listed, may wave longer, up to 2.8)', per.length === 10 && long.length <= 1 && long.every((x) => wavers.includes(x.id) && own(x.time, 1.9, 2.8)), 'may wave: ' + wavers.join(' or ') + '; ' + per.map((x) => x.id + ':' + r2(x.time)).join(' '));
    const of = (x, s) => x.draws.filter((d) => d.stage === s), told = per.filter((x) => of(x, 'jump').length >= 3);
    const joyless = told.filter((x) => of(x, 'jump').filter((d) => d.cell === JOY).length < 0.7 * of(x, 'jump').length);
    check('C2', "in 'jump' it is drawn from the joy cell, 31 (cells counted row by row: an assumption)", told.length >= 7 && !joyless.length, told.length + ' told apart in a jump; ' + J(joyless.slice(0, 3).map((x) => ({id: x.id, cells: runs(of(x, 'jump').map((d) => d.cell))}))));
    const tops = told.map((x) => ({id: x.id, top: Math.max(...of(x, 'jump').map((d) => d.rise))}));
    check('E2', 'the jump is a real one: about 14 units off the ground (highest point 8 to 20 above where it stood)', tops.length >= 7 && tops.every((x) => x.top >= 8 && x.top <= 20), tops.length + ' told apart in a jump: ' + tops.map((x) => x.id + ':' + r2(x.top)).join(' '));
    const waves = per.map((x) => ({id: x.id, cells: runs(of(x, 'wave').map((d) => d.cell)), most: of(x, 'wave').filter((d) => d.cell === WAVE || d.cell === WAVE1).length / of(x, 'wave').length})).filter((x) => x.cells.length);
    check('C2', "in 'wave' it is drawn from the wave cell (15) and wave_1 (32) in turn (at least 7 in 10 of the looks)", waves.length >= 7 && waves.every((x) => x.cells.includes(WAVE) && x.cells.includes(WAVE1) && x.most >= 0.7), waves.length + ' seen waving: ' + J(waves.slice(0, 3)));
  });

  // the home counter's size, watched with the page's clock stepped in small steps AND real frames going by (TAPS does not say
  // which of the two the bump runs on): a step of 0.02 s, then a frame, so either kind moves
  scenario26('E2r', 'dig-down', async () => {
    const p = await hooked('dig-down');
    await P.solve(p, 'dig-down', {inc: 0.05, stop: 'G.drawn.leaving.length > 0'});
    await C.until(p, 'G.drawn.leaving.length > 0', 200, 0.05);
    const got = await p.evaluate(async () => {
      const G = window.__demo, c = document.getElementById('cHome');
      const els = [c, ...c.querySelectorAll('*')]; if (c.parentElement && c.parentElement.getBoundingClientRect().width < innerWidth / 2) els.push(c.parentElement);
      const size = () => els.map((e) => e.getBoundingClientRect().height);
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      const out = [];
      for (let tick = 0; tick < 2 && !G.over; tick++) {
        for (let i = 0; i < 20; i++) await frame();
        const base = size(), home = G.home; let peak = 1;
        const see = () => { size().forEach((h, i) => { if (base[i] > 1) peak = Math.max(peak, h / base[i]); }); };
        for (let t = 0; t < 30 && G.home === home && !G.over; t += 0.02) { window.__qaStep(0.02); see(); await frame(); see(); }
        // half a second more, on both clocks
        const t0 = performance.now(); for (let i = 0; i < 25 || performance.now() - t0 < 500; i++) { window.__qaStep(0.02); see(); await frame(); see(); }
        // another may have been counted home in that half second: judge the old size only when none was
        const again = G.home;
        for (let i = 0; i < 3; i++) await frame();
        const off = Math.max(...size().map((h, i) => (base[i] > 1 ? Math.abs(h / base[i] - 1) : 0)));
        out.push({ticked: G.home > home, more: again - home - 1, peak, off});
      }
      return out;
    });
    const ticked = got.filter((x) => x.ticked);
    const bumped = ticked.length > 0 && ticked.every((x) => x.peak >= 1.08 && x.peak <= 1.22);
    check('E2', 'as the home count ticks its counter bumps to about 1.15 of its size (greatest 1.08 to 1.22)', bumped, 'greatest size at each tick ' + J(got));
    const judged = ticked.filter((x) => x.more <= 0);
    if (judged.length && ticked.some((x) => x.peak > 1.03)) check('E2', 'and it has its old size again half a second later', judged.every((x) => x.off < 0.02), J(got));
  });

  // ------------------------------------------------------------------ H1: the ones who got home
  const homeIds = (p) => p.evaluate(() => window.__demo.lems.filter((b) => !b.alive && b.state !== 'dead').map((b) => b.id).sort((a, b) => a - b));
  // Wait until the end card has come to rest (opacity 1, no animation on it still running; one that never ends, such as
  // an endless wave, is not waited for), then watch it for some seconds: every lemming picture on it, look by look; and
  // where its title, text and buttons are.
  const cardRow = async (p) => {
    const got = await p.evaluate(async () => {
      const V = window.__v26, looks = [], end = document.getElementById('end');
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      let rest = null;
      for (let t0 = performance.now(), quiet = 0; quiet < 3;) {
        window.__qaStep(0.05); await sleep(50);
        let opacity = 1; for (let n = end; n && n.nodeType === 1; n = n.parentElement) opacity *= +getComputedStyle(n).opacity;
        const running = end.getAnimations({subtree: true}).filter((a) => (a.playState === 'running' || a.pending) && a.effect?.getComputedTiming().iterations !== Infinity);
        quiet = opacity > 0.99 && !running.length ? quiet + 1 : 0;
        if (quiet < 3 && performance.now() - t0 > 3000) { rest = 'after 3 s: opacity ' + opacity.toFixed(2) + ', ' + running.length + ' animations still running on it'; break; }
      }
      const rect = (id) => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom}; };
      for (let i = 0; i < 32; i++) {
        window.__qaStep(0.1); await sleep(60);
        const card = rect('end'), inCard = (d) => d.x + d.w / 2 >= card.x && d.x + d.w / 2 <= card.r && d.y + d.h / 2 >= card.y && d.y + d.h / 2 <= card.b;
        const list = [];
        for (const c of document.querySelectorAll('canvas')) { if (!c.__spr?.length || !c.getBoundingClientRect().width) continue; for (const s of c.__spr) { const d = V.css(c, s); if (d.k === 'coat' && (d.inEnd || inCard(d))) list.push({...d, clip: V.clip(c)}); } }
        list.push(...V.dom().filter((d) => d.k === 'coat' && d.inEnd));
        looks.push(list);
      }
      // scrolling is an element that scrolls with more inside than fits; one that only hides what sticks out does not
      const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].map((c) => '.' + c).join('');
      const scrolls = [...document.querySelectorAll('#end, #end *')].flatMap((e) => {
        const st = getComputedStyle(e), down = /auto|scroll/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 2, across = /auto|scroll/.test(st.overflowX) && e.scrollWidth > e.clientWidth + 2;
        return down || across ? [name(e) + (down ? ' (' + e.scrollHeight + ' high in ' + e.clientHeight + ')' : ' (' + e.scrollWidth + ' wide in ' + e.clientWidth + ')')] : [];
      });
      // the screen, less the top bar and the job bar
      const shown = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const st = getComputedStyle(n); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity < 0.05) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
      const bar = (id) => { const e = document.getElementById(id); return shown(e) ? e.getBoundingClientRect() : null; };
      const free = {l: 0, r: innerWidth, t: Math.max(0, ...['top', 'chips'].map((i) => bar(i)?.bottom ?? 0)), b: Math.min(innerHeight, bar('tray')?.top ?? innerHeight)};
      // the title, the text and every button
      const title = document.getElementById('endTitle'), text = document.getElementById('endText');
      const buttons = [...new Set([...end.querySelectorAll('button, a, [role=button]'), ...['endAgain', 'endNext', 'homeEnd', 'endWatch'].map((i) => document.getElementById(i))])].filter(shown);
      const parts = [title, text, ...buttons].filter(shown), faults = [];
      if (!shown(title)) faults.push('no #endTitle on screen');
      if (text?.textContent.trim() && !shown(text)) faults.push('#endText is not on screen');
      for (const e of parts) {
        const r = e.getBoundingClientRect(), c = V.clip(e), st = getComputedStyle(e), why = [];
        if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5) why.push('not wholly on the screen');
        if (r.bottom > free.b + 0.5) why.push('under the job bar');
        if (r.top < free.t - 0.5) why.push('under the top bar');
        if (c.l > r.left + 1 || c.t > r.top + 1 || c.r < r.right - 1 || c.b < r.bottom - 1) why.push('cut off by what holds it');
        if ((/hidden|clip/.test(st.overflowY) && e.scrollHeight > e.clientHeight + 2) || (/hidden|clip/.test(st.overflowX) && e.scrollWidth > e.clientWidth + 2)) why.push('its words cut off');
        if (why.length) faults.push(name(e) + ' ' + why.join(', ') + ' (top ' + Math.round(r.top) + ', bottom ' + Math.round(r.bottom) + ')');
      }
      // the card's own content: inside the padding of the nearest element that holds the title, the text and the buttons
      let holder = parts[0] ?? end; while (holder !== end && !parts.every((e) => holder.contains(e) && holder !== e)) holder = holder.parentElement;
      const h = holder.getBoundingClientRect(), hs = getComputedStyle(holder);
      const content = {name: name(holder), l: h.left + parseFloat(hs.borderLeftWidth) + parseFloat(hs.paddingLeft), r: h.right - parseFloat(hs.borderRightWidth) - parseFloat(hs.paddingRight)};
      return {looks, rest, card: rect('end'), title: rect('endTitle'), scrolls, free, faults, content};
    });
    if (got.rest) check('H1', 'set up: the end card comes to rest (opacity 1, nothing on it still moving) before it is measured', false, got.rest);
    return got;
  };
  // the places of the row: one per lemming, with every cell seen there
  function places(row) {
    const out = [];
    row.looks.forEach((list, i) => {
      for (const d of list) {
        const cx = d.x + d.w / 2;
        let at = out.find((o) => Math.abs(o.cx - cx) < 0.3 * d.w && Math.abs(o.d.y + o.d.h - d.y - d.h) < 0.5 * d.h);
        if (!at) out.push(at = {cx, d, cells: [], w: []});
        at.cells[i] = d.cell; at.w.push(d.w);
      }
    });
    return out.sort((a, b) => a.cx - b.cx).map((o) => ({...o, w: o.w.reduce((a, b) => a + b, 0) / o.w.length, seen: [...new Set(o.cells.filter((c) => c !== undefined))]}));
  }
  async function endCard(p) {
    await P.runOut(p); await P.endUp(p);
    return p.evaluate(() => window.__v26.row());
  }
  const needRow = (list, s) => need('H1', 'the end card of a passed level lists its row: G.drawn.endRow', Array.isArray(list), list === null ? 'G.drawn.endRow is missing (end card: ' + J(s.dom.end?.title ?? null) + ')' : 'shape not understood: ' + J(list));

  function rowChecks(where, row, list, home, co) {
    const at = places(row), ids = Array.isArray(list) ? [...list].sort((a, b) => a - b) : [];
    check('H1', where + ': G.drawn.endRow is exactly the ids that got home', sameList(ids, home), 'endRow ' + J(list) + ', got home ' + J(home));
    check('H1', where + ': that many lemmings are drawn on the card', at.length === home.length, at.length + ' places with a lemming drawn, ' + home.length + ' got home');
    const sorted = (a) => [...a].sort((x, y) => x - y);
    check('H1', where + ': each in its own coat (the sheets drawn from are their coats\')', at.length > 0 && sameList(sorted(at.map((o) => o.d.n)), sorted(home.map((id) => co[id]?.coat))), 'sheets ' + J(at.map((o) => o.d.n)) + ', coats ' + J(home.map((id) => co[id]?.coat)));
    const little = new Set(Object.values(co).filter((e) => e.little).map((e) => e.coat));
    const big = at.filter((o) => !little.has(o.d.n)).map((o) => o.w), size = big.reduce((a, b) => a + b, 0) / big.length;
    const wrong = at.filter((o) => Math.abs(o.w / size - (little.has(o.d.n) ? 0.8 : 1)) > 0.06);
    check('C3', where + ': the little ones are little in the row (0.8 as wide as the others, within a lane\'s difference)', big.length > 0 && at.some((o) => little.has(o.d.n)) && !wrong.length, at.length ? 'widths as shares of a full one: ' + at.map((o) => o.d.n + (little.has(o.d.n) ? '(little)' : '') + ':' + r2(o.w / size)).join(' ') : 'no lemming drawn on the card');
    check('H1', where + ': the row is above the card\'s title', at.length > 0 && !!row.title && at.every((o) => o.d.y + 0.86 * o.d.h <= row.title.y + 2), 'title top ' + r2(row.title?.y) + ', feet at ' + J(at.map((o) => o.d.y + 0.86 * o.d.h)));
    const feet = at.map((o) => o.d.y + 0.86 * o.d.h), tall = Math.max(0, ...at.map((o) => o.d.h));
    check('H1', where + ': in one row (all at one height)', home.length > 0 && at.length === home.length && Math.max(...feet) - Math.min(...feet) <= 0.2 * tall, at.length + ' drawn, feet at ' + J(feet) + ', a cell ' + r2(tall) + ' high');
    // the body of a lemming inside its cell: 0.32 to 0.76 across, 0.42 to 0.86 down (measured on today's sheet)
    const body = (d) => ({l: d.x + 0.32 * d.w, r: d.x + 0.76 * d.w, t: d.y + 0.42 * d.h, b: d.y + 0.86 * d.h});
    const inside = (a, o) => a.l >= o.l - 1 && a.r <= o.r + 1 && a.t >= o.t - 1 && a.b <= o.b + 1;
    const out = at.filter((o) => !inside(body(o.d), row.free) || !inside(body(o.d), o.d.clip));
    const faults = [...row.faults, ...(out.length ? [out.length + ' of the row off the screen, under a bar or cut off: ' + J(out.slice(0, 2).map((o) => ({body: body(o.d), seen: o.d.clip, on: o.d.on})))] : []), ...(at.length ? [] : ['no row drawn']), ...row.scrolls.map((x) => x + ' scrolls')];
    check('H1', where + ': with the row the card fits without scrolling (the row, title, text and every button wholly on the screen, none under the job bar or the top bar, none cut off)', !faults.length, faults.join('; ') + ' [clear of the bars: ' + J(row.free) + ']');
    const wide = at.filter((o) => body(o.d).l < row.content.l - 1 || body(o.d).r > row.content.r + 1);
    check('H1', where + ': the row is between the left and right edges of the card\'s own content', at.length > 0 && !wide.length, at.length + ' drawn, ' + wide.length + ' outside ' + J(row.content) + ': ' + J(wide.slice(0, 2).map((o) => body(o.d))));
    const apart = row.looks.some((_, i) => new Set(at.map((o) => o.cells.slice(0, i + 1).filter((c) => c !== undefined).at(-1)).filter((c) => c !== undefined)).size > 1);
    check('H1', where + ': waving out of step (at one moment not all drawn from the same cell)', at.length > 1 && apart, at.length + ' drawn, cells seen at each place: ' + at.map((o) => o.seen.join('/')).join(' '));
    check('C2', where + ': waving with the old wave cell (15) and wave_1 (32) in turn', at.length > 0 && at.every((o) => o.seen.includes(WAVE) && o.seen.includes(WAVE1)), at.length + ' drawn, cells seen at each place over 3 s: ' + at.map((o) => o.seen.join('/')).join(' '));
  }

  scenario26('H1', 'dig-down', async () => {
    const p = await hooked('dig-down', {}, '360x640');
    await P.solve(p, 'dig-down');
    const list = await endCard(p), s = await S(p);
    if (!needRow(list, s)) return;
    const home = await homeIds(p), co = await known(p), row = await cardRow(p);
    check('H1', 'set up: all ten got home and the end card is up', home.length === 10 && !!s.dom.end, P.describe(s));
    rowChecks('all ten, 360 by 640', row, list, home, co);
  });

  scenario26('H1b', 'soft-landing', async () => {
    let p = await hooked('soft-landing');
    await P.nine(p);
    let list = await endCard(p), s = await S(p);
    if (!needRow(list, s)) return;
    const home = await homeIds(p);
    check('H1', 'set up: nine got home and one was lost', home.length === 9 && s.lost === 1, P.describe(s));
    rowChecks('nine home', await cardRow(p), list, home, await known(p));
    await p.shut();
    p = await hooked('soft-landing');
    await P.when(p, 'G.over', 150, 'the level to be lost', 0.25); await P.endUp(p);
    list = await p.evaluate(() => window.__v26.row()); s = await S(p);
    const drawn = places(await cardRow(p));
    check('H1', 'set up: a lost level\'s end card', !!s.dom.end && s.over && s.home < s.need, P.describe(s));
    check('H1', 'a lost level\'s card has no row: endRow empty or absent', list === null || (Array.isArray(list) && !list.length), 'endRow ' + J(list));
    check('H1', 'and no lemming is drawn on it', !drawn.length, drawn.length + ' drawn: ' + J(drawn.slice(0, 3).map((o) => o.d)));
  });
}
