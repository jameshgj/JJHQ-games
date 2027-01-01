// The gap moved under the chute's foot (a wedge D deep, its right side the chute itself), tried in memory.  node cure_wedge.mjs D
import {fresh, clone, drop, run, tap, walks, R, cells, W, setGround, where} from './lib.mjs';
import {inPit} from './grid_c.mjs';
const D = +(process.argv[2] ?? 17), c = cells.slice(), set = (x, y, v) => { c[y * W + x] = v; }, wall = Math.round(330 - D / 0.553);
for (let y = 575; y < 603; y++) for (let x = 232; x < 270; x++) set(x, y, 3);
for (let x = wall; x < 334; x++) { const f = Math.round(575 + 0.553 * (330 - x - 0.5)); for (let y = 560; y < f; y++) set(x, y, 0); for (let y = f; y < f + 14; y++) set(x, y, 3); }
for (let y = 575; y < 575 + D + 14; y++) for (let x = wall - 10; x < wall; x++) set(x, y, 3);
for (let y = 402; y < 426; y++) set(382, y, y < 406 ? 0 : 4);      // and the ice step one unit shorter
setGround(c); const dt = 1 / 60;
const first = (s) => s.lems.filter((b) => b.state === 'walk' && b.y > 560 && b.dir < 0 && b.x <= 342 && b.x > wall).sort((a, b) => a.x - b.x);
const base = (x1) => { const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= x1); tap(s, 0, 'build'); const b = (s) => s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116); run(s, b); tap(s, b(s).id, 'dig'); return s; };
const pitter = (s) => s.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0);
{ const s = base(345); run(s, pitter); tap(s, pitter(s).id, 'tunnel'); run(s, null, 200); console.log(`wedge ${D} deep, wall at ${wall}: no second stair: home ${s.home}, lost ${s.lost};`, where(s)); }
for (const x1 of [320, 335, 345, 365, 381]) { const s = base(x1), h = {}; run(s, (s) => first(s).length); const t0 = s.time; let f = 0;
  while (s.time < t0 + 10) { if (f++ % 8 === 0) for (const b of s.lems) { if (b.state !== 'walk' || b.y < 540) continue; const a = clone(s), d = b.dir > 0 ? 'right' : 'left'; let k; if (tap(a, b.id, 'build')) { run(a, pitter); if (a.counts.tunnel) tap(a, pitter(a).id, 'tunnel'); run(a, (a) => a.stuck && a.time > 110, 230); k = `facing ${d} taken: home ${a.home}`; } else k = `facing ${d} refused`; h[k] = (h[k] ?? 0) + 1; drop(a); } R.step(s, dt); }
  console.log(`first stair ${x1}: second Build to anybody in the cellar or on the chute for 10 s:`, JSON.stringify(h)); }
