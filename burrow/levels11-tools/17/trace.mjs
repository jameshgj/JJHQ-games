// trace.mjs <dir> <x> [every s]: guard at 214, one Slant at x, then carryOn(), with every line of words and where everybody is
import {R, fresh, carryOn, end, F, Y0} from './lib17.mjs';
const [d, X, ev = '5'] = process.argv.slice(2), dir = +d, x = +X, s = fresh(); let ok = false, last = '';
const e0 = s.emit; s.emit = (t, e) => { e0(t, e); if (t === 'say' && s.say !== last) { last = s.say; console.log('   ', s.time.toFixed(1), s.say); } };
for (; s.time < 60 && !ok;) {
  if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
  const b = s.lems.find((b) => b.alive && b.state === 'walk' && !(b.land > 0) && !(b.turn > 0) && b.dir === dir && Math.abs(b.y - Y0) < 3 && b.x >= x && b.x < x + .9 && (b.id > 0 || b.x > 214));
  if (b) { ok = R.give(s, b, 'slant'); console.log('   ', s.time.toFixed(1), 'slant', b.id, b.x.toFixed(2), ok ? 'taken' : s.refusal.text); if (!ok) break; }
  R.step(s, F);
}
let n = s.time; carryOn(s, {onStep: (s) => { if (s.time >= n) { n += +ev; console.log(s.time.toFixed(0), s.lems.filter((b) => b.alive).map((b) => b.id + (b.state === 'walk' ? '' : b.state[0].toUpperCase()) + ' ' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? '>' : '<')).join(' ')); } } });
console.log(end(s), JSON.stringify(s.counts));
