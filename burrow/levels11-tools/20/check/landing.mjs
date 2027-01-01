// Point c, the one weak spot found: the first Guard given just where the band lands, under the edge of the shelf (x 270 to 271).
// Whoever lands beyond the guard walks on to the deep drop. To the first of the band, n seconds after it has landed; and to the scout.
import * as L from './lib.mjs';
for (const who of ['band', 'scout']) { const row = []; for (const late of [0, 0.033, 0.067, 0.1, 0.15, 0.2, 0.233, 0.267, 0.3, 0.35, 0.4, 0.5]) {
  let first = null, t0 = 0; const o = {guard1: {w: (b, s, t) => { if ((who === 'scout') !== (b.id === 0) || b.dir < 0 || b.y < 600 || b.y > 603 || b.x < 269.9) return false; if (!first) { first = b; t0 = t; } return b === first && t >= t0 + late - 1e-9; }}};
  const r = L.play(L.solution(who === 'band' ? {hollowNeeds: ['build2'], stairDone: true, ...o} : o), {limit: 300}); const t = r.taps.find((t) => t[1] === 'guard1'); row.push(late + 's x' + t[3].split(',')[0] + ': home ' + r.home + ' lost ' + r.lost); }
  console.log('Guard to', who === 'band' ? 'the first of the band' : 'the scout', 'after it lands |', row.join(' | ')); }
