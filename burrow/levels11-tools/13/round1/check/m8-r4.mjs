// Is R4 really a dead end? Guard #1 x 300, Build #2 x 190.2, Build #6 x 84.5; then the last Build at every unit of stair (left and right) and every 3 units of floor.
import {play} from './lib.mjs';
const near = (x, lo, hi, dir, w = 0.6) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
for (const [x1, n2, x2, t2] of [[190.2, 6, 84.5, 17], [180.2, null, 84, 17]]) { let n = 0; const wins = [];
  for (const dir of [-1, 1]) for (const [lo, hi, step] of [[400, 517, 1], [520, 520, 3]]) for (let x3 = 73; x3 < 291; x3 += step) {
    const r = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', id: 1, x: x1, dir: -1}, n2 ? {job: 'build', id: n2 - 1, x: x2, dir: -1, after: t2} : {job: 'build', pick: idle(near(x2, 400, 517, -1), t2)}, {job: 'build', pick: idle(near(x3, lo, hi, dir), 19)}], {until: 130});
    if (!r.given[3]?.ok) continue; n++; if (r.home >= 8) wins.push(`${r.given[3].x}${dir > 0 ? 'R' : 'L'}`); }
  console.log(`first x ${x1}, second x ${x2}: last Build taken at ${n} places, wins at ${wins.length}: ${wins.join(' ')}`); }
