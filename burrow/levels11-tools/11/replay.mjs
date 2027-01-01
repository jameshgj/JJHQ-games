import {R, level, cells} from './lib.mjs';
const s = R.createGame(level, cells);
const plan = [[22, 0], [106, 1]];
for (let k = 0; !s.over && k < 2000; k++) {
  for (const [pk, id] of plan) if (k === pk) { const b = s.lems[id]; const ok = R.give(s, b, 'slant'); console.log('slant #' + id, (k / 30).toFixed(2), Math.round(b.x), Math.round(b.y), b.dir, ok); }
  R.step(s, 1 / 30);
  if (k % 150 === 0) console.log(k / 30, s.home, s.lost, s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state[0] + Math.round(b.x) + ',' + Math.round(b.y)).join(' '));
}
console.log(s.home, s.lost);
