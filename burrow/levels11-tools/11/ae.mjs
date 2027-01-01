import {play, top, SL, level, walkerAt} from './lib.mjs';
// b. no taps
let r = play([], {autoRelease: false});
console.log('b. no taps: first lemming out at', level.spawn.first, 's; first death at', r.deaths[0].t, 's; deaths', r.deaths.length, 'last', r.deaths.at(-1).t);
// c. guard on the k-th lemming (0 first), given when it has walked to x = X going right
for (let k = 0; k < 4; k++) {
  const by = new Map(); let latest = 0;
  for (let X = 171; X <= 379; X++) {
    const g = {job: 'guard', when: (b) => b.id === k && top(b) && b.dir > 0 && b.x >= X};
    r = play([g, {job: 'slant', when: SL}]);
    const l = r.log.find((e) => e.i === 0);
    const key = l ? r.home + ' home' : 'guard never given';
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(X);
    if (l && l.t > latest && r.home >= 8) latest = l.t;
  }
  console.log('c. guard on lemming', k + 1, [...by].map(([h, xs]) => h + ': x ' + xs[0] + '-' + xs.at(-1) + ' (' + xs.length + ')').join('; '), '| latest good tap', latest, 's, i.e.', (latest - level.spawn.first).toFixed(1), 's after the first is out');
}
