// one extra or moved job at every walker and every DT seconds, in three base games; then my sensible player goes on. node sweep1.mjs <part> <parts>
import fs from 'node:fs'; import {R, F} from './mine.mjs'; import {quick, copy, auto, go, onRun, under, stairUnderLip} from './auto.mjs';
const part = +process.argv[2], parts = +process.argv[3], DT = 0.5, rows = [];
const bases = [{n: 'early', gl: 150, gx: 200, bx: 300, wait: 0.5}, {n: 'late', gl: 255, gx: 268, bx: 300, wait: 12}, {n: 'high stair', gl: 200, gx: 240, bx: 365, wait: 6}];
let c = 0;
for (const o of bases) { const s = quick(); let next = 0.7;
  while (!s.over && s.time < 75) {
    auto(s, o);
    if (s.time >= next) { next += DT;
      for (const b0 of s.lems) for (const job of ['guard', 'glide', 'tunnel', 'build', 'release']) {
        if (!b0.alive || b0.state === 'dead') continue; if (c++ % parts !== part) continue;
        const where = onRun(b0) ? 'run' : b0.state === 'fall' ? 'falling' : under(b0) ? (b0.x > 284 ? 'ramp/stair' : b0.x > 150 ? 'cave' : 'door side') : 'burrow';
        const row = {base: o.n, t: +s.time.toFixed(2), k: b0.id, x: +b0.x.toFixed(0), y: +b0.y.toFixed(0), dir: b0.dir, st: b0.state, where, job, had: s.counts[job], stair: !!stairUnderLip(s)};
        const g = copy(s), b = g.lems.find((l) => l.id === b0.id);
        row.ok = job === 'release' ? R.release(g, b) : R.give(g, b, job); if (!row.ok) { row.why = g.refusal.code; rows.push(row); continue; }
        go(g, o, 175); row.home = g.home; row.lost = g.lost; row.end = +g.time.toFixed(0); rows.push(row); } }
    R.step(s, F); } }
fs.writeFileSync(`sweep1-${part}.json`, JSON.stringify(rows)); console.log('done', rows.length);
