// who walks in a box, and when, in the demo? usage: node who.mjs x0 x1 y0 y1 (picture units)
import {R, F, fresh, demo} from './lib20.mjs';
const [x0, x1, y0, y1] = process.argv.slice(2, 6).map(Number), held = process.argv.slice(6);
const s = fresh(), seen = {};
while (!s.over && s.time < 150 && !s.stuck) { demo(s, held); R.step(s, F);
  for (const b of s.lems) if (b.alive && b.state === 'walk' && b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1) { const k = '#' + b.id + (b.dir > 0 ? ' >' : ' <'); const r = seen[k] ??= {t0: s.time, x0: b.x, x1: b.x, t1: 0}; r.t1 = s.time; r.x0 = Math.min(r.x0, b.x); r.x1 = Math.max(r.x1, b.x); } }
for (const [k, r] of Object.entries(seen)) console.log(k, 't', r.t0.toFixed(1), '-', r.t1.toFixed(1), 'x', r.x0.toFixed(1), '-', r.x1.toFixed(1));
