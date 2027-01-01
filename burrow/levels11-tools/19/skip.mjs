// Looks for a way round the idea: games in which the pit is never dug, or nobody guards the last room, and still eight get home.
// usage: node skip.mjs A|B|C games seed
//   A  the Guard holds the top (lower run), no Dig on top; everything else at random      B  no hold on top at all, the Guard at random later
//   C  the pit is dug, the Guard is never used below the gallery's floor
// A planned job is tried every frame from its moment on until the rules take it (a player who taps until it works). Each job's
// lemming is a random one, or whoever takes it first. Prints every game with more than 1 home, and a count by homes.
import {R, level, cells, F} from './lib.mjs';
const [mode, games = '2000', seed = '1'] = process.argv.slice(2);
const rnd = R.createRandom(+seed * 7919 + mode.charCodeAt(0));
const YF = level.door.y, count = {};
const int = (n) => Math.floor(rnd() * n), pick = (a) => a[int(a.length)];
let best = 0, deep = 0;               // deep: games in which eight or more came down to the last room
for (let g = 0; g < +games; g++) {
  const s = R.createGame(level, cells), plan = [], told = [];
  const pool = ['build', 'build', 'dig', 'dig', 'slant', 'tunnel', ...(mode === 'B' ? ['guard'] : [])];
  const xb = 347 + rnd() * 82, xg = 200 + rnd() * 130, rel = 25 + rnd() * 110, xd = 181 + rnd() * 48, tr = 20 + rnd() * 70, relJob = pick(['tunnel', 'slant']);
  const n = 2 + int(5);
  for (let i = 0; i < n; i++) plan.push({job: pick(pool), t: 8 + rnd() * 150, id: rnd() < 0.5 ? int(10) : -1, dir: pick([0, 0, 1, -1])});
  plan.sort((a, b) => a.t - b.t);
  let glided = false, guarded = false, released = false, built = rnd() < 0.15, dug = false, freed = false;
  const give = (b, job) => { const ok = R.give(s, b, job); if (ok) told.push(job + ' #' + b.id + ' @' + s.time.toFixed(1) + ' (' + b.x.toFixed(0) + ',' + b.y.toFixed(0) + (b.dir > 0 ? '>' : '<') + ')'); return ok; };
  while (!s.over && !s.hopeless && s.time < 280 && !s.stuck) {
    const L = s.lems;
    if (!glided && L[0]?.x > 120) glided = give(L[0], 'glide');
    if (mode === 'A' && !guarded && L[1] && (L[1].y > 398 ? L[1].x + 60 : L[1].x) >= xg && L[1].state === 'walk') guarded = give(L[1], 'guard');
    if (mode === 'C' && !dug && L[1]?.state === 'walk' && L[1].x >= xd && L[1].y < 300) dug = give(L[1], 'dig') || dug;
    if (mode === 'C' && dug && !freed && s.time > tr) for (const b of L) if (b.alive && b.state === 'walk' && b.y > 314 && b.y < 392 && b.x < 262 && b.dir > 0 && give(b, relJob)) { freed = true; break; }
    if (!built && L[0]?.alive && L[0].y > 500 && L[0].dir < 0 && L[0].state === 'walk' && L[0].x <= xb) built = give(L[0], 'build') || L[0].x < 347;
    if (guarded && !released && s.time > rel) { const b = L.find((l) => l.alive && l.state === 'guard'); if (b) { R.release(s, b); told.push('release @' + s.time.toFixed(1)); } released = true; }
    for (const p of plan) {
      if (p.done || s.time < p.t || s.counts[p.job] <= 0) continue;
      for (const b of L) {
        if (!b.alive || b.state !== 'walk' || (p.id >= 0 && b.id !== p.id) || (p.dir && b.dir !== p.dir)) continue;
        if (mode !== 'C' && p.job === 'dig' && b.y < 392) continue;                 // no pit on top in A and B
        if (mode === 'C' && p.job === 'guard') continue;
        if (give(b, p.job)) { p.done = true; break; }
      }
      break;                                   // one at a time, in order
    }
    if (s.guardsOnly) for (const b of L) if (b.alive && b.state === 'guard') R.release(s, b);
    R.step(s, F);
  }
  count[s.home] = (count[s.home] ?? 0) + 1;
  if (s.home + s.lems.filter((b) => b.alive && b.y > YF - 40).length >= 8) deep++;
  if (s.home > 1 || s.home > best) { best = Math.max(best, s.home); console.log('home ' + s.home + ' lost ' + s.lost + ' game ' + g + ': ' + told.join(', ')); }
}
console.log('mode ' + mode + ', seed ' + seed + ', games ' + games + ', eight or more in the last room in ' + deep + ', by number home: ' + Object.entries(count).map((e) => e.join(':')).join(' '));
