// Every first stair, finely spaced starts (phases of the frame clock), Dig by the first back at x2, Tunnel soon after; no second Build.
// All ten must end in the gap: nobody lost, nobody left on the shore, in the pit, in the hollow or on the stair.
// node stair1_fine.mjs fps phases
import {fresh, clone, drop, run, tap, walks, R, sum, where, P, NEW} from './lib.mjs';
import {inPit} from './grid_c.mjs';
const dt = 1 / +(process.argv[2] ?? 60), phases = +(process.argv[3] ?? 8);
let n = 0, good = 0; const bad = [], ends = {};
for (let ph = 0; ph < phases; ph++) {
  const s = fresh(); run(s, (s) => s.lems.length > 0, 9, dt); if (ph) R.step(s, dt * ph / phases);
  run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 318, 60, dt);
  while (s.lems[0].state === 'walk') {
    const a = clone(s), x1 = a.lems[0].x; tap(a, 0, 'build'); let dug = false, tun = false;
    while (a.time < 75 && !a.over) {
      R.step(a, dt);
      if (!dug) { const b = a.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116 && b.x > 100); if (b) dug = tap(a, b.id, 'dig'); }
      else if (!tun && a.time > 26) { const b = a.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0); if (b) tun = tap(a, b.id, 'tunnel'); }
      if (a.time > 40 && a.lems.every((b) => b.y > 500)) break;
    }
    const inGap = a.lems.filter((b) => b.alive && b.y > 500 && b.x > (NEW ? P.cx - 1 : 231)).length; n++;
    const Q = a.log.filter((l) => l.type === 'step' && l.top < 410), last = Q[Q.length - 1], k = `${Q.length} pieces`;
    const e = last.x0 + last.len; (ends[k] ??= {n: 0, x: [], e: []}); ends[k].n++; ends[k].x.push(x1); ends[k].e.push(e);
    if (inGap === 10) good++; else bad.push(`${x1.toFixed(3)}: ${inGap} in the gap, lost ${a.lost}; ${where(a)}`);
    drop(a); R.step(s, dt);
  }
  drop(s);
}
console.log(`1/${process.argv[2] ?? 60} s, ${n} starts: all ten down and through: ${good}; not: ${bad.length}`);
for (const k of Object.keys(ends)) console.log('   ', k, ends[k].n, 'starts x', Math.min(...ends[k].x).toFixed(2), '..', Math.max(...ends[k].x).toFixed(2), ' the stair ends at x', Math.min(...ends[k].e).toFixed(2), '..', Math.max(...ends[k].e).toFixed(2));
for (const b of bad.slice(0, 30)) console.log('   ', b);
