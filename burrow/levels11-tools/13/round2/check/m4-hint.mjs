// A player who does exactly what the level's hint says: first stair at x1, the next one "near the top of the first" (x2 = the last 40 units of that stair
// that a walker stands on). Then, seeing it fail, he starts again from the burrow (x 250) and continues at its top, with what is left. Guard x 300.
// Builds in the tray: 3 (as it is) and 4.
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const G = {job: 'guard', id: 0, x: 300, dir: 1};
const out = {};
for (const builds of [3, 4]) {
  const rows = [];
  for (let x1 = 100; x1 <= 284; x1 += 4) {
    let ok = 0, kept = 0, later = 0, n = 0;
    const end = Math.max(72, x1 - 124);                       // the far end of the first stair
    for (const d of [4, 12, 20, 28, 36]) {
      const x2 = end + d; if (x2 > x1 - 6) continue; n++;
      let t2 = null;
      const r = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: (s) => { const b = idle(near(x2, 400, 517))(s); if (b) t2 = s.time; return b; }}], {until: 110, jobs: {build: builds}});
      if (!r.given[2]) { n--; continue; }
      if (r.home >= 8) { ok++; continue; }
      if (!r.given[2].ok) kept++;
      // a fresh start from the burrow with what is left: Build on the floor at x 250 and one at its top
      const q = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x2, 400, 517))}, {job: 'build', pick: idle(near(250, 520, 520), t2 + 8)}, {job: 'build', pick: idle(near(134, 400, 486), t2 + 19)}], {until: 170, jobs: {build: builds}});
      if (q.home >= 8) later++;
    }
    rows.push({x1, n, ok, kept, later, dead: n - ok - later});
  }
  let g = null; const line = [];
  const k = (r) => r.ok === r.n ? 'second stair does it' : r.ok === 0 && r.dead === 0 ? 'second fails, a fresh start in the same game wins' : r.ok === 0 && r.later === 0 ? 'second fails, NO way back' : 'mixed';
  for (const r of rows) { if (!g || g.k !== k(r)) { g = {k: k(r), a: r.x1, b: r.x1, n: 0, ok: 0, kept: 0, later: 0, dead: 0}; line.push(g); } g.b = r.x1; for (const f of ['n', 'ok', 'kept', 'later', 'dead']) g[f] += r[f]; }
  console.log(`Builds ${builds}:`); for (const g of line) console.log(`  x1 ${g.a}..${g.b}: ${g.k} | tries ${g.n}: second wins ${g.ok}; refused and kept ${g.kept}; fresh start wins ${g.later}; no way back ${g.dead}`);
}
