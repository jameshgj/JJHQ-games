// The one odd moment of the Tunnel: for how many steps after the dig stops does the digger, facing the shaft, still take a Tunnel towards it?
// usage: node onestep.mjs   (pits at every second place of the snow, four frame times)
import {R, G, fresh, clone, able} from './lib15.mjs';
for (const dt of [1 / 120, 1 / 60, 1 / 30, 1 / 20]) { let pits = 0, never = 0, most = 0, high = new Set();
  for (let xd = G.PR - 1; xd > G.PL + 1; xd -= 2) { const s = fresh(), c = {back: []}; let stopped = null, n = 0, off = false; const e = s.emit; s.emit = (t, d) => { if (t === 'digStopped') stopped = d.lem; e(t, d); };
    while (s.time < 45 && !s.over) { able(s, c, {xd, off: ['tunnel']}); R.step(s, dt); if (!stopped || off) continue; const q = clone(s), b = q.lems[stopped.id]; if (b.state !== 'walk' || b.dir > 0) { off = true; continue; }
      if (R.give(q, b, 'tunnel')) { n++; let y = Math.floor(b.y); while (!R.isSolid(s, stopped.x, y + 0.5)) y++; high.add(y - Math.floor(stopped.y)); } else off = true; }
    if (stopped) { pits++; if (!n) never++; most = Math.max(most, n); } }
  console.log('dt ' + dt.toFixed(4) + ': ' + pits + ' pits; taken for at most ' + most + ' step(s) after the dig stops, never in ' + never + '; the digger then stands ' + [...high].join(' or ') + ' units above the floor it has made'); }
