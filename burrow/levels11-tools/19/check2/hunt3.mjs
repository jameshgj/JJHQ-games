// my own random player: node hunt.mjs mode n seed [fps]. Modes:
//  T  top without a pit: a Guard on the chute or ledge at random, odd jobs up there (Build 3), then the Guard is sent walking: who is still up there at the end, who died while he stood
//  P  claim a, top: NO hole in the run's floor; Guard anywhere, Build 6, Tunnel 4, Slant 3, Dig 4   Q  claim a, bottom: pit as it should be, NO Guard in the last passage, everything doubled
//  H  the hollow of the last room with Build 4
import {level, mask, createGame, step, give, release} from './lib.mjs'; import {zone} from './w.mjs';
const [mode, N, seed, fps] = [process.argv[2], +process.argv[3], +(process.argv[4] ?? 1), +(process.argv[5] ?? 30)], dt = 1 / fps;
let z = seed * 7919 + 17; const rnd = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)], TOP = ['cave', 'run', 'pit', 'chute', 'under', 'ledge'];
const jobs = {T: {build: 3, tunnel: 3, slant: 2, dig: 3}, P: {build: 6, tunnel: 4, slant: 3, dig: 4}, Q: {build: 6, tunnel: 4, slant: 3, dig: 4, guard: 2}, N: {build: 6, tunnel: 4, slant: 3, dig: 4}, K: {build: 6, tunnel: 4, slant: 3, dig: 4, guard: 2}, H: {build: 4}}[mode];
const reach = [], hist = {}, odd = [], acc = {}; let best = -1, bestT = '';
for (let g = 0; g < N; g++) {
  const s = createGame({...level, jobs: {...level.jobs, ...jobs}}, mask), told = []; let gTop = null, diedEarly = 0, relAt = null, built = 0, floor = 0, tun = 0, lastN = 0;
  const tap = (b, job) => { const zn = zone(b), ok = job === 'release' ? release(s, b) : give(s, b, job); if (ok) { told.push(`${job}:${b.id}:${s.time.toFixed(3)}`); acc[zn + '/' + job] = (acc[zn + '/' + job] ?? 0) + 1; } return ok; };
  const glideId = mode !== 'T' && rnd() < 0.15 ? 1 : 0, glideT = rnd() * 9 + 1, buildX = 350 + rnd() * 80, floorX = 108 + rnd() * 66, floorJob = pick(['slant', 'dig']), digX = 181 + rnd() * 47, digId = pick([1, 1, 1, 2]), bot = rnd() < 0.9;
  const gx = mode === 'T' ? pick([272 + rnd() * 42, 316 + rnd() * 25]) : 90 + rnd() * 250, gid = pick([1, 1, 1, 2]), rate = pick([0.3, 0.8, 2, 5]), relT = pick([0.5, 3, 10, 40, 50, 60]), max = mode === 'T' ? 150 : 170, useG = mode === 'T' || (mode === 'P' && rnd() < 0.8), early = mode !== 'H' && rnd() < 0.3;
  while (s.time < max && !s.over) { const L = s.lems;
    const scout = L.find((b) => b.glide && b.alive);
    if (s.counts.glide > 0 && s.time >= glideT && L[glideId]?.alive) tap(L[glideId], 'glide');
    if (bot && scout && scout.state === 'walk' && !scout.aim) { const zn = zone(scout);
      if (!built && zn === 'slope' && scout.dir < 0 && scout.x <= buildX && tap(scout, 'build')) built = s.time;
      if (!floor && zn === 'shelf' && scout.y > 568 && scout.dir < 0 && scout.x <= floorX && (tap(scout, floorJob) || tap(scout, 'dig'))) floor = s.time; }
    if (useG && !gTop && L[gid]?.alive && L[gid].state === 'walk' && TOP.includes(zone(L[gid])) && L[gid].x >= gx && L[gid].dir > 0 && tap(L[gid], 'guard')) gTop = {b: L[gid], t: s.time};
    if (gTop && relAt === null && s.time > gTop.t + relT) { if (tap(gTop.b, 'release')) relAt = s.time; else relAt = -1; }
    if ((mode === 'Q' || mode === 'H' || mode === 'K') && s.counts.dig > 0 && !told.some((q) => q.startsWith('dig')) && L[digId]?.alive && zone(L[digId]) === 'run' && L[digId].x >= digX && L[digId].dir > 0) tap(L[digId], 'dig');
    if ((mode === 'Q' || mode === 'H' || mode === 'K') && built && s.time > built + 12 && s.time > tun + 14) { const b = L.find((q) => q.state === 'walk' && zone(q) === 'pit' && q.dir > 0 && q.turn <= 0); if (b && s.counts.tunnel > 0 && tap(b, 'tunnel')) tun = s.time; }
    if (rnd() < rate * dt && !(early && s.time < 15 && mode !== 'T')) { let c = L.filter((b) => b.alive && b.state === 'walk'); if (mode === 'T') c = c.filter((b) => ['chute', 'under', 'ledge', 'run', 'pit'].includes(zone(b))); if (mode === 'H') c = c.filter((b) => zone(b) === 'hollow'); if (mode === 'Q' && rnd() < 0.6) c = c.filter((b) => ['room', 'last', 'hollow', 'shelf'].includes(zone(b)));
      if (c.length) { const b = pick(c), zn = zone(b), j = pick(mode === 'H' ? ['build'] : ['build', 'build', 'tunnel', 'slant', 'dig', ...(mode === 'Q' ? ['guard'] : [])]);
        const no = ((mode === 'T' || mode === 'P' || mode === 'N') && (zn === 'run' || zn === 'pit') && (j === 'dig' || j === 'slant')) || (j === 'guard' && (zn === 'last' || zn === 'hollow')) || (mode === 'T' && j === 'guard') || (mode === 'P' && j === 'tunnel' && zn === 'pit');
        if (!no) tap(b, j); } }
    if (mode === 'Q' && s.counts.guard >= 0 && rnd() < 0.02 * dt * 30) { const gg = L.find((b) => b.state === 'guard'); if (gg && rnd() < 0.05) tap(gg, 'release'); }
    if ((mode === 'K' || mode === 'N') && scout && scout.state === 'walk' && zone(scout) === 'last' && scout.dir > 0 && scout.x > 270) tap(scout, 'guard');
    step(s, dt); if (gTop && relAt === null && s.lost > lastN && L.filter((b) => !b.alive && b.state === 'dead' && b.id > gTop.b.id).length) diedEarly++; lastN = s.lost; }
  const deep = s.lems.filter((b) => !b.alive ? false : ['last', 'hollow'].includes(zone(b))).length + s.home; reach.push(deep);
  const left = {}; for (const b of s.lems) if (b.alive) left[zone(b)] = (left[zone(b)] ?? 0) + 1; const up = TOP.reduce((a, k) => a + (left[k] ?? 0), 0);
  let k = `home ${s.home}`; if (mode === 'T') k = `after release still up: ${relAt > 0 ? (up ? 'SOME' : 'none') : 'guard never released'}; killed while he stood: ${diedEarly ? 'yes' : 'no'}`; hist[k] = (hist[k] ?? 0) + 1;
  if (mode === 'T' ? (relAt > 0 && up) || diedEarly : s.home >= 8) odd.push(`home ${s.home} lost ${s.lost} ${JSON.stringify(left)} :: ${fps} ${told.join(' ')}`); if (s.home > best) { best = s.home; bestT = told.join(' '); } }
console.log(`mode ${mode}, ${N} games, seed ${seed}:`, JSON.stringify(hist)); console.log('taken', JSON.stringify(acc)); console.log('best home', best, mode !== 'T' && best > 0 ? bestT : ''); console.log('ODD', odd.length); for (const o of odd.slice(0, 12)) console.log('  ', o);
const rc = [0, 0, 0]; for (const d of reach) rc[d >= 8 ? 2 : d >= 2 ? 1 : 0]++; console.log(`reached the last room or home: under 2 in ${rc[0]}, 2-7 in ${rc[1]}, 8+ in ${rc[2]} games`);
