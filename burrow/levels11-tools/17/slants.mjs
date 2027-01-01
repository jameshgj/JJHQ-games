// every Slant: a guard on the first one at x 214, then the Slant to the first walker that reaches each place, then carryOn().
// usage: slants.mjs [step] [dir] [from] [to]
import {R, fresh, carryOn, end, F, Y0, W} from './lib17.mjs';
const step = +(process.argv[2] || 1), only = process.argv[3], rows = [];
for (const dir of [1, -1]) {
  if (only && +only !== dir) continue;
  const from = +(process.argv[4] ?? 76), to = +(process.argv[5] ?? 330);
  for (let x = from; x <= to; x = +(x + step).toFixed(3)) {
    const s = fresh(); let r = null, at = null;
    for (; s.time < 40 && r === null;) {
      if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
      const b = s.lems.find((b) => b.alive && b.state === 'walk' && !(b.land > 0) && !(b.turn > 0) && b.dir === dir && Math.abs(b.y - Y0) < 3 && b.x >= x && b.x < x + Math.max(step, .9) && (b.id > 0 || b.x > 214));
      if (b) { at = b.x; r = R.give(s, b, 'slant') ? 'taken' : s.refusal.text; }
      R.step(s, F);
    }
    if (r === null) continue;
    if (r === 'taken') { carryOn(s); r = 'home ' + s.home + ' lost ' + s.lost + (s.stuck ? ' STUCK' : '') + ' | ' + (s.log[0] || '').replace(/@.*/, ''); }
    rows.push([dir, at, r]);
  }
}
let l = null; const out = () => l && console.log(l.d > 0 ? 'right' : 'left ', l.a.toFixed(1) + '..' + l.b.toFixed(1), '(' + l.n + ')', l.r);
for (const [d, x, r] of rows) { if (l && l.d === d && l.r === r) { l.b = x; l.n++; } else { out(); l = {d, a: x, b: x, r, n: 1}; } }
out();
