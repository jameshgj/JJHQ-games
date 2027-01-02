// The first checker's every-place search, read and moved to the new shape (only the import and the hint `room` differ). An every-place search on the real rules (engine/rules.js), from any moment of a game, guards sent walking included.
// From a state it lets the game run on with no taps and notes, for every job still in the tray, every place (cells of q x 6 units, both ways)
// that a walker passes; each of those taps is then tried on a copy of the game at that moment, and the search goes on from there, job after job.
// States that lead to the same thing (same jobs left, same ground reached afterwards, same numbers home/lost) are searched on once only.
import * as L from './lib2.mjs';
const W = L.level.size.w, base = L.createGame(L.level, L.cells).grid;
// one working game; its ground is put back box by box, which is much cheaper than copying the whole map
class Game {
  constructor() { this.boxes = []; this.gen = 0; this.stamp = new Int32Array(W * L.level.size.h); this.s = L.createGame(L.level, L.cells, (t, d) => { if (t === 'dug') this.boxes.push([d.i0, d.j0, d.i1, d.j1]); else if (t === 'step') this.boxes.push([d.i0, d.j0, d.i1, Math.floor(d.top + d.th)]); }); }
  clean() { const g = this.s.grid; for (const [i0, j0, i1, j1] of this.boxes) for (let j = Math.max(0, j0); j <= j1; j++) { const a = j * W + Math.max(0, i0), e = j * W + Math.min(W - 1, i1) + 1; for (const n of ['solid', 'wood', 'dug', 'stair']) g[n].set(base[n].subarray(a, e), a); } this.boxes.length = 0; }
  load(n) { this.clean(); const s = this.s, g = s.grid, {cell, val, box} = n.diff; for (let i = 0; i < cell.length; i++) { const c = cell[i], v = val[i]; g.solid[c] = v & 1; g.wood[c] = v >> 1 & 1; g.dug[c] = v >> 2 & 1; g.stair[c] = v >> 3 & 1; } for (const b of box) this.boxes.push(b);
    Object.assign(s, n.rest); s.counts = {...n.rest.counts}; s.lems = n.rest.lems.map((b) => Object.assign({}, b, {aim: b.aim ? {...b.aim} : null})); s.seen = new Set(); s.stuckCheck = Infinity; return s; }
  save() { const s = this.s, g = s.grid, cell = [], val = [], gen = ++this.gen, st = this.stamp, {solid, wood, dug, stair} = g;
    for (const [i0, j0, i1, j1] of this.boxes) for (let j = Math.max(0, j0), a = Math.max(0, i0), e = Math.min(W - 1, i1); j <= j1; j++) for (let c = j * W + a; c <= j * W + e; c++) { if (st[c] === gen) continue; st[c] = gen; const v = solid[c] | wood[c] << 1 | dug[c] << 2 | stair[c] << 3; if (v !== base.solid[c]) { cell.push(c); val.push(v); } }
    const {level, grid, emit, random, seen, ...rest} = s; rest.counts = {...s.counts}; rest.lems = s.lems.map((b) => Object.assign({}, b, {aim: b.aim ? {...b.aim} : null}));
    return {diff: {cell: Int32Array.from(cell), val: Uint8Array.from(val), box: this.boxes.slice()}, rest}; }
}
export function fromState(s) {      // a node from any state of the same level
  const g = s.grid, cell = [], val = []; let i0 = 1e9, j0 = 1e9, i1 = -1, j1 = -1; for (let c = 0; c < g.solid.length; c++) { const v = g.solid[c] | g.wood[c] << 1 | g.dug[c] << 2 | g.stair[c] << 3; if (v !== base.solid[c]) { cell.push(c); val.push(v); const i = c % W, j = (c - i) / W; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); } }
  const {level, grid, emit, random, seen, ...rest} = s; rest.counts = {...s.counts}; rest.lems = s.lems.map((b) => Object.assign({}, b, {aim: b.aim ? {...b.aim} : null}));
  return {diff: {cell: Int32Array.from(cell), val: Uint8Array.from(val), box: i1 < 0 ? [] : [[i0, j0, i1, j1]]}, rest}; }
