// trial: the level's one Build given to lemming k at every 3rd frame of its walk on the top floor, NO Guard, rest of the demo played: most home.
import {load, play, R} from '../lib.mjs';
const L = await load(process.argv[2]);
let best = 0, bestAt = '', n = 0;
for (let k = 0; k < 10; k++) for (let f = 0; f < 400; f += 3) {
  const t = 0.6 + 0.9 * k + f / 30; let done = false;
  const r = play(L, {skip: ['build', 'guard'], end: 250, extra: (s) => { if (done || s.time < t) return; const b = s.lems.find((l) => l.id === k); if (!b || !b.alive || b.state !== 'walk' || Math.abs(b.y - 300) > 40) { done = 'x'; return; } done = R.give(s, b, 'build') ? 'ok' : 'no'; if (done === 'no') done = false; }});
  if (done === 'ok') { n++; if (r.s.home > best) { best = r.s.home; bestAt = 'lemming ' + k + ' t ' + t.toFixed(2); } }
}
console.log('plays with the Build taken:', n, '; most home with no Guard:', best, bestAt);
