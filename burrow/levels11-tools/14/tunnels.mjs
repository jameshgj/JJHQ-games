// EVERY TUNNEL, on every walker at every 3rd frame, in three stretches of the solution: before the stair, with the stair and the
// band still held, and with the band coming down. Taken ones are played out. usage: node tunnels.mjs
import {R, F, clone, fresh, auto, play, verdict, below} from './lib.mjs';
for (const [name, o, from, to] of [['before the stair', {bx: null, hold: true}, 0, 45], ['stair up, band held', {tn: false, hold: true}, 30, 60], ['stair up, band coming down', {tn: false}, 30, 75]]) {
  const s = fresh(), T = {}; let k = 0;
  while (s.time < to && !s.over) {
    auto(s, o);
    if (s.time >= from && k % 3 === 0) for (const b of s.lems) {
      if (!b.alive || b.state !== 'walk') continue;
      const where = (below(b) ? (b.y < 556 && b.x < 281 ? 'over the cave floor' : b.x < 281 ? 'cave floor' : 'scree or stair') : 'run') + (b.dir > 0 ? ' right' : ' left');
      const c = clone(s); let r;
      if (!R.give(c, c.lems[b.id], 'tunnel')) r = 'refused: ' + c.refusal.text;
      else { c.did.tunnel = true; play(c, {}, 220); r = 'TAKEN: ' + verdict(c); }
      const u = T[where + ' | ' + r] ??= {n: 0, x0: 999, x1: 0}; u.n++; u.x0 = Math.min(u.x0, b.x); u.x1 = Math.max(u.x1, b.x);
    }
    R.step(s, F); k++;
  }
  console.log(name); for (const [q, u] of Object.entries(T)) console.log('  ' + q + '  n ' + u.n + '  x ' + u.x0.toFixed(0) + '..' + u.x1.toFixed(0));
}
