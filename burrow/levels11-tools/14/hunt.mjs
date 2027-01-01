// random plays with releases: usage node hunt.mjs N seed variant...   variant: full|glide|build|tunnel|guard (the one taken out)
import {R, F, fresh, onRun, below, lip} from './lib.mjs';
const [N, seed, ...variants] = process.argv.slice(2);
const sol = {
  glide: (b) => onRun(b) && b.x > 150,
  guard: (b) => onRun(b) && b.dir > 0 && b.x >= 240 && b.x < 280,
  build: (b) => b.state === 'walk' && below(b) && b.dir < 0 && b.x <= 352 && b.x > 300,
  tunnel: (b) => b.state === 'walk' && below(b) && b.y > 540 && b.dir < 0 && b.x < 250 && b.x > 154
};
for (const v of variants) {
  let r = R.createRandom(+seed + variants.indexOf(v) * 7919 + v.length * 131); const rnd = typeof r === 'function' ? r : () => r.next();
  let best = 0, wins = 0, bestEx = null; const sets = {}, homes = Array(11).fill(0);
  for (let n = 0; n < +N; n++) {
    const s = fresh(); if (v !== 'full') s.counts[v] = 0;
    const moves = [];
    for (const job of ['glide', 'guard', 'guard', 'build', 'tunnel']) {
      if (!s.counts[job] || rnd() < 0.12) continue;
      const here = rnd() < 0.5;
      moves.push({job, here, t: here ? (rnd() < 0.6 ? 0 : rnd() * 50) : rnd() * 70, skip: here && rnd() < 0.3 ? 1 + (rnd() * 4 | 0) : 0, last: -1});
    }
    const used = [], guards = new Map(); let freed = 0;
    while (!s.over && s.time < 240) {
      if (s.hopeless && s.home + s.lems.filter((b) => b.alive).length + s.level.total - s.spawned <= best) break;   // cannot beat the best so far, nor win
      for (const m of moves) {
        if (m.done || s.time < m.t) continue;
        let b = null;
        if (m.here) { for (const l of s.lems) if (l.alive && sol[m.job](l)) { if (m.skip > 0) { if (l.id !== m.last) { m.skip--; m.last = l.id; } continue; } if (l.id === m.last) continue; b = l; break; } }
        else { const c = s.lems.filter((l) => l.alive && (l.state === 'walk' || (m.job === 'glide' && l.state !== 'exit'))); if (c.length) b = c[rnd() * c.length | 0]; }
        if (b && R.give(s, b, m.job)) {
          m.done = true; used.push({job: m.job, id: b.id, x: Math.round(b.x), y: Math.round(b.y), t: +s.time.toFixed(2)});
          if (m.job === 'guard') { const k = rnd(); guards.set(b.id, k < 0.25 ? {at: 1e9} : k < 0.65 ? {at: s.time + rnd() * (rnd() < 0.5 ? 10 : 60)} : {built: rnd() * 6}); }
        } else if (b && !m.here) m.t = s.time + 1;
      }
      for (const [id, g] of guards) {
        const b = s.lems[id];
        if (g.built !== undefined && g.at === undefined && used.some((u) => u.job === 'build') && !s.lems.some((l) => l.alive && l.state === 'build')) g.at = s.time + g.built;
        if (g.at !== undefined && s.time >= g.at && b.state === 'guard' && R.release(s, b)) { used.push({job: 'release', id, t: +s.time.toFixed(2)}); guards.delete(id); }
      }
      R.step(s, F);
      if (s.stuck) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (moves.some((m) => !m.done && m.t > s.time)) continue; if (!g.length || freed > 2) break; freed++; for (const b of g) if (R.release(s, b)) { used.push({job: 'release', id: b.id, t: +s.time.toFixed(2)}); guards.delete(b.id); } }
    }
    if (n % 2000 === 1999) console.error(v, n + 1, "best", best, "wins", wins);
    homes[s.home]++;
    if (s.home > best) { best = s.home; bestEx = used; }
    if (s.home >= 8) { wins++; const k = used.map((u) => u.job).sort().join('+'); const g = sets[k] ??= {n: 0, best: 0, ex: used}; g.n++; if (s.home > g.best) { g.best = s.home; g.ex = used; } }
  }
  console.log(JSON.stringify({variant: v, plays: +N, best, wins, homes, bestEx}));
  console.log(JSON.stringify({variant: v, sets}));
}