const A = new Game(), B = new Game();
const qy = 6;
function forward(s, {tail, q, again, cands, spread = 1e9}) {
  const cand = new Map(), seen = new Set(), t0 = s.time; let k = 0, newAt = s.time;
  const J = L.JOBS.filter((j) => s.counts[j] > 0);
  while (!s.over && s.time < 420) {
    for (const b of s.lems) {
      if (!b.alive || b.state === 'dead') continue;
      if (b.state === 'walk' || b.state === 'fall') { const g = (b.x / 8 | 0) + 100 * (b.y / 8 | 0) + (b.dir > 0 ? 50000 : 0); if (!seen.has(g)) { seen.add(g); newAt = s.time; } }
      else if (b.state !== 'guard') newAt = s.time;
      if (!cands) continue;
      if (b.state === 'guard') { const key = 'release' + b.id + ':' + (s.time - t0 < 1 ? 0 : 1 + Math.floor((s.time - t0) / 12)); if (!cand.has(key)) cand.set(key, [key, k, b.id, 'release']); continue; }
      if (b.state !== 'walk' || b.aim) continue;
      const c = (b.x / q | 0) + ',' + (b.y / qy | 0) + (b.dir > 0 ? 'R' : 'L');
      for (const j of J) { if (j === 'glide' && b.glide) continue; const key = j + c, o = cand.get(key); if (!o) cand.set(key, [key, k, b.id, j, 1, s.time]); else if (o[4] <= again && (b.id !== o[2] && o[4] < 90) || s.time - o[5] > spread) { o[4]++; o[5] = s.time; cand.set(key + '#' + o[4] + '@' + k, [key, k, b.id, j, 99, 1e9]); } }
    }
    L.step(s, 1 / 30); k++;
    let out = 0, free = 0; for (const b of s.lems) if (b.alive && b.state !== 'dead') { out++; if (b.state !== 'guard') free++; }
    if (s.spawned >= 10 && !free) break;
    if (s.home + out + 10 - s.spawned < 8) break;
    if (s.spawned >= 10 && s.time - newAt > tail) break;
  }
  return {cand: cand.size ? [...cand.values()] : [], seen, home: s.home, lost: s.lost, end: s.time};
}
const sigOf = (n, f) => { let h = 0, m = 0; for (const k of [...f.seen].sort((a, b) => a - b)) { h = (h * 31 + k) | 0; m = (m * 131 + k * 7) | 0; } return Object.values(n.rest.counts).join('') + '|' + h + ',' + m + '|' + f.home + ',' + f.lost + '|' + n.rest.lems.filter((b) => b.state === 'guard').map((b) => (b.x / 12 | 0) + ':' + (b.y / 12 | 0)).join(';'); };
// score: a hint which states to go on with first (see `room`)
const room = (b) => b.y < 335 ? 0 : b.y < 375 ? 1 : b.x < 107 ? 2 : b.x < 160 ? 3 : b.x < 229 && b.y < 560 ? (b.y > 526 && b.x > 216 ? 2 : 4) : b.y < 634 && b.x > 228 ? 6 : b.y < 680 ? 7 : b.x < 50 && b.y > 820 ? 5 : 8;
export function explore(rootState, {depth = 3, q = 5, label = '', report = 8, maxMs = 3e5, log = console.log, filter = null, again = 0, release = true, tail = 30, width = 1e9, perKey = 1e9, spread = 1e9, keepAll = false} = {}) {
  const t00 = Date.now(); let level = [{n: fromState(rootState), plan: []}], tried = 0, plays = 0, steps = 0; const best = {}, wins = [], sigs = new Set();
  for (let d = 0; d < depth && level.length; d++) {
    const nextL = []; let cut = false, done = 0;
    for (const node of level) {
      if (Date.now() - t00 > maxMs) { cut = true; break; }
      done++;
      const f = forward(A.load(node.n), {q, again, tail, cands: true, spread}); plays++;
      const c = f.cand.filter((a) => (release || a[3] !== 'release') && (!filter || filter(a, node))).sort((a, b) => a[1] - b[1]); const s = A.load(node.n); let k = 0;
      for (const [key, at, id, job] of c) {
        while (k < at) { L.step(s, 1 / 30); k++; }
        const b = s.lems[id]; if (!b || !L.live(b)) continue;
        const here = A.save(); tried++;
        const ch = B.load(here), cb = ch.lems[id], x = Math.round(cb.x * 10) / 10, y = Math.round(cb.y), dir = cb.dir;
        if (!(job === 'release' ? L.release(ch, cb) : L.give(ch, cb, job))) continue;
        const plan = [...node.plan, [+s.time.toFixed(3), job, id, x + ',' + y, dir > 0 ? 'R' : 'L']], n = B.save();
        const e = forward(ch, {cands: false, tail, q, again}); plays++;
        const js = plan.map((p) => p[1]).sort().join('+'); if (!best[js] || e.home > best[js].home || (e.home === best[js].home && e.lost < best[js].lost)) best[js] = {home: e.home, lost: e.lost, plan};
        if (e.home >= report) wins.push({home: e.home, js, plan, left: {...n.rest.counts}});
        const sig = sigOf(n, e); if (!keepAll && sigs.has(sig)) continue; sigs.add(sig);
        const can = n.rest.lems.filter((b) => b.alive && b.state !== 'dead').length + n.rest.home + 10 - n.rest.spawned;
        if (can >= 8 && e.home < 10) { let h = e.home * 100 - e.lost * 40; for (const b of ch.lems) if (L.live(b)) h += room(b) * 3; nextL.push({n, plan, h}); }
      }
    }
    nextL.sort((a, b) => b.h - a.h);
    log(`${label} depth ${d + 1}: nodes ${done} of ${level.length}${cut ? ' (cut by time)' : ''}, taps tried ${tried}, plays ${plays}, different states ${nextL.length}, wins so far ${wins.length}, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
    { const per = {}; level = nextL.filter((n) => { const k = n.plan.map((p) => p[1]).sort().join('+'); per[k] = (per[k] || 0) + 1; return per[k] <= perKey; }).slice(0, width); }
  }
  return {best, wins, tried, plays};
}
export function summary(r, log = console.log, max = 60) {
  for (const [js, b] of Object.entries(r.best).sort((a, b) => b[1].home - a[1].home).slice(0, max)) log(String(b.home).padStart(3) + ' home ' + b.lost + ' lost  ' + js.padEnd(40) + ' ' + b.plan.map((p) => p[1] + ' #' + p[2] + ' @' + p[3] + p[4] + ' ' + p[0] + 's').join(' > '));
  const fam = {}; for (const w of r.wins) { const k = w.plan.map((p) => p[1] + (p[1] === 'release' ? '' : p[4])).join('>'); (fam[k] ||= []).push(w); }
  log('winning orders: ' + Object.keys(fam).length); for (const [k, v] of Object.entries(fam).sort((a, b) => b[1].length - a[1].length).slice(0, max)) log('   ' + k + ' ' + v.length + 'x, home ' + Math.min(...v.map((w) => w.home)) + '-' + Math.max(...v.map((w) => w.home)) + ', e.g. ' + JSON.stringify(v.sort((a, b) => b.home - a.home)[0].plan));
}
