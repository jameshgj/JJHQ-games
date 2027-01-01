// One wrong-way Build (to a right-walker at xw), then the good game with the two Builds left. Guard at 300 and at 360. Home count for each xw.
import {play, brief} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const back = {job: 'release', pick: (s) => (s.spawned === 10 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
for (const gx of [300, 360]) { const row = [];
  for (let xw = 72; xw < gx - 9; xw += 6) {
    const r = play([{job: 'guard', id: 0, x: gx, dir: 1}, {job: 'build', pick: near(xw, 520, 520, 0.6, 1)}, {job: 'build', pick: idle((s) => near(250, 500, 520)(s) ?? near(246, 500, 520)(s))}, {job: 'build', pick: idle(near(132, 400, 492))}, back], {until: 170});
    row.push(`${xw}:${r.home}${r.lost ? '(-' + r.lost + ')' : ''}${r.given.some((g) => !g.ok) ? '!' : ''}${r.given.length < 5 ? '?' : ''}`);
  } console.log(`guard ${gx}, wrong-way Build at x -> home: ` + row.join(' ')); }
// the good game at other frame rates
for (const dt of [1 / 240, 1 / 120, 1 / 60, 1 / 50, 1 / 30, 0.05]) { const r = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(250, 520, 520, 1.3)}, {job: 'build', pick: idle(near(134, 400, 490, 1.3))}, back], {dt}); console.log(`good game at ${(1 / dt).toFixed(0)} frames a second: ${brief(r)}`); }
