// Claim 1, heart of it. Without the pit one Build is needed over the gap (shown in claim1_gap.mjs), so only ONE Build is left for
// everything outside the cellar. Every lemming, every 1/60 s: how many come alive into the hole (and so to the cellar)?
// Any job given later cannot help them unless it costs that second Build.
import {fresh, clone, drop, run, tap, R, P} from './lib.mjs';
const dt = +(process.argv[2] ?? 1 / 60), TMAX = 20;
const s = fresh(); const rows = [];
while (s.time < TMAX && !s.over) {
  R.step(s, dt);
  for (const b of s.lems) {
    if (!b.alive || b.state !== 'walk') continue;
    const c = clone(s);
    if (!tap(c, b.id, 'build')) { drop(c); continue; }
    const pieces = () => c.log.filter((l) => l.type === 'step').length;
    const t0 = c.time; let done = null;
    run(c, (c) => { if (done === null && c.lems[b.id].state !== 'build') done = c.time - t0; return c.lost > 2; }, 75, dt);
    const below = c.lems.filter((o) => o.alive && o.y > 480 && o.x > P.shaft).length;
    rows.push({t: +t0.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: b.y, dir: b.dir, n: pieces(), took: done && +done.toFixed(2), lost: c.lost, below});
    drop(c);
  }
}
const best = {}; for (const r of rows) (best[r.below] ??= []).push(r);
console.log('dt', dt.toFixed(4), 'builds taken', rows.length);
for (const k of Object.keys(best).sort((a, b) => b - a)) {
  const L = best[k]; console.log(`${k} below alive: ${L.length} plays; lost ${Math.min(...L.map((r) => r.lost))}-${Math.max(...L.map((r) => r.lost))}; e.g.`, JSON.stringify(L[0]), JSON.stringify(L[L.length - 1]));
}
const two = rows.filter((r) => r.lost <= 2);
console.log('plays with no more than two lost at 75 s:', two.length);
for (const r of two) console.log('  ', JSON.stringify(r));
