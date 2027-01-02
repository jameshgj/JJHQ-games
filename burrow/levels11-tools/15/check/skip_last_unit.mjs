// Fault 1. A pass (8 home) with no pit: Build to the first lemming in the last unit before the water, second Build over the gap,
// given to whoever comes first to the cellar floor.   node skip_last_unit.mjs [dt]
import {fresh, run, tap, clone, drop, sum, where, R, P} from './lib.mjs';
const dts = process.argv[2] ? [+process.argv[2]] : [1 / 120, 1 / 60, 1 / 50, 1 / 30, 1 / 20, 1 / 15];
const lead = (s) => s.lems.filter((b) => b.state === 'walk' && b.y > P.cy0 && b.y < P.cy1 && b.dir < 0 && b.x <= P.xb && b.x > P.cx).sort((a, b) => a.x - b.x)[0];
for (const dt of dts) {
  let wins = 0, tries = 0, unit = 0, lo = 999, hi = 0, tl = 99, th = 0, show = null; const homes = {};
  for (let ph = 0; ph < 12; ph++) {                     // phases of the frame clock: a first step shorter by a part of dt
    const s = fresh(); run(s, (s) => s.lems.length > 0, 9, dt); if (ph) R.step(s, dt * ph / 12);
    run(s, (s) => s.lems[0]?.x >= 370, 30, dt);
    while (s.lems[0].state === 'walk') {
      const c = clone(s); const x = c.lems[0].x;
      if (tap(c, 0, 'build')) {
        run(c, lead, 200, dt); tap(c, lead(c).id, 'build'); run(c, null, 200, dt); tries++;
        homes[c.home] = (homes[c.home] ?? 0) + 1; if (x >= P.water - 1) unit++;
        if (c.home >= 8) { wins++; lo = Math.min(lo, x); hi = Math.max(hi, x); tl = Math.min(tl, c.taps[0].t); th = Math.max(th, c.taps[0].t); show ??= {taps: c.taps, log: c.log.filter((l) => l.type === 'lost'), sum: sum(c)}; }
      }
      drop(c); R.step(s, dt);
    }
    drop(s);
  }
  console.log(`dt 1/${Math.round(1 / dt)}: ${wins} of ${tries} starts from x 370 on pass (starts in the last unit: ${unit}); x ${lo.toFixed(2)} to ${hi.toFixed(2)}, t ${tl} to ${th}; home counts ${JSON.stringify(homes)}`);
  if (show) console.log('   e.g.', JSON.stringify(show));
}
