// trace.mjs <dir> <x> [guardAt|null] : one Slant at x, then carryOn(), printing every job, stop and where everybody is every 4 s
import {R, fresh, carryOn, end, F, Y0} from './lib17.mjs';
const [d, X, g = 'entry'] = process.argv.slice(2), dir = +d, x = +X, s = fresh(); let tried = null;
const say = s.emit; s.emit = (t, e) => { say(t, e); if (t === 'say') console.log('   ', s.time.toFixed(2), s.say); };
for (; s.time < 60 && tried === null;) {
  if (dir < 0 && s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.state === 'walk' && b.dir > 0 && b.y === Y0 && b.x > 222); if (b) R.give(s, b, 'guard'); }
  const b = s.lems.find((b) => b.alive && b.state === 'walk' && b.dir === dir && (dir > 0 ? b.x >= x && b.id === 0 : b.x <= x));
  if (b) { const at = b.x; tried = R.give(s, b, 'slant') ? 'taken' : s.refusal.text; console.log('slant', at.toFixed(2), b.y, tried); }
  R.step(s, F);
}
let n = s.time; carryOn(s, {guardAt: dir > 0 ? (g === 'null' ? null : g) : null, onStep: (s) => { if (s.time >= n) { n += 4; console.log(s.time.toFixed(0), s.lems.filter((b) => b.alive).map((b) => b.id + (b.state === 'walk' ? '' : b.state) + ' ' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? '>' : '<')).join('  ')); } } });
console.log(end(s), JSON.stringify(s.counts), s.log.join('; '));
