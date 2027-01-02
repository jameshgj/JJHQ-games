// skip.mjs <full|guard1|glide1|tunnel0|build0> <games> <seed>: a search for wins that can release guards. Random plans of
// taps, then improved ones (keep the best, change one tap). A game is cut off once 8 home is out of reach (3 lost).
import {R, level, cells, T, F, A, B, L, RL, FT, stands} from './lib2.mjs';
const [tray = 'full', GAMES = 60000, seed = 1] = process.argv.slice(2);
const lv = structuredClone(level);
const less = {full: null, guard1: ['guard', 1], glide1: ['glide', 1], tunnel0: ['tunnel', 0], build0: ['build', 0]}[tray];
if (less) lv.jobs[less[0]] = less[1];
const rnd = R.createRandom(+seed * 7919 + 13), ri = (n) => Math.floor(rnd() * n), U = (a, b) => a + rnd() * (b - a);
const slope = (x) => (x >= 152 ? F : Math.round(F - 82 + (x - 30) * 0.64));        // the crevasse's floor
const FLOORS = [[T, 158, 421, .46], [null, 31, 156, .2], [B, 241, 458, .21], [A, 158, 209, .05], [F + 46, 167, 181, .03], [T + 208, 415, 458, .05]];
const newId = () => rnd() < 0.65 ? -1 : ri(10);
function place() {
  let r = rnd(), f = FLOORS[0]; for (const e of FLOORS) { if (r < e[3]) { f = e; break; } r -= e[3]; }
  const x = Math.round(U(f[1], f[2]));
  return {fl: f[0] ?? slope(x), x, dir: rnd() < 0.5 ? 1 : -1, t0: rnd() < 0.55 ? 0 : +U(0, 55).toFixed(2), id: newId()};
}
const relTap = () => ({job: 'rel', g: ri(Math.max(1, lv.jobs.guard)), c: ['t', 'stands', 'rest', 't'][ri(4)], t0: +U(2, 70).toFixed(2)});
function randomTap(job) {
  if (job === 'rel') return relTap();
  // some taps go to "whoever is there at time t0", wherever that is
  return rnd() < 0.15 ? {job, fl: null, t0: +U(0, 50).toFixed(2), id: ri(10)} : {job, ...place()};
}
const SLOTS = [];
for (const j of ['guard', 'glide', 'tunnel', 'build']) for (let k = 0; k < lv.jobs[j]; k++) SLOTS.push(j);
for (let k = 0; k < lv.jobs.guard; k++) SLOTS.push('rel');
// trays d2, d3, d4: a wrong opening is fixed and the search has what is left.
// d2: both guards up and no second Glide. d3: the Guard given to the first scout itself. d4: the Guard given to the left scout.
const o1 = {job: 'glide', fl: T, x: 250, dir: 1, t0: 0, id: -1}, o2 = {job: 'guard', fl: T, x: 300, dir: 1, t0: 0, id: 1},
  o3 = {job: 'glide', fl: T, x: 239, dir: -1, t0: 0, id: -1};
const OPEN = {d2: [o1, o2, {job: 'guard', fl: T, x: 214, dir: -1, t0: 0, id: -1}], d3: [o1, {...o2, id: 0}],
  d4: [o1, o2, o3, {job: 'guard', fl: T, x: 214, dir: -1, t0: 0, id: 2}]}[tray] || [];
for (const e of OPEN) SLOTS.splice(SLOTS.indexOf(e.job), 1);
// the demo as a plan, for restarts near it (the job that is short is dropped or replaced)
const DEMO = [{job: 'glide', fl: T, x: 250, dir: 1, t0: 0, id: -1}, {job: 'guard', fl: T, x: 300, dir: 1, t0: 0, id: 1},
  {job: 'glide', fl: T, x: 239, dir: -1, t0: 0, id: -1}, {job: 'guard', fl: T, x: 214, dir: -1, t0: 0, id: 3},
  {job: 'tunnel', fl: B, x: 395, dir: -1, t0: 0, id: -1}, {job: 'build', fl: 431, x: 40, dir: 1, t0: 0, id: -1},
  {job: 'rel', g: 1, c: 'stands', t0: 12}, {job: 'rel', g: 0, c: 'rest', t0: 20}];
