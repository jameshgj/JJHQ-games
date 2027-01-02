// where the first stair ends, and the free columns between its end and the wall, for every Build place on the shore (fine steps)
import {R, G, fresh} from './lib15.mjs';
const seen = new Map();
for (const dt of [1 / 30, 1 / 47, 1 / 60]) for (let xb1 = G.P; xb1 < G.W1 + 1; xb1 += 0.25) { const s = fresh(); let b1 = null, no = 0;
  while (s.time < 30 && !s.over) { const l = s.lems[0]; if (!b1 && l && l.state === 'walk' && Math.abs(l.y - G.S) < 9 && l.x >= xb1) { if (R.give(s, l, 'build')) b1 = l.x; else no++; } R.step(s, dt); if (b1 && s.time > 5 && l.state !== 'build') break; }
  if (!b1) { console.log('no build at', xb1, 'refused', no); continue; }
  let end = 0; for (let i = G.W1; i < G.RW; i++) for (let j = G.S - 60; j < G.S; j++) if (s.grid.stair[j * 480 + i]) end = i; seen.set(b1.toFixed(2), {end, free: G.RW - 1 - end, pieces: s.lems[0].q}); }
const v = [...seen].map(([x, e]) => ({x: +x, ...e})).sort((a, b) => a.x - b.x);
console.log(v.length + ' places, x ' + v[0].x + ' to ' + v[v.length - 1].x + '; fewest free columns ' + Math.min(...v.map((e) => e.free)) + ', most when the stair was cut short ' + Math.max(...v.filter((e) => e.pieces < 12).map((e) => e.free)) + ', shortest stair ' + Math.min(...v.map((e) => e.pieces)) + ' pieces, the end nearest the water at ' + Math.min(...v.map((e) => e.end)));
