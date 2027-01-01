// The one Guard let go at every second of the good game (Guard x 300, Builds x 250 and x 134): how many come home?
import {play, showTaps, brief} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const row = [];
for (let T = 4; T <= 46; T += 2) {
  let rel = false;
  const r = play([{job: 'guard', id: 0, x: 300, dir: 1, seq: false}, {job: 'build', seq: false, pick: near(250, 520, 520)},
    {job: 'build', seq: false, pick: (s) => s.lems.some((o) => o.state === 'build') || s.counts.build > 2 ? null : near(134, 400, 490)(s)},
    {job: 'release', seq: false, pick: (s) => s.time >= T ? s.lems.find((b) => b.alive && b.state === 'guard') : null}], {until: 130, stopStuck: true});
  row.push(`${T}s:${r.home}/${r.lost}`);
}
console.log('guard let go at T: home/lost  ' + row.join('  '));
// a wrong-way Build at the sensible place, then the good game with what is left
for (const [gx, wx] of [[300, 250], [300, 285], [350, 250], [320, 275]]) {
  const r = play([{job: 'guard', id: 0, x: gx, dir: 1}, {job: 'build', pick: near(wx, 520, 520, 0.6, 1)}, {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(244, 500, 520)(s)},
    {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(128, 400, 490)(s)},
    {job: 'release', pick: (s) => (s.spawned === 10 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)}], {until: 160});
  console.log(`\nGuard ${gx}, wrong-way Build at x ${wx}, then the good game: ${brief(r)}\n    ${showTaps(r)}\n    lost: ` + r.events.filter((e) => e.type === 'lost').map((e) => `${e.t}s x ${e.x}`).join(', '));
}
