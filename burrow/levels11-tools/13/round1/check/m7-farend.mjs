// First stair from x1 = 286..304, second Build too low on it (x above 196): does the spare at the top of the second stair mend it?
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f) => (s) => s.lems.some((o) => o.state === 'build') ? null : f(s);
let n = 0, ok = 0; const bad = [];
for (let x1 = 286; x1 <= 304; x1 += 2) for (const d of [12, 20, 28, 36]) { const x2 = x1 - 124 + d; if (x2 <= 196) continue; n++; let won = false;
  for (const x3 of [x2 - 110, x2 - 104, x2 - 90]) { const r = play([{job: 'guard', id: 0, x: 340, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x2, 400, 517))}, {job: 'build', pick: idle(near(x3, 400, 500))}], {until: 130}); if (r.home >= 9) { won = true; break; } }
  if (won) ok++; else bad.push(`${x1}/${x2}`); }
console.log(`second given too low (x above 196), first from 286 to 304: the spare mends ${ok} of ${n} ${bad.join(' ')}`);
