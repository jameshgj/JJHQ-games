// item 2: the solver's own search again (same seed, same sims), but EVERY winning run is kept and replayed: where was each Build begun?
import {level, cells, R, up} from './lib.mjs';
import {search, jobSet} from './search_hook.mjs';
const seed = +process.argv[2];
const found = search(level, cells, 8000, R.createRandom(seed * 7919 + 5), 120);
const sum = {}, noStair = [], ex = {};
for (const p of globalThis.WINS) {
  const s = R.createGame(level, cells), was = new Set(), ups = []; let i = 0;
  for (let k = 0; !s.over && s.time < 120; k++) {
    while (i < p.length && p[i].k <= k) { const a = p[i++]; R.give(s, s.lems[a.id], a.job); }
    R.step(s, 1 / 30);
    for (const b of s.lems) { if (b.state === 'build' && !was.has(b.id)) { was.add(b.id); ups.push(+up(b).toFixed(0)); } else if (b.state !== 'build') was.delete(b.id); }
    if (ups.length === p.filter((a) => a.job === 'build').length && i === p.length) break;
  }
  const key = jobSet(p) + ' | builds begun on a stair: ' + ups.filter((u) => u >= 1).length;
  sum[key] = (sum[key] || 0) + 1; ex[key] ||= {ups, plan: p.map((a) => `${a.job}#${a.id}@${(a.k / 30).toFixed(1)}`).join(' ')};
}
console.log('seed', seed, 'sims', found.sims, 'winning runs', found.winningRuns);
for (const k in sum) console.log(k, ':', sum[k], 'e.g.', ex[k].plan, 'heights', ex[k].ups.join(','));
