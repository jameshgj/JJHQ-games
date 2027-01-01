import {R, play, once} from './lib.mjs';
const X = +process.argv[2], deep = +process.argv[3];
const walk = (b) => b.state === 'walk' && !b.aim, pit = (b) => walk(b) && b.y > 300 && b.y < 406 && b.x < 263;
const d = {}, t1 = {}, d2 = {}, t2 = {}; let t = '', nx = 26;
const log = (...a) => console.log(t, ...a);
play({skip: ['glide', 'dig', 'tunnel'], end: 75, log, extra: (s, i) => {
  t = s.time.toFixed(2);
  once('dig', (b) => b.id === 0 && walk(b) && b.x >= X, d, log)(s, i);
  if (s.time > 26) once('tunnel', (b) => pit(b) && b.dir > 0 && b.turn > 0, t1, log)(s, i);
  if (t1.ok) { const b = s.lems[t1.id]; if (!b.glide) R.give(s, b, 'glide');
    const first = s.lems.filter((l) => l !== b && pit(l)).sort((p, q) => q.x - p.x)[0];
    if (!d2.ok && first && first.x >= t1.x + 6.5 + deep && first.x < 257) { const ok = R.give(s, first, 'dig'); log('dig2', first.id, first.x.toFixed(1), first.y, first.dir, ok || s.refusal.text, first.aim ? 'aim ' + first.aim.x.toFixed(1) : ''); if (ok) Object.assign(d2, {ok: true}); } }
  if (s.time > nx) { nx += 2; log(s.lems.map((b) => b.id + b.state[0] + (b.dir > 0 ? '>' : '<') + b.x.toFixed(0) + ',' + b.y.toFixed(0)).join(' ')); }
}});
