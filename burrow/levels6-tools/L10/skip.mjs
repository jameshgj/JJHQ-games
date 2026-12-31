// no Guard at all: the second Build given to the k-th lemming coming back, at x (walking left). How many get home?
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
for (let k = 1; k <= 3; k++) {
  const out = [];
  const ng = play(L, {skip: ['guard'], end: 100}); const T = ng.info.turns[k - 1];
  for (let gx = Math.floor(T.x); gx >= 56; gx -= 7) {
    let done = false;
    const r = play(L, {skip: ['guard'], end: 250, extra: (s, info) => {
      if (done || info.turns.length < k) return;
      const b = s.lems.find((l) => l.id === info.turns[k - 1].id);
      if (b && b.alive && b.state === 'walk' && b.dir < 0 && b.x <= gx) { done = R.give(s, b, 'build') ? 'ok' : 'no'; }
    }});
    out.push(gx + ':' + (done === 'ok' ? r.s.home : done || '-'));
  }
  console.log('Build (no Guard) on returner ' + k + ': ' + out.join(' '));
}
