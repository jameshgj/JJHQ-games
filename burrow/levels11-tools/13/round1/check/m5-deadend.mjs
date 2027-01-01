// The hint followed from x1 (second Build near the top of the first stair, 5 places). Where that fails: does ANY third Build win, tried every 4 units
// on the stairs (going left) and every 10 units on the floor (going left, x 90 to 290)? Guard x 300, three Builds.
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.7, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const G = {job: 'guard', id: 0, x: 300, dir: 1}; const rows = [];
for (let x1 = 90; x1 <= 212; x1 += 6) {
  const o = {x1, n: 0, win: 0, kept: 0, few: 0, dead: 0, share: []};
  const end = Math.max(72, x1 - 124);
  for (const d of [4, 12, 20, 28, 36]) {
    const x2 = end + d; if (x2 > x1 - 6) continue;
    const A = [G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x2, 400, 517))}];
    const r = play(A, {until: 100}); const g = r.given[2]; if (!g) continue; o.n++;
    if (r.home >= 8) { o.win++; continue; } if (!g.ok) { o.kept++; continue; }
    let n = 0, w = 0;
    for (const [lo, hi, step, a, b] of [[400, 517, 4, 74, x1 - 2], [520, 520, 10, 90, 290]]) for (let x3 = a; x3 <= b; x3 += step) {
      const q = play([...A, {job: 'build', pick: idle(near(x3, lo, hi), g.t + 1)}], {until: 125}); if (!q.given[3]?.ok) continue; n++; if (q.home >= 8) w++; }
    if (w === 0) o.dead++; else { o.few++; o.share.push(Math.round(100 * w / n)); }
  }
  rows.push(o);
}
let T = {n: 0, win: 0, kept: 0, few: 0, dead: 0};
for (const o of rows) { for (const k in T) T[k] += o[k]; console.log(`x1 ${o.x1}: ${o.n} tries: second wins ${o.win}, refused and kept ${o.kept}, a third somewhere wins ${o.few}${o.share.length ? ' (at ' + o.share.join(', ') + ' % of places)' : ''}, NO third Build anywhere wins ${o.dead}`); }
console.log('all:', JSON.stringify(T));
