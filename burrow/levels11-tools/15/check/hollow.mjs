// A second Build at every frame, on every lemming on the shore, the first stair, chute 1 or the hill, both ways; no Dig, no Tunnel (and once more with the pit).
// Does anybody get into the hollow (x 214 to 317, y over 398 under the chute) without the tunnel? Does the second stair shut the hole? Who ends where?
// node hollow.mjs X1 framestep
import {fresh, clone, drop, run, tap, walks, R, sum, where, P} from './lib.mjs';
import {zone} from './onewrong.mjs';
const X1 = +(process.argv[2] ?? 345), fs_ = +(process.argv[3] ?? 4), dt = 1 / 60;
const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1); tap(s, 0, 'build'); let f = 0, n = 0; const res = {};
while (s.time < 32) {
  R.step(s, dt); if (f++ % fs_) continue;
  for (const b of s.lems) {
    if (b.state !== 'walk' || b.y > 401.5) continue;
    const c = clone(s), z = zone(c, c.lems[b.id]).replace(', water, island', ''); if (!tap(c, b.id, 'build')) { drop(c); continue; }
    n++; const inHollow = new Set(), t0 = c.time; let k = 0;
    while (c.time < t0 + 45 && !c.over) { R.step(c, dt); if (k++ % 6 === 0) for (const o of c.lems) if (o.alive && o.y > 398 && o.y < 425 && o.x > 214 && o.x < 316) inHollow.add(o.id); }
    const end = {}; for (const o of c.lems) if (o.alive) { const q = zone(c, o).replace(/ [<>].*/, ''); end[q] = (end[q] ?? 0) + 1; }
    const key = `${z} | hollow ${inHollow.size ? 'YES' : 'no'} | lost ${c.lost} | ${Object.entries(end).map(([a, b]) => `${b} ${a}`).join(', ')}`;
    const r = (res[key] ??= {n: 0, x: [], eg: `t ${s.time.toFixed(2)} #${b.id} x ${b.x.toFixed(1)}`}); r.n++; r.x.push(b.x); drop(c);
  }
}
console.log(`first stair at ${s.taps[0].x}, second Builds taken ${n}`);
for (const k of Object.keys(res).sort()) console.log(`  ${k}  | n ${res[k].n}, x ${Math.min(...res[k].x).toFixed(1)}..${Math.max(...res[k].x).toFixed(1)}, e.g. ${res[k].eg}`);
