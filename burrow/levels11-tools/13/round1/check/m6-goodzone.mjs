// The good zone end to end: first stair from x1 = 210..310 (Guard x 340), second Build at 5 places in the last 40 units of that stair.
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f) => (s) => s.lems.some((o) => o.state === 'build') ? null : f(s);
const line = []; let n = 0, ok = 0;
for (let x1 = 210; x1 <= 310; x1 += 2) { let w = 0, t = 0; for (const d of [4, 12, 20, 28, 36]) { const r = play([{job: 'guard', id: 0, x: 340, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x1 - 124 + d, 400, 517))}], {until: 110}); if (!r.given[2]) { t++; continue; } t++; if (r.home >= 9) w++; }
  if (x1 >= 214 && x1 <= 304) { n += t; ok += w; } line.push(`${x1}:${w}/${t}`); }
console.log(line.join(' ')); console.log(`x1 214 to 304: ${ok} of ${n}`);
