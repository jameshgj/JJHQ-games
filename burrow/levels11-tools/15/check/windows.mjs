// The player's time: for each start of the first stair, when the first one back is on the patch (Dig window), and when the leader can take the second
// Build before the gap; then, if the leader falls in, how long until the next ones do.
import {fresh, clone, drop, run, tap, walks, R} from './lib.mjs';
const dt = 1 / 60; const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 318); let f = 0;
console.log('x1 | first back on the patch | leader can take the 2nd Build | falls into the gap: times of the 1st, 2nd, 3rd ...');
while (s.lems[0].state === 'walk') {
  if (f++ % 16 === 0) {
    const a = clone(s), x1 = a.lems[0].x; tap(a, 0, 'build'); let p0 = null, p1 = null, b0 = null, falls = [], dug = false; const inGap = new Set();
    while (a.time < 45) {
      R.step(a, dt);
      for (const b of a.lems) {
        if (p0 === null && walks(b, 330, 3) && b.dir < 0 && b.x <= 136) p0 = a.time;
        if (!dug && walks(b, 330, 3) && b.dir < 0 && b.x <= 100) { p1 = a.time; dug = tap(a, b.id, 'dig'); }
        if (b0 === null && b.state === 'walk' && b.y > 560 && b.dir < 0 && b.x <= 342.9) b0 = a.time;
        if (b.y > 578 && b.x > 232 && b.x < 271 && !inGap.has(b.id)) { inGap.add(b.id); falls.push(`${b.id}:${a.time.toFixed(1)}`); }
      }
    }
    console.log(x1.toFixed(1).padEnd(6), `${p0.toFixed(1)} to ${p1.toFixed(1)}`.padEnd(14), `from ${b0.toFixed(1)}`, '  ', falls.join(' ')); drop(a);
  }
  R.step(s, dt);
}
