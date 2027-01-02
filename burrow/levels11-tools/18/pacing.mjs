import {R, level, cells, T, F, L, FT} from './lib.mjs';
import {open} from './build2.mjs';
const s = R.createGame(level, cells), done = new Set(); let last = null, out = [], b = null;
while (s.time < 90) {
  open.forEach((a, i) => { if (done.has(i)) return; const l = s.lems.find((q) => q.alive && a.when(q, s)); if (l && R.give(s, l, a.job)) done.add(i); });
  R.step(s, FT);
  b = s.lems.find((l) => l.glide && l.x < 235 && l.y > T + 40 && l.state === 'walk');
  if (b && last !== null && b.dir !== last) out.push(s.time.toFixed(1) + 's x' + b.x.toFixed(1) + ' y' + b.y + (b.dir > 0 ? ' now right' : ' now left'));
  if (b) last = b.dir;
}
console.log(out.join(' | '), '; stuck', s.stuck);
