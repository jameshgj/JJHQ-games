// Round 2, claim 1: no dig on the patch. First Build by lemming 0 or 1, the second to EVERYBODY anywhere at every n-th step; who gets home?
// Then, for the plays in which eight or more stay alive, a Tunnel and a Dig (off the patch) to everybody at every 6th step for 30 s: is one ever taken, does it help?
// node nopit2.mjs nth
import {fresh, clone, drop, run, tap, walks, R, P, where, place} from './lib.mjs';
import {zone} from './onewrong.mjs';
const nth = +(process.argv[2] ?? 12), dt = 1 / 60, H = {}, Z = {}, got = []; let n = 0, tries = 0, held = 0, best = null;
for (const [who, x1] of [[0, 318.2], [0, 330], [0, 342], [0, 354], [0, 366], [0, 370.1], [0, 374], [0, 377.6], [1, 345], [1, 377.6]]) {
  const s = fresh(); run(s, (s) => s.lems[who] && walks(s.lems[who], 400, 4) && s.lems[who].x >= x1); if (!tap(s, who, 'build')) { console.log('no first stair', who, x1); continue; } let f = 0, sample = 0;
  while (s.time < 70 && !s.over && !s.stuck) {
    if (f++ % nth === 0) for (const b of s.lems) {
      if (!b.alive || b.state !== 'walk') continue; const c = clone(s), z = zone(c, c.lems[b.id]).replace(/ on a stair/, ' on a stair'); if (!tap(c, b.id, 'build')) { drop(c); continue; }
      n++; run(c, (c) => (c.stuck && c.time > s.time + 30) || c.lost > 9, s.time + 110); const alive = c.lems.filter((q) => q.alive).length; H[c.home] = (H[c.home] ?? 0) + 1; if (!best || c.home > best.home) best = {home: c.home, who, x1, t: +s.time.toFixed(2), at: place(b)};
      const k = z.replace(/ [<>].*/, ''); (Z[k] ??= {max: 0, alive: 0, n: 0}); Z[k].n++; Z[k].max = Math.max(Z[k].max, c.home); Z[k].alive = Math.max(Z[k].alive, alive + c.home);
      if (alive >= 8 && c.home === 0) { held++; if (sample++ % 12 === 0) { let g = 0; const t0 = c.time; while (c.time < t0 + 30) { if (g++ % 6 === 0) for (const o of c.lems) for (const job of ['tunnel', 'dig']) { if (!o.alive || (job === 'dig' && o.y < 345 && o.x > 88 && o.x < 144)) continue; tries++; const d = clone(c); if (tap(d, o.id, job)) { const back = job; run(d, null, d.time + 40); got.push(`${job} at ${place(o)} home ${d.home}, left ${d.counts[back]}`); } drop(d); } R.step(c, dt); } } }
      drop(c);
    }
    R.step(s, dt);
  } drop(s);
}
console.log(`second Builds taken ${n}: home`, JSON.stringify(H), ' best', JSON.stringify(best)); for (const k of Object.keys(Z).sort()) console.log('  ', k.padEnd(40), 'n', Z[k].n, ' most home', Z[k].max, ' most alive', Z[k].alive);
console.log(`plays with eight or more alive and none home: ${held}; Tunnel and Dig tried there ${tries} times, taken ${got.length}`); for (const g of got.slice(0, 8)) console.log('   ', g);
