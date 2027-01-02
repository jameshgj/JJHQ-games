// the level's demo.js and the able player of lib15 at four frame times. usage: node official/demo4.mjs
import {R, level, cells, DIR, play} from '../lib15.mjs';
const script = (await import(DIR + '/demo.js')).default;
for (const n of [20, 30, 47, 60]) { const s = R.createGame(level, cells), used = new Set();
  while (!s.over && s.time < 200) { script.forEach((a, i) => { if (used.has(i)) return; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) used.add(i); }); R.step(s, 1 / n); }
  const r = play({dt: 1 / n});
  console.log('dt 1/' + n + ': demo.js home ' + s.home + ' lost ' + s.lost + ' at ' + s.time.toFixed(1) + ' s, taps ' + used.size + '/' + script.length + '; able player home ' + r.home + ' lost ' + r.lost); }
