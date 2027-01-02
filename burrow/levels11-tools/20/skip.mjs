// CAN THE IDEA BE SKIPPED? A search that starts from the real solution with one job taken out of the tray (or with a Guard given first,
// up in the run) and changes it at random, keeping what gets further: other lemmings, other moments, other jobs in its place.
// Sending a guard walking is one of its moves (tests/solve.mjs cannot do that). usage: node skip.mjs [plays per case] [seed] [case ...]
import {R, G, F, at, way, level, cells, script, room} from './lib20.mjs';
const N = Number(process.argv[2] || 4000), seed = Number(process.argv[3] || 1), only = process.argv.slice(4);
const JOBS = ['guard', 'dig', 'tunnel', 'slant', 'glide', 'build'];
function plan(pl, jobs, trace) {
  const s = R.createGame({...level, jobs}, cells), used = []; let next = 0, quiet = 0, best = 0;
  for (let k = 0; !s.over && !s.hopeless && s.time < 260; k++) {
    while (next < pl.length && pl[next].k <= k) { const a = pl[next++], b = s.lems[a.id]; if (b && (a.job === 'release' ? R.release(s, b) : R.give(s, b, a.job))) used.push({...a, k}); }
    R.step(s, F);
    if (trace && k % 15 === 0) for (const b of s.lems) if (b.alive && (b.state === 'walk' || b.state === 'guard')) trace.push([k, b.id, b.state === 'guard']);
    if (next >= pl.length) { if (s.stuck || s.guardsOnly) break; quiet = s.home > best ? 0 : quiet + 1; best = s.home; if (quiet > 45 * 30) break; }
  }
  const far = {run: 0, hollow: 1, scout: 2, ledge: 3, shaft: 3, ice: 5, slope: 6, last: 7, well: 4};
  let sc = s.home * 1e4 - s.lost * 30; for (const b of s.lems) if (b.alive) sc += 10 * (far[room(b)] ?? 0) * (room(b) === 'shaft' && at(b) < G.E2 && b.y > G.T2 + 3 ? .5 : 1);
  return {home: s.home, sc, used};
}
// the demo as a plan
function demoPlan() { const s = R.createGame(level, cells), out = [], sent = {}; for (let k = 0; !s.over && k < 9000; k++) { for (const a of script) { if (sent[a.key]) continue; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) { sent[a.key] = 1; out.push({k, id: b.id, job: a.release ? 'release' : a.job, key: a.key}); } } R.step(s, F); } return out; }
const base = demoPlan(), rnd = R.createRandom(seed * 7919), int = (n) => Math.floor(rnd() * n);
console.log('the demo as a plan:', plan(base, level.jobs).home, 'home');
const cases = {
  'one Guard only': [{guard: 1}, ['guard2']], 'one Guard only, the lower one kept': [{guard: 1}, ['guard']], 'no Guard': [{guard: 0}, ['guard', 'guard2']],
  'no Glide': [{glide: 0}, ['glide']], 'no Dig': [{dig: 0}, ['dig']], 'one Tunnel only': [{tunnel: 1}, ['tunnel']], 'one Tunnel only, the hollow kept shut': [{tunnel: 1}, ['tunnel2']],
  'no Slant': [{slant: 0}, ['slant']], 'one Build only': [{build: 1}, ['build2']], 'one Build only, the second kept': [{build: 1}, ['build']],
};
for (const [n, x] of [[0, 330], [1, 330], [1, 245], [1, 150], [2, 300]]) cases['a Guard first: number ' + (n + 1) + ' at ' + x] = [{}, ['guard2'], n, x];
for (const [name, [less, out, gid, gx]] of Object.entries(cases)) {
  if (only.length && !only.some((o) => name.includes(o))) continue;
  const jobs = {...level.jobs, ...less}; let fixed = [];
  if (gid !== undefined) { const s = R.createGame(level, cells); let k = 0; while (!(s.lems[gid] && at(s.lems[gid]) >= gx)) { R.step(s, F); k++; } fixed = [{k, id: gid, job: 'guard'}]; }
  const start = [...fixed, ...base.filter((a) => !out.includes(a.key)).map(({k, id, job}) => ({k, id, job}))].sort((a, b) => a.k - b.k);
  const pool = new Map(); let best = 0, wins = 0, bestPlan = null;
  const keep = (pl) => { const tr = [], r = plan(pl, jobs, tr); if (r.home > best) { best = r.home; bestPlan = r.used; } if (r.home >= level.need) wins++;
    const sig = JOBS.map((j) => r.used.filter((a) => a.job === j).length).join('') + ':' + r.home; const o = pool.get(sig); if (!o || r.sc > o.sc || (r.sc === o.sc && rnd() < .3)) pool.set(sig, {sc: r.sc, used: r.used, tr}); };
  keep(start); keep(fixed);
  for (let i = 0; i < N; i++) {
    const all = [...pool.values()].sort((a, b) => b.sc - a.sc), p = rnd() < .7 ? all[int(Math.min(6, all.length))] : all[int(all.length)];
    const pl = p.used.map((a) => ({...a})); const moment = (g) => { for (let t = 0; t < 60; t++) { const m = p.tr[int(p.tr.length)]; if (!g || m[2]) return m; } return p.tr[int(p.tr.length)]; };
    for (let m = 1 + int(3); m > 0; m--) { const r = rnd(), j = int(pl.length);
      if (r < .45 || !pl.length) { const free = JOBS.filter((q) => pl.filter((a) => a.job === q).length < (jobs[q] || 0)); const q = free.length && rnd() < .85 ? free[int(free.length)] : 'release', mo = moment(q === 'release'); pl.push({k: mo[0] + int(15), id: mo[1], job: q}); }
      else if (r < .6) pl.splice(j, 1);
      else if (r < .8) pl[j].k = Math.max(0, pl[j].k + int([6, 30, 120, 600][int(4)]) * (rnd() < .5 ? -1 : 1));
      else if (r < .88) pl[j].id = int(10);
      else { const mo = moment(pl[j].job === 'release'); pl[j].k = mo[0] + int(15); pl[j].id = mo[1]; } }
    if (fixed.length) { const g = pl.find((a) => a.k === fixed[0].k && a.id === fixed[0].id && a.job === 'guard'); if (!g) pl.push({...fixed[0]}); }
    keep(pl.sort((a, b) => a.k - b.k));
  }
  console.log(name.padEnd(42), 'plays', N + 2, '| most home', best, '| wins (8 or more)', wins, best >= 8 ? '| ' + bestPlan.map((a) => a.job + ' #' + a.id + ' @' + (a.k * F).toFixed(1)).join(', ') : '');
}
