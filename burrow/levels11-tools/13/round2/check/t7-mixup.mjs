// With the Guard at gx and no Build yet: for a walker going left in the sensible zone (x 214 to guard-10), how often is one going RIGHT within 15 units
// (12 px on a phone 390 wide, the page's own allowance) - and where? First 14 s after the Guard, and 14 to 30 s.
import {play} from './lib.mjs';
for (const gx of [300, 370]) {
  const c = {}; const add = (k, hit) => { c[k] ??= [0, 0]; c[k][0]++; if (hit) c[k][1]++; };
  let gt = null;
  play([{job: 'guard', id: 0, x: gx, dir: 1}], {until: 42, stopStuck: false, onStep: (s) => {
    const g = s.lems.find((b) => b.state === 'guard'); if (!g) return; gt ??= s.time; const age = s.time - gt; if (age > 30) return;
    for (const b of s.lems) if (b.state === 'walk' && b.dir < 0 && b.x >= 214 && b.x <= gx - 10) {
      const hit = s.lems.some((o) => o !== b && o.state === 'walk' && o.dir > 0 && Math.abs(o.x - b.x) <= 15);
      add(`${age < 14 ? 'first 14 s' : '14 to 30 s'}, ${b.x < 250 ? 'left of the burrow' : 'between burrow and Guard'}`, hit); }
  }});
  console.log(`guard ${gx}: ` + Object.entries(c).map(([k, [n, h]]) => `${k}: ${(100 * h / n).toFixed(0)}% of the time`).join(' | '));
}
