// EVERY BUILD of the scout, and every Tunnel from the ledge: at every frame of `laps` seconds in each place, with the demo before and
// after. usage: node builds.mjs [dt] [seconds]
import {R, G, F, at, way, fresh, clone, demo, play, runs, verdict, room} from './lib20.mjs';
const dt = Number(process.argv[2] || F), laps = Number(process.argv[3] || 16);
for (const [key, job, held, where] of [['build', 'build', ['build', 'build2'], 'scout'], ['tunnel', 'tunnel', ['tunnel'], 'ledge'], ['build2', 'build', ['build2'], 'shaft']]) {
  const s = fresh(); while (!(s.lems[0] && room(s.lems[0]) === where && s.lems[0].state === 'walk')) { demo(s, key === 'build2' && !s.sent.tunnel ? [] : held); if (key === 'build2' && s.sent.tunnel) s.sent.build = s.sent.build ?? 1; R.step(s, dt); }
  const t0 = s.time, A = [], B = []; let n = 0;
  while (s.time < t0 + laps) {
    const b = s.lems[0];
    if (b.state === 'walk') {
      const c = clone(s), row = {x: +at(b).toFixed(1), t: +s.time.toFixed(2)};
      if (!R.give(c, c.lems[0], job)) row.k = 'refused: ' + c.refusal.text;
      else { c.sent[key] = 1; n++; play(c, {dt}); const left = c.lems.filter((l) => l.alive); if (left.length && left.length < 4) console.log('    left behind after x', row.x, ':', left.map((l) => '#' + l.id + ' ' + l.state + ' ' + room(l) + ' ' + at(l).toFixed(0) + ',' + l.y.toFixed(0)).join('; ')); row.k = verdict(c) + (c.longest > 174 ? ' FALL ' + c.longest.toFixed(0) : ''); row.fall = c.longest; }
      (way(b) > 0 ? A : B).push(row);
    }
    demo(s, held); R.step(s, dt);
  }
  console.log(key + ': ' + n + ' played out');
  for (const [name, rows] of [['going away', A], ['coming back', B]]) for (const r of runs(rows.sort((p, q) => p.x - q.x), 2)) console.log('  ' + name.padEnd(12) + ' ' + (r.x0 + ' .. ' + r.x1).padEnd(16) + ' (' + r.n + ') ' + r.k);
  const f = [...A, ...B].filter((r) => r.fall).map((r) => r.fall); if (f.length) console.log('  longest fall survived:', Math.min(...f).toFixed(0), 'to', Math.max(...f).toFixed(0));
}
