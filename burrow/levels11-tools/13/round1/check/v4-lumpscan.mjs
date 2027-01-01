// Dense scan of the recommended lump: bridges by lemmings 1, 2, 3 and 4 (different paces, so different fractions of a unit), at every frame from x 300 on.
import {play} from './lib.mjs';
for (const lump of [{x: 456, y: 495}, {x: 456, y: 491}]) { let n = 0, hold = 0, min = 99; const w = [];
  for (const id of [0, 1, 2, 3]) for (let f = Math.round((0.6 + 1.2 * id + 2) * 60); f < Math.round((0.6 + 1.2 * id + 8.2) * 60); f++) {
    const r = play([{job: 'build', id, t: f / 60}], {until: 48, stopStuck: false, lump}); const g = r.given[0]; if (!g?.ok) continue; n++;
    const {stair} = r.state.grid; let end = null; for (let i = 469; i >= 430 && end === null; i--) for (let j = 485; j < 520; j++) if (stair[j * 480 + i]) { end = i; break; }
    if (end !== null) min = Math.min(min, 469 - end); if (r.out > 0) { hold++; w.push(`#${id + 1}@${g.x}:${r.out}`); } }
  console.log(`lump ${lump.x}/${lump.y}: ${n} bridges, games with anybody still out after 48 s: ${hold} ${w.slice(0, 20).join(' ')}; smallest gap ${min}`); }
