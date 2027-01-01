// Cure for the bridge: a lump of snow under the roof at the far side of the hole (x lump.x..469, from the roof at 485 down to lump.y).
import {play, brief} from './lib.mjs';
const near = (x, lo, hi, w = 0.8, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f) => (s) => s.lems.some((o) => o.state === 'build') ? null : f(s);
for (const lump of [null, {x: 456, y: 491}, {x: 456, y: 495}, {x: 458, y: 497}, {x: 450, y: 495}]) {
  let hold = 0, n = 0, min = 99; const where = [];
  for (let f = 420; f < 522; f++) {
    const r = play([{job: 'build', id: 0, t: f / 60}], {until: 45, stopStuck: false, lump}); const g = r.given[0]; if (!g?.ok) continue; n++;
    const {stair} = r.state.grid; let end = null; for (let i = 469; i >= 430 && end === null; i--) for (let j = 485; j < 520; j++) if (stair[j * 480 + i]) { end = i; break; }
    if (end !== null) min = Math.min(min, 469 - end); if (r.lost === 0) { hold++; where.push(g.x); }
  }
  const good = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(250, 520, 520)}, {job: 'build', pick: idle(near(134, 400, 490))}, {job: 'release', pick: (s) => s.home >= 9 ? s.lems.find((b) => b.state === 'guard' && b.alive) : null}], {lump});
  const nt = play([], {until: 40, stopStuck: false, lump});
  console.log(`lump ${lump ? `x ${lump.x}..469, down to y ${lump.y}` : 'none (as it is)'}: ${n} bridges, hold the band ${hold}${hold ? ' (x ' + where.join(', ') + ')' : ''}, smallest gap ${min}; good game ${brief(good)}; no taps first death ${nt.firstDeath}`);
}
// a third Build given on the rock itself, or at the very end of the stair, in the good game
const row = [];
for (let x3 = 38; x3 <= 78; x3 += 2) { const r = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(250, 520, 520)}, {job: 'build', pick: idle(near(134, 400, 490))}, {job: 'build', pick: idle(near(x3, 400, 480))}, {job: 'release', pick: (s) => s.spawned === 10 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.state === 'guard' && b.alive) : null}], {until: 140});
  const g = r.given[3]; row.push(`${x3}:${r.home}${g ? (g.ok ? '' : ' kept') : ' -'}`); }
console.log('third Build on the rock at x -> home: ' + row.join(' '));