function fromDemo() {
  const have = {}; const p = [];
  for (const d of DEMO) { if (d.job !== 'rel') { have[d.job] = (have[d.job] || 0) + 1; if (have[d.job] > lv.jobs[d.job]) continue; } p.push({...d}); }
  for (let k = ri(3); k >= 0; k--) { const i = ri(p.length); p[i] = randomTap(p[i].job); }
  return p;
}
function mutate(p) {
  const q = p.map((e) => ({...e})), i = ri(q.length), e = q[i], r = rnd();
  if (r < 0.2) q[i] = randomTap(e.job);
  else if (e.job === 'rel') { if (r < 0.75) e.t0 = Math.max(0, +(e.t0 + U(-6, 6)).toFixed(2)); else if (r < 0.87) e.c = ['t', 'stands', 'rest'][ri(3)]; else e.g = ri(Math.max(1, lv.jobs.guard)); }
  else if (e.fl === null) { if (r < 0.7) e.t0 = Math.max(0, +(e.t0 + U(-4, 4)).toFixed(2)); else e.id = ri(10); }
  else if (r < 0.5) { e.x += Math.round(U(-30, 30)); if (e.x < 158 && e.fl > T + 40 && e.fl <= F) e.fl = slope(e.x); }
  else if (r < 0.7) e.t0 = Math.max(0, +(e.t0 + U(-6, 6)).toFixed(2));
  else if (r < 0.85) e.id = newId();
  else e.dir = -e.dir;
  return q;
}
function play(p) {
  const s = R.createGame(lv, cells), done = p.map(() => false), log = [], guards = [];
  let left = false, right = false, lastT = 0;
  for (const e of p) if (e.job === 'rel') lastT = Math.max(lastT, e.t0);
  while (!s.over && s.time < 150) {
    for (let i = 0; i < p.length; i++) {
      if (done[i]) continue; const e = p[i];
      if (s.time < e.t0) continue;
      if (e.job === 'rel') {
        const b = s.lems[guards[e.g]];
        if (!b || b.state !== 'guard' || (e.c === 'stands' && !stands(s))) continue;
        if (e.c === 'rest' && !(s.spawned >= 10 && s.lems.every((l) => l === b || !l.alive || l.y > T + 8))) continue;
        if (R.release(s, b)) { done[i] = true; log.push({job: 'release', st: stands(s), t: +s.time.toFixed(2), id: b.id, x: Math.round(b.x), y: Math.round(b.y), dir: b.dir}); }
        continue;
      }
      if (s.counts[e.job] <= 0) continue;
      for (const b of s.lems) {
        if (!b.alive || b.state === 'dead' || (e.id >= 0 && b.id !== e.id)) continue;
        if (b.state !== 'walk' && !(e.job === 'glide' && !b.glide)) continue;
        if (b.aim && e.job !== 'glide') continue;
        if (e.job === 'glide' && b.glide) continue;
        if (e.fl !== null && (Math.abs(b.y - e.fl) >= 10 || b.dir !== e.dir || (e.dir > 0 ? b.x < e.x : b.x > e.x))) continue;
        const from = {job: e.job, t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y), dir: b.dir};
        if (R.give(s, b, e.job)) { done[i] = true; log.push(from); if (e.job === 'guard') guards.push(b.id); }
        break;
      }
    }
    R.step(s, FT);
    for (const b of s.lems) if (b.glide && b.state === 'fall') { if (b.x <= 172 && b.y > T + 40) left = true; if (b.x >= 420 && b.y > T + 40) right = true; }
    if (s.lost > 2) break;
    if (s.stuck && s.time > lastT + 1) break;
  }
  let below = 0, hall = 0;
  for (const b of s.lems) if (b.alive && b.state !== 'dead' && b.y > T + 100) { below++; if (b.x > 241 && b.y > 560) hall++; }
  let stair = 0; for (let y = F - 130; y < F; y += 2) if (s.grid.stair[y * 480 + L - 1]) stair = 1;
  const plug = s.grid.solid[(B - 12) * 480 + 225] ? 0 : 1;
  const score = s.home * 1000 - s.lost * 60 + below * 12 + hall * 20 + stair * 60 + plug * 80 + left * 25 + right * 25 + log.length * 2;
  return {score, home: s.home, lost: s.lost, log, left, right, plug, stair, time: +s.time.toFixed(1)};
}
const round = (w) => {
  const bad = [], build = w.log.find((e) => e.job === 'build'), tun = w.log.find((e) => e.job === 'tunnel');
  if (!w.left) bad.push('no glider down the left');
  if (!w.right) bad.push('no glider down the right');
  if (!build || build.y > F + 3 || build.y < F - 100 || build.x > 172) bad.push('stair not built on the crevasse floor');
  if (!tun || Math.abs(tun.y - B) > 10 || tun.x < 240 || !w.plug) bad.push('plug not cut from the hall');
  return bad;
};
let n = 0, wins = 0, winsRandom = 0, most = 0; const odd = new Map(), hist = {}, jobsUsed = {}; let best = null, kind = 'random', stale = 0, t0 = Date.now(), sample = null;
const report = () => {
  console.log('--- tray', tray, 'seed', seed, 'games', n, 'wins (8+ home)', wins, 'of which from random restarts', winsRandom, 'most home', most, 'minutes', ((Date.now() - t0) / 60000).toFixed(1));
  console.log('games by home count', JSON.stringify(hist), 'wins by jobs used', JSON.stringify(jobsUsed));
  console.log('wins that go round the idea:', [...odd.values()].reduce((a, e) => a + e.n, 0));
  for (const [k, v] of odd) console.log('  ', k, 'x' + v.n, 'best home', v.home, JSON.stringify(v.log));
  if (sample) console.log('one win:', JSON.stringify(sample));
};
while (n < +GAMES) {
  if (!best || stale > 250) { kind = !OPEN.length && rnd() < 0.3 ? 'demo' : 'random'; best = null; stale = 0; }
  const p = !best ? (kind === 'demo' ? fromDemo() : [...OPEN, ...SLOTS.map(randomTap)]) : [...OPEN, ...mutate(best.p.slice(OPEN.length))];
  const r = play(p); n++;
  hist[r.home] = (hist[r.home] || 0) + 1; most = Math.max(most, r.home);
  if (r.home >= 8) {
    wins++; if (kind === 'random') winsRandom++;
    sample ||= {home: r.home, kind, log: r.log};
    const used = r.log.filter((e) => e.job !== 'release').map((e) => e.job).sort().join('+'); jobsUsed[used] = (jobsUsed[used] || 0) + 1;
    const bad = OPEN.length ? ['a way back from ' + tray] : less ? ['a win with one job less'] : round(r);
    if (bad.length) { const k = bad.join('; '); const o = odd.get(k) || odd.set(k, {n: 0, home: 0}).get(k); o.n++; if (r.home > o.home) { o.home = r.home; o.log = r.log; } }
  }
  if (!best || r.score >= best.score) { stale = best && r.score > best.score ? 0 : stale + 1; best = {p, score: r.score}; } else stale++;
  // after a win, look elsewhere
  if (r.home >= 10 && rnd() < 0.02) best = null;
  if (n % 5000 === 0) report();
}
report();
