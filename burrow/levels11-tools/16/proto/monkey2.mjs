// random play: every `gap` s on average a random job (or a guard sent walking) on a random lemming
import fs from 'node:fs'; import {R} from './lib.mjs'; import {build} from './shape3.mjs';
const [which, n, gap] = [process.argv[2], +process.argv[3], +(process.argv[4] ?? 5)], q = JSON.parse(process.argv[5] ?? '{}');
let L; if (which === 'proto') L = build(q); else { const d = '/home/claude/work/critter/levels/' + which + '/'; L = {level: JSON.parse(fs.readFileSync(d + 'level.json')), cells: new Uint8Array(fs.readFileSync(d + 'mask.bin'))}; }
let wins = 0, all = 0, lost = 0, maxFall = 0; const sets = {}, jobs = Object.entries(L.level.jobs).flatMap(([k, v]) => Array(v).fill(k));
for (let g = 0; g < n; g++) { const rnd = R.createRandom(5000 + g), used = []; const s = R.createGame(L.level, L.cells, (t, d) => { if (t === 'landed') maxFall = Math.max(maxFall, d.drop); if (t === 'lost') lost++; });
  let next = rnd() * gap * 2; while (!s.over && !s.hopeless && s.time < 180) { if (s.time > next) { next = s.time + rnd() * gap * 2; const al = s.lems.filter((l) => l.alive); if (al.length) { const b = al[Math.floor(rnd() * al.length)], j = jobs[Math.floor(rnd() * jobs.length)]; if (b.state === 'guard') R.release(s, b); else if (R.give(s, b, j)) used.push(j); } } R.step(s, 1 / 30); if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b); }
  if (s.home >= L.level.need) { wins++; if (s.home === L.level.total) all++; const k = used.sort().join('+'); sets[k] = (sets[k] || 0) + 1; } }
console.log(which, JSON.stringify(q), 'random games', n, 'passed', (100 * wins / n).toFixed(1) + '%', 'all ten', all, 'lost', lost, 'longest fall', maxFall.toFixed(0), JSON.stringify(Object.fromEntries(Object.entries(sets).sort((a, b) => b[1] - a[1]).slice(0, 5))));
