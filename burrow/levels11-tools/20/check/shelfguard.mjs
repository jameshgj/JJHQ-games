// The first Guard to the scout on the ice shelf, at each x: who gets past it?
import * as L from './lib.mjs';
const row = []; for (let x = 229; x < 269; x += 1) { const r = L.play(L.solution({guard1: {w: (b) => b.id === 0 && b.dir > 0 && b.y > 486 && b.y < 490 && b.x >= x}}), {limit: 200}); const t = r.taps.find((t) => t[1] === 'guard1'); row.push((t ? t[3].split(',')[0] : x + '?') + ':' + r.lost); } console.log('Guard on the shelf at x : lost', [...new Set(row)].join(' '));
