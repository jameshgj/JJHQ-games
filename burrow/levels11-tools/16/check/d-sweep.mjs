// Part d: one EXTRA tap (every job, every lemming, every 0.25 s of a good game), then my player goes on. node d-sweep.mjs <base 0|1|2> <step s>
import {newGame, act, tick, clone, place} from './lib.mjs'; import {carryOn} from './player.mjs'; import {best} from './answers.mjs'; import {writeFileSync} from 'fs';
const base = +(process.argv[2] ?? 0), every = +(process.argv[3] ?? 0.25), opt = [{}, {guard: false}, {buildX: 320, guardX: 90}][base];
const plan = (() => { const s = newGame(); carryOn(s, opt); return s.replay; })();
const s = newGame(), rows = []; let k = 0, games = 0, drop = 0, deaths = 0; const t0 = Date.now();
while (!s.over) {
  if (s.n % Math.round(every * 60) === 0) for (const b of s.lems) if (b.alive) for (const job of ['guard', 'tunnel', 'build', 'release']) {
    if (job !== 'release' && !s.counts[job]) continue; if (job === 'release' && b.state !== 'guard') continue;
    const c = clone(s); if (!act(c, b.id, job)) continue; const r = best(c, 10); games += r.i + 1; drop = Math.max(drop, r.s.info.maxDrop); deaths += r.s.info.deaths;
    rows.push({t: +s.time.toFixed(2), n: s.n, id: b.id, job, x: +b.x.toFixed(1), y: +b.y.toFixed(1), dir: b.dir, place: place(b), home: r.s.home, temper: r.i, time: +r.s.time.toFixed(0), left: `G${r.s.counts.guard}T${r.s.counts.tunnel}B${r.s.counts.build}`}); }
  while (k < plan.length && plan[k][0] <= s.n) { act(s, plan[k][1], plan[k][2]); k++; }
  tick(s); if (s.n % 600 === 0) console.error(base, s.time.toFixed(0), 's', rows.length, 'taps', games, 'games', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
writeFileSync(`out-sweep${base}.json`, JSON.stringify(rows));
const g = {}; for (const r of rows) { const key = `${r.job} | ${r.place} ${r.dir > 0 ? '>' : '<'}`; (g[key] ??= []).push(r); }
console.log(`base ${base}: ${rows.length} accepted extra taps, ${games} games, deaths ${deaths}, longest drop ${drop.toFixed(0)}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
const h = {}; for (const r of rows) h[r.home] = (h[r.home] ?? 0) + 1; console.log('home: taps', JSON.stringify(h));
for (const [key, v] of Object.entries(g)) { const lo = Math.min(...v.map((r) => r.home)); if (lo < 10) console.log(key, v.length, 'taps, worst', lo, 'home; below 8:', v.filter((r) => r.home < 8).length, 'e.g.', JSON.stringify(v.find((r) => r.home === lo))); }
