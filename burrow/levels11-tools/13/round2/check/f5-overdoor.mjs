// Three stairs in one line: can the third carry the band over the door (door at 36,452; it takes only feet within 12 of its height)?
import {play, showTaps, brief} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const back = {job: 'release', pick: (s) => (s.spawned === 10 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
const res = {}; const bad = []; let n = 0;
for (let x1 = 214; x1 <= 318; x1 += 4) for (const x2 of [x1 - 116, x1 - 90, 190, 170, 150]) {
  if (x2 > 196 || x2 < x1 - 121 || x2 > x1 - 4) continue;
  for (const x3 of [120, 105, 95, 88, 82, 78, 74]) {
    const r = play([{job: 'guard', id: 0, x: 345, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(x2, 400, 516)(s)},
      {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(x3, 400, 500)(s)}, back], {until: 170});
    n++;
    const k = `${r.home}/${r.lost}`; res[k] = (res[k] ?? 0) + 1;
    if (r.home < 10) bad.push({x1, x2, x3, home: r.home, lost: r.lost, given: r.given, r});
  }
}
console.log(n, 'games, home/lost:', JSON.stringify(res));
for (const b of bad.slice(0, 60)) console.log(`x1 ${b.x1} x2 ${b.x2} x3 ${b.x3}: home ${b.home} lost ${b.lost} | builds ` + b.given.slice(1).map((g) => `${g.x},${g.y}${g.ok ? '' : ' refused'}`).join(' ') + ' | left ' + b.r.state.lems.filter((l) => l.alive).slice(0, 4).map((l) => `#${l.id + 1}${l.state[0]}@${l.x.toFixed(0)},${l.y}`).join(' '));
