// A Guard given right at the burrow (every frame from x 250.4 to 266), then one Build to a right-walker at every 2nd unit from 90 to guard-2.
// Who dies, with no further tap, until 70 s? More than one lost: the stair carries the band over or through the guard.
import {play} from './lib.mjs';
const near = (x, dir, w = 0.6) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y === 520 && Math.abs(b.x - x) < w) ?? null;
let worst = null; const line = [];
for (let f = 37; f <= 78; f += 2) {
  let gx = null, n = 0, one = 0; const many = [];
  for (let x = 90; x < 262; x += 2) {
    const r = play([{job: 'guard', id: 0, t: f / 60}, {job: 'build', pick: near(x, 1)}], {until: 70, stopStuck: false});
    gx = r.given[0].x; if (x > gx - 2) break; n++;
    if (r.lost === 1) one++; if (r.lost > 1) { many.push(`${r.given[1].x}:${r.lost}`); if (!worst || r.lost > worst.lost) worst = {lost: r.lost, given: r.given, ev: r.events.filter((e) => e.type === 'lost').map((e) => e.t + 's@' + e.x).join(' ')}; }
  }
  line.push(`guard at x ${gx} (${(f / 60).toFixed(2)} s): ${n} places, one lost at ${one}, more lost at ${many.length}${many.length ? ' -> x ' + many.join(', ') : ''}`);
}
console.log(line.join('\n')); console.log(JSON.stringify(worst));
