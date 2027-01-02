// Round 2, the cellar: a Build to everybody, either way, at every n-th step, in three crowds. A taken one must bring home all who are alive.
// node cellar.mjs fps nth   crowds: A the builder and those behind it (three in the pit), B all ten let down early, pacing, C the same late, 60 s on
import {fresh, clone, drop, run, tap, walks, R, P, where, place} from './lib.mjs';
import {inPit} from './grid_c.mjs';
const dt = 1 / +(process.argv[2] ?? 60), nth = +(process.argv[3] ?? 4), xs = (process.argv[4] ?? '318.2,325,335,345,355,365,374,377.5').split(',').map(Number);
const pitter = (s) => s.lems.some((b) => b.state === 'dig') ? undefined : s.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0);
const T = {}, bad = [], spans = {}; let n = 0, refused = 0;
for (const who of [0, 1, 2]) for (const x1 of who ? [345, 377.5] : xs) for (const crowd of ['A', 'B', 'C']) {
  const s = fresh(); run(s, (s) => s.lems[who] && walks(s.lems[who], 400, 4) && s.lems[who].x >= x1, 60, dt); if (!tap(s, who, 'build')) continue;
  const b0 = (s) => s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116); run(s, b0, 60, dt); tap(s, b0(s).id, 'dig');
  if (crowd !== 'A') { run(s, pitter, 60, dt); tap(s, pitter(s).id, 'tunnel'); }
  run(s, (s) => crowd === 'A' ? s.lems.some((b) => b.y > 480 && b.x > P.shaft && b.state === 'walk') : crowd === 'B' ? s.lems.filter((b) => b.y > 480 && b.x > P.shaft && b.state === 'walk').length >= 8 : s.time > 90, 200, dt);
  const t0 = s.time, len = crowd === 'A' ? 16 : 12; let f = 0;
  while (s.time < t0 + len) {
    if (f++ % nth === 0) for (const b of s.lems) {
      if (!b.alive || b.y < 480 || b.x < P.shaft || b.state !== 'walk') continue;
      const c = clone(s), o = c.lems[b.id], d = o.dir > 0 ? 'right' : 'left', below = s.lems.filter((q) => q !== b && q.alive && q.y > 560 && q.x < b.x && q.x > P.cx - 1).length, near = s.lems.some((q) => q !== b && q.alive && Math.abs(q.x - b.x) < 3 && Math.abs(q.y - b.y) < 9);
      if (!tap(c, b.id, 'build')) { refused++; drop(c); continue; }
      n++; const alive = c.lems.filter((q) => q.alive).length + (c.spawned < 10 ? 10 - c.spawned : 0), k0 = `${d}`; (spans[k0] ??= [999, 0]); spans[k0][0] = Math.min(spans[k0][0], b.x); spans[k0][1] = Math.max(spans[k0][1], b.x);
      while (!c.over && c.time < s.time + 130) { R.step(c, dt); if (c.counts.tunnel > 0) { const p = pitter(c); if (p) tap(c, p.id, 'tunnel'); } }
      const k = `${crowd}, facing ${d}, ${below ? 'somebody between it and the wall' : 'nobody before it'}${near ? ', one beside it' : ''}: ${c.home === alive ? 'all home' : 'NOT ALL'}`; T[k] = (T[k] ?? 0) + 1;
      if (c.home !== alive) bad.push(`who ${who} x1 ${x1} crowd ${crowd} t ${s.time.toFixed(2)} ${place(b)} (x ${b.x.toFixed(2)}) alive ${alive} home ${c.home} lost ${c.lost}: ${c.lems.filter((q) => q.alive).map(place).join(' ')}`);
      drop(c);
    }
    R.step(s, dt);
  }
  drop(s);
}
console.log(`1/${process.argv[2] ?? 60} s: Builds taken ${n}, refused ${refused}; taken at x`, JSON.stringify(Object.fromEntries(Object.entries(spans).map(([k, v]) => [k, v.map((q) => +q.toFixed(1))]))));
for (const k of Object.keys(T).sort()) console.log('  ', k, T[k]); console.log('not all home:', bad.length); for (const b of bad.slice(0, 12)) console.log('   ', b.slice(0, 260));
