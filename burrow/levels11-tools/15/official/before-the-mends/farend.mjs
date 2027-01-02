// the far end of the snow: the first returner's Dig, by where it is standing when the tap is made. usage: node official/farend.mjs
import {play} from '../lib15.mjs';
for (const dt of [1 / 30, 1 / 60, 1 / 24]) { const bad = new Map(); let lo = 1e9;
  for (let xd = 99.9; xd > 96; xd -= 0.2) { const r = play({dt, o: {xb1: 345, xd}}); const d = r.c.dig; if (!d) continue; lo = Math.min(lo, d.x); if (r.home < 8) bad.set(d.x.toFixed(2), r.home); }
  console.log('dt ' + dt.toFixed(4) + ': lowest x tried ' + lo.toFixed(2) + '; lost at x ' + ([...bad].map(([x, h]) => x + ' (' + h + ' home)').join(', ') || 'none')); }
