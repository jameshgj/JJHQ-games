import {game, word} from './bot.mjs'; import {play} from './lib.mjs';
for (const fps of [20, 30, 60]) { const t = Date.now(); const r = game({fps}); console.log(fps, word(r), r.t, 's', Date.now() - t, 'ms'); if (fps === 30) console.log(r.told.join('\n')); }
// where does each lemming step off the chute, land on the ledge, and step off the lip (no taps), and speeds
for (const fps of [20, 30, 60]) { const seen = {}; let sp; const r = play([], {fps, max: 40, onStep: (s) => { sp = s; for (const b of s.lems) { const k = b.id; seen[k] ??= {}; const e = seen[k];
  if (!e.off && b.state === 'fall' && b.x > 310 && b.y < 408) e.off = b.x; if (e.off && !e.land && b.state === 'walk' && b.y === 408) { e.land = b.x; e.t = s.time; } } }});
  console.log(fps, 'land on ledge x:', Object.values(seen).map((e) => `${e.land?.toFixed(2)}@${e.t?.toFixed(2)}`).join(' '), ' v', sp.lems.map((b) => b.v.toFixed(1)).join(' '), 'lost', r.lost); }
