// One stair only, begun at x1: where does it end, how far under the lip, and what do those who climb it do there?
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const rows = [];
for (let x1 = 76; x1 <= 300; x1 += 2) {
  let turn = 0, drop = 0, home = 0; const was = new Map();
  const r = play([{job: 'guard', id: 0, x: 330, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}], {until: 60, stopStuck: false, onStep: (s) => {
    for (const b of s.lems) { const w = was.get(b.id);
      if (w && w.y < 519 && w.st === 'walk' && w.dir < 0) { if (b.state === 'fall') drop++; else if (b.state === 'walk' && b.dir > 0) { if (!s.lems.some((o) => o !== b && o.state === 'build' && Math.abs(o.x - b.x) < 12)) turn++; } }
      was.set(b.id, {y: b.y, dir: b.dir, st: b.state}); }
  }});
  const {stair} = r.state.grid; let left = null, top = null, n = 0;
  for (let x = 0; x < 300 && left === null; x++) for (let y = 430; y < 520; y++) if (stair[y * 480 + x]) { left = x; top = y; break; }
  rows.push({x1, ok: r.given[1]?.ok, left, top, gap: left === null ? null : left - 70, short: top === null ? null : top - 473, turn, drop});
}
const key = (r) => r.ok ? (r.turn && !r.drop ? 'TURN at the rock' : r.drop && !r.turn ? 'DROP off the end' : r.drop ? 'both' : 'none got there') + `, ${r.short} under the lip` + (r.gap > 14 ? ', ends well short' : `, gap ${r.gap}`) : 'refused';
let g = null; for (const r of rows) { const k = key(r); if (!g || g.k !== k) { if (g) console.log(`x1 ${g.a}..${g.b}: ${g.k}`); g = {k, a: r.x1, b: r.x1}; } else g.b = r.x1; } console.log(`x1 ${g.a}..${g.b}: ${g.k}`);
