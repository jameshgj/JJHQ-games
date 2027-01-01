// EVERY BUILD: after the glider to #0 and the guard to #1, the scout is given the Build at every frame of two laps of the floor
// below; and every walker up on the run at every 2nd frame. What happens to each? usage: node builds.mjs [dt]
import {R, F, clone, fresh, auto, play, verdict, runs, below} from './lib.mjs';
const dt = Number(process.argv[2] || F);
const s = fresh(); const rowsL = [], rowsR = [], up = {}; let landed = null, n = 0, k = 0;
while (s.time < 48) {
  auto(s, {bx: null, hold: true});
  for (const b of s.lems) {
    if (!b.alive || b.state !== 'walk') continue;
    if (below(b)) {
      landed ??= s.time; const c = clone(s), g = c.lems[b.id];
      const at = {x: +b.x.toFixed(1), y: b.y, t: +s.time.toFixed(2)};
      if (!R.give(c, g, 'build')) { (b.dir < 0 ? rowsL : rowsR).push({...at, k: 'refused: ' + c.refusal.text}); continue; }
      c.did.build = true; play(c, {}, 200, dt); n++;
      (b.dir < 0 ? rowsL : rowsR).push({...at, k: 'taken: ' + verdict(c) + ' longest fall ' + (c.longest > 174 ? 'OVER 174' : 'ok'), fall: c.longest});
    } else if (k % 2 === 0) {
      const c = clone(s), ok = R.give(c, c.lems[b.id], 'build');
      const key = (b.dir > 0 ? 'right ' : 'left  ') + (ok ? 'TAKEN' : 'refused: ' + c.refusal.text);
      const u = up[key] ??= {n: 0, x0: 999, x1: 0}; u.n++; u.x0 = Math.min(u.x0, b.x); u.x1 = Math.max(u.x1, b.x);
    }
  }
  R.step(s, dt); k++;
}
console.log('the scout lands at', landed?.toFixed(2), 's; builds played out:', n);
for (const [name, rows] of [['going right', rowsR], ['going left', rowsL]]) {
  console.log(name);
  for (const r of runs(rows, 2.5)) console.log('  x ' + r.x0 + ' .. ' + r.x1 + '  t ' + r.t0 + '-' + r.t1 + '  (' + r.n + ')  ' + r.k);
}
const falls = [...rowsL, ...rowsR].filter((r) => r.fall).map((r) => r.fall);
if (falls.length) console.log('longest fall survived, over all taken builds:', Math.min(...falls).toFixed(1), 'to', Math.max(...falls).toFixed(1));
console.log('up on the run:'); for (const [k2, u] of Object.entries(up)) console.log('  ' + k2 + '  n ' + u.n + '  x ' + u.x0.toFixed(1) + '..' + u.x1.toFixed(1));
