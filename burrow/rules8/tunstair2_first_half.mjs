// The first finder's probe (check3/tunstair2.mjs), its first half only, on the rules file given: a stair built left
// against the left wall of up-and-over; the Tunnel given to the builder itself in its first 14 frames after building.
import fs from 'node:fs';
const R = await import(process.argv[2]);
const ROOT = '/home/claude/work/critter', DT = 1 / 30;
const d = ROOT + '/levels/up-and-over/';
const L = {level: JSON.parse(fs.readFileSync(d + 'level.json')), cells: new Uint8Array(fs.readFileSync(d + 'mask.bin'))};
L.level = {...L.level, jobs: {...L.level.jobs, tunnel: 9, build: 9}};
const clone = (s) => { const g = {}; for (const k in s.grid) g[k] = s.grid[k].slice(); return {...s, grid: g, lems: s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null, held: null})), seen: new Set(s.seen), counts: {...s.counts}}; };
const g = (s) => { let n = 0; for (let i = 0; i < s.grid.solid.length; i++) n += s.grid.solid[i] && !s.grid.stair[i]; return n; };
const h = {}; let tries = 0;
for (let X = 108; X <= 200; X += 4) {
  const s = R.createGame(L.level, L.cells, () => {}); while (!s.lems[0]) R.step(s, DT);
  const b = s.lems[0]; s.spawned = 10; b.dir = -1; b.x = X; b.y = 560;
  if (!R.give(s, b, 'build')) continue;
  let k = 0; while (b.state === 'build' && k++ < 2000) R.step(s, DT);
  for (let n = 0; n < 14; n++) {
    if (b.state === 'walk' && b.dir < 0 && b.y < 556) {
      const c = clone(s), q = c.lems[0], g0 = g(c), n0 = c.counts.tunnel; tries++;
      const ok = R.give(c, q, 'tunnel'); let r;
      if (!ok) r = 'refused: ' + c.refusal.text;
      else { for (let i = 0; i < 900 && (q.aim || q.state === 'tunnel' || i < 2); i++) R.step(c, DT); const dug = g0 - g(c); r = c.counts.tunnel === n0 ? 'given back' : dug < 200 ? 'SPENT, under 200 cells dug' : 'tunnelled'; }
      h[r] = (h[r] || 0) + 1;
    }
    R.step(s, DT);
  }
}
console.log(process.argv[3], 'tries', tries, JSON.stringify(h));
