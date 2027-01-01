// every Slant in the slot and on the ledge: walker 0 (right) or a band turned at the shore (left), each place, then carryOn().
import {R, fresh, carryOn, end, F, Y0, YE, S} from './lib17.mjs';
const step = +(process.argv[2] || 2), rows = [];
for (const dir of [1, -1]) for (let x = dir > 0 ? +(process.argv[3] || 59) : +(process.argv[4] || 236); dir > 0 ? x < +(process.argv[5] || 236) : x > +(process.argv[6] || 100); x = +(x + dir * step).toFixed(3)) {
  const s = fresh(); let tried = null;
  for (; s.time < 60 && tried === null;) {
    if (dir < 0 && s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.state === 'walk' && b.dir > 0 && b.y === Y0 && b.x > 222); if (b) R.give(s, b, 'guard'); }
    const b = s.lems.find((b) => b.alive && b.state === 'walk' && b.dir === dir && (dir > 0 ? b.x >= x : b.x <= x) && (dir > 0 ? b.id === 0 : true));
    if (b) { const at = b.x; tried = R.give(s, b, 'slant') ? 'taken' : s.refusal.text; if (tried === 'taken') { s.at = at; } }
    R.step(s, F);
  }
  let r = tried;
  if (tried === 'taken') { carryOn(s, {guardAt: dir > 0 ? 'entry' : null}); r = end(s) + ' | ' + s.log.slice(0, 2).join('; '); }
  if (r) rows.push([dir, x, r]);
}
let last = null;
for (const [d, x, r] of rows) { const k = d + r.replace(/ t [\d.]+/, '').replace(/stop.*/, ''); if (last && last.k === k) { last.x1 = x; last.r1 = r; } else { if (last) console.log(last.d > 0 ? 'right' : 'left ', last.x0 + '..' + last.x1, last.r); last = {d, x0: x, x1: x, r, k}; } }
console.log(last.d > 0 ? 'right' : 'left ', last.x0 + '..' + last.x1, last.r);
