// fall3.mjs: the longest fall anyone survives, and any loss, for a Build at every 0.5 of the slope where it is accepted. FPS=..
import {R, level, cells, T, F, A, B, L, S, FT} from './lib.mjs';
import {open, close} from './build2.mjs';
let worst = [0], n = 0, bad = 0;
for (let gx = 30; gx <= 148; gx += +process.env.STEP || 0.5) {
  const s = R.createGame(level, cells), done = new Set(); let top = [0];
  s.emit = (type, d) => { if (type === 'landed' && !d.lem.glide && d.drop > top[0]) top = [+d.drop.toFixed(1), Math.round(d.lem.x), Math.round(d.lem.y), d.lem.id]; };
  const acts = [...open, {job: 'build', when: (b) => b.glide && b.state === 'walk' && b.x < 170 && b.y > T + 40 && b.y <= F && b.dir > 0 && b.x >= gx && b.x < gx + 1.5}, ...close];
  while (!s.over && s.time < 200) { acts.forEach((a, i) => { if (done.has(i)) return; const l = s.lems.find((q) => q.alive && q.state !== 'dead' && (!a.release || q.state === 'guard') && a.when(q, s)); if (l && (a.release ? R.release(s, l) : R.give(s, l, a.job))) done.add(i); }); R.step(s, FT); }
  if (!done.has(4)) continue; n++; if (s.home < 10) { bad++; console.log('build at', gx, 'home', s.home, 'lost', s.lost); } if (top[0] > worst[0]) worst = [...top, 'build at ' + gx];
}
console.log('FPS', Math.round(1 / FT), n, 'Builds,', bad, 'without ten home; longest fall survived', worst.join(' '));
