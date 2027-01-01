// A player who is slow: carryOn() with every tap `react` seconds after its first chance, for several slopes of both kinds.
import {R, fresh, carryOn, end, F, Y0} from './lib17.mjs';
for (const react of [0, .3, .6, 1, 1.5, 2, 2.5, 3]) {
  const out = [];
  for (const [dir, x] of [[1, 84], [1, 100], [1, 120], [1, 140], [-1, 150], [-1, 130], [-1, 110], [-1, 90]]) {
    const s = fresh(); let done = false;
    for (; s.time < 60 && !done;) {
      if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 200 + react * 22); if (b) R.give(s, b, 'guard'); }
      const b = s.time > 9 + react && s.lems.find((b) => b.alive && b.state === 'walk' && b.dir === dir && Math.abs(b.y - Y0) < 3 && Math.abs(b.x - x) < 1);
      if (b) done = R.give(s, b, 'slant');
      R.step(s, F);
    }
    carryOn(s, {react}); out.push((dir > 0 ? '>' : '<') + x + ': ' + s.home + (s.stuck ? 'S' : ''));
  }
  console.log('react ' + react + ' s   ' + out.join('  '));
}
