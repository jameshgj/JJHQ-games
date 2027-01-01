// The second Build: who leads in the cellar, how close is the next one behind, and what if the tap picks the one behind?
// For each start of the first stair (every frame), Dig by the first back at x 116.
import {fresh, clone, drop, run, tap, walks, R, sum, where} from './lib.mjs';
import {finish, lead} from './grid_c.mjs';
const dt = 1 / 60; const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 318);
const rows = []; let f = 0;
const line = (s) => s.lems.filter((b) => b.state === 'walk' && b.y > 540 && b.y < 592 && b.dir < 0 && b.x > 270 && b.x < 380).sort((a, b) => a.x - b.x);
while (s.lems[0].state === 'walk') {
  if (f++ % 4 === 0) {
    const a = clone(s), x1 = a.lems[0].x; tap(a, 0, 'build');
    let dug = false; const row = {x1: +x1.toFixed(1)}; const at = [335, 320, 310, 300, 290, 280, 273]; let n = 0;
    while (a.time < 60 && n < at.length) {
      R.step(a, dt);
      if (!dug) { const b = a.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 116 && b.x > 100); if (b) dug = tap(a, b.id, 'dig'); }
      const L = line(a); if (L[0] && L[0].x <= at[n] && L[0].y > 560) {
        const d = L[1] ? L[1].x - L[0].x : 99, out = {lead: L[0].id, next: L[1]?.id, d: +d.toFixed(1), t: +a.time.toFixed(2)};
        const c = clone(a); tap(c, L[0].id, 'build'); finish(c); out.hl = c.home; drop(c);
        if (L[1]) { const c = clone(a); out.ok = tap(c, L[1].id, 'build'); finish(c); out.hn = c.home; drop(c); }
        row[at[n]] = out; n++;
      }
    }
    rows.push(row); drop(a);
  }
  R.step(s, dt);
}
console.log('x1 | at leader x: leader id, next id, distance behind, home if the leader gets it / home if the next gets it');
for (const r of rows) console.log(String(r.x1).padEnd(6), [335, 310, 290, 273].map((k) => r[k] ? `${k}: ${r[k].lead},${r[k].next} ${r[k].d} ${r[k].hl}/${r[k].hn}${r[k].ok ? '' : '(ref)'}` : `${k}: -`).join('  |  '));
