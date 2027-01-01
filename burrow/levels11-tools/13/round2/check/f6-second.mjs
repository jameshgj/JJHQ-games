// The judge's sweep, second Build: Guard #1 x 300, first Build x 250 as in the good game; the second Build at every place, on the floor or on the stair, either way.
// If it does not win, can the one spare Build still win it, from any of a handful of sensible places?
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.8, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const back = {job: 'release', seq: false, pick: (s) => (s.spawned === 10 && s.home > 0 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
const A = [{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(250, 520, 520)}];
const rows = [];
for (const [where, lo, hi] of [['floor', 520, 520], ['stair', 400, 517]]) for (const dir of [-1, 1]) for (let x2 = 73; x2 <= 291; x2 += 3) {
  let t2 = null; const B = {job: 'build', pick: (s) => { if (t2 !== null) return null; const b = idle(near(x2, lo, hi, 0.8, dir))(s); if (b) t2 = s.time; return b; }};
  const r = play([...A, B, back], {until: 110}); const g = r.given.filter((v) => v.job === 'build')[1];
  if (!g) { rows.push({where, dir, x2, k: 'nobody there'}); continue; }
  if (r.home >= 8) { rows.push({where, dir, x2, k: r.lost ? `wins with ${r.home}` : 'wins'}); continue; }
  let won = null;
  for (const x3 of [134, 128, 118, 108, 98, 90, 84, 140, 150]) {
    t2 = null; const q = play([...A, B, {job: 'build', pick: idle((s) => near(x3, 400, 500)(s), 1)}, back], {until: 170});
    if (q.home >= 8) { won = {x3, home: q.home}; break; }
  }
  rows.push({where, dir, x2, k: !g.ok ? 'refused, kept' : won ? `spare wins (${won.home} home)` : 'NO WAY BACK', lost: r.lost});
}
for (const where of ['floor', 'stair']) for (const dir of [-1, 1]) { const c = []; for (const r of rows.filter((r) => r.where === where && r.dir === dir)) { const g = c.at(-1); if (g && g.k === r.k) { g.b = r.x2; g.n++; } else c.push({k: r.k, a: r.x2, b: r.x2, n: 1}); }
  console.log(`second Build on the ${where}, walking ${dir < 0 ? 'left' : 'right'}: ` + c.map((g) => `x ${g.a}..${g.b} ${g.k}`).join(' | ')); }
