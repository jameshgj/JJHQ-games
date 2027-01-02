import {level, mask, createGame, step, give} from './lib.mjs'; import {zone} from './w.mjs';
// Guard to #id in the very frame it lands on the ledge (k frames later); who lands where after him, and who is lost
export function landGuard(fps, id, k, glide0 = true, until = 40) { const s = createGame(level, mask), dt = 1 / fps, L = {}; let g = null, c = 0;
  while (s.time < until && !s.over) { if (glide0 && s.lems[0] && s.time > 3 && !s.lems[0].glide) give(s, s.lems[0], 'glide');
    const b = s.lems[id]; if (!g && b && b.y === 408 && b.state === 'walk' && b.x < 322) { if (c++ >= k) { if (give(s, b, 'guard')) g = {x: +b.x.toFixed(2), t: +s.time.toFixed(2)}; } }
    step(s, dt); for (const q of s.lems) if (!L[q.id] && q.y === 408 && q.state === 'walk' && q.x > 314) L[q.id] = +q.x.toFixed(2); }
  return {fps, id, k, g, lost: s.lost, land: Object.values(L).join(' '), held: s.lems.filter((b) => b.alive && zone(b) !== 'slope' && zone(b) !== 'shelf').length}; }
if (process.argv[2] && process.argv[1].endsWith("dbg.mjs")) for (const fps of [20, 24, 30, 45, 60, 90, 120]) for (const k of [0, 1, 2]) { const r = landGuard(fps, 1, k); console.log(`${fps} fps, ${k} frames after landing: guard x ${r.g?.x} at ${r.g?.t} lost ${r.lost} held ${r.held} | landings ${r.land}`); }
