// Random play (the prototype's monkey2, same seeds) on the built level, and every win of it and of the solver replayed:
// in each, a Tunnel must be begun in the room with its feet at y <= 377, on a stair. usage: node skip.mjs [games] [gap]
import fs from 'node:fs';
import {L, R} from './h.mjs';
const N = +(process.argv[2] ?? 3000), gap = +(process.argv[3] ?? 5), jobs = Object.entries(L.level.jobs).flatMap(([k, v]) => Array(v).fill(k));
// a stair stands in the room: the floor is 23 under the ice step's top and a walker climbs 9, so nothing else gets anybody up there
const roomStair = (s) => { for (let y = 372; y < 400; y++) for (let x = 219; x < 356; x++) if (R.isStair(s, x, y)) return true; return false; };
function watch(s, seen, found) {                     // every Tunnel as it begins
  for (const b of s.lems) {
    const t = b.alive && b.state === 'tunnel';
    if (t && !seen.has(b.id)) found.push({x: +b.x.toFixed(1), y: +b.y.toFixed(1), dir: b.dir, on: R.isStair(s, b.x, b.y + 0.5) ? 'stair' : 'ground', stair: roomStair(s)});
    if (t) seen.add(b.id); else seen.delete(b.id);
  }
}
const first = (f) => f.find((t) => t.y <= 377.01 && t.x > 217 && t.x < 356 && t.dir < 0 && t.stair);
const over = (f) => !!first(f), from = {stair: 0, ground: 0};
let wins = 0, all = 0, lost = 0, maxFall = 0; const sets = {}, holes = [];
const emit = (t, d) => { if (t === 'landed') maxFall = Math.max(maxFall, d.drop); if (t === 'lost') lost++; };
for (let g = 0; g < N; g++) {
  const rnd = R.createRandom(5000 + g), used = [], seen = new Set(), found = [];
  const s = R.createGame(L.level, L.cells, emit);
  let next = rnd() * gap * 2;
  while (!s.over && !s.hopeless && s.time < 180) {
    if (s.time > next) { next = s.time + rnd() * gap * 2; const al = s.lems.filter((l) => l.alive); if (al.length) { const b = al[Math.floor(rnd() * al.length)], j = jobs[Math.floor(rnd() * jobs.length)]; if (b.state === 'guard') R.release(s, b); else if (R.give(s, b, j)) used.push(j); } }
    R.step(s, 1 / 30); watch(s, seen, found);
    if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
  }
  if (s.home >= L.level.need) { wins++; if (s.home === 10) all++; const k = used.sort().join('+'); sets[k] = (sets[k] ?? 0) + 1; if (over(found)) from[first(found).on]++; else holes.push({game: g, home: s.home, found}); }
}
const out = [`random play, ${N} games, a job every ${gap} s on average: passed ${wins} (${(100 * wins / N).toFixed(1)}%), all ten ${all}, lost ${lost}, longest fall ${Math.round(maxFall)}`,
  `winning job sets: ${JSON.stringify(Object.entries(sets).sort((a, b) => b[1] - a[1]))}`,
  `random wins without a Tunnel over the ice from a stair: ${holes.length} ${JSON.stringify(holes.slice(0, 5))}`];
if (fs.existsSync('solve.json')) {
  const rep = JSON.parse(fs.readFileSync('solve.json')), w = [rep.search.cheapest, ...rep.search.wins].filter(Boolean), bad = [];
  let replayed = 0;
  for (const p of w) {
    const s = R.createGame(L.level, L.cells), seen = new Set(), found = []; let next = 0;
    for (let k = 0; !s.over && !s.hopeless && s.time < 200; k++) {
      while (next < p.actions.length && p.actions[next].step <= k) { const a = p.actions[next++]; R.give(s, s.lems[a.id], a.job); }
      R.step(s, 1 / 30); watch(s, seen, found);
      if (s.passed && next >= p.actions.length) break;
    }
    if (s.passed) replayed++;
    if (over(found)) from[first(found).on]++;
    if (!s.passed || !over(found)) bad.push({jobs: p.jobs, home: s.home, found});
  }
  out.push(`solver wins replayed: ${replayed} of ${w.length}; without a Tunnel over the ice from a stair (or not winning on replay): ${bad.length} ${JSON.stringify(bad.slice(0, 5))}`);
}
out.push(`where the Tunnel over the ice began in those wins: on the stair's own wood ${from.stair}, on the ice step the stair leads to ${from.ground}`);
fs.writeFileSync('skip.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
