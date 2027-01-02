// slip 1 again: the second Dig goes to whoever is nearest to a place `off` units beyond the first pit's wall, D seconds after the Tunnel. Cells: games of 9 with 8+ home (ten home)
import {game, walk, inHole} from './bot.mjs';
const offs = [3, 8, 14, 22, 32], Ds = [1, 1.75, 2.5, 3.25, 4, 5], wait = process.argv[2] ?? 'any'; console.log('D \\ off', offs.join('\t'));
let stuckT = [];
for (const D of Ds) { const row = [];
  for (const off of offs) { let ok = 0, ten = 0;
    for (const digX of [183, 189, 195, 201, 207, 213, 219, 225, 229]) { const S = {};
      const r = game({digId: 0, digX, noGlide: true, max: 330, extra: (s, a) => { const L = s.lems;
        if (!S.t && s.time >= 25) { const b = L.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0 && q.land <= 0); if (b && a.give(b, 'tunnel')) { S.t = s.time; S.id = b.id; S.wall = Math.max(...L.filter(inHole).map((q) => q.x)) + 1; } }
        if (S.t && !S.g && s.time > S.t + 0.5) S.g = a.give(L[S.id], 'glide');
        if (S.t && !S.d && s.time >= S.t + D && s.time < S.t + D + 1) { const c = L.filter((q) => q.id !== S.id && walk(q) && inHole(q) && Math.abs(q.x - S.wall - off) < 4 && (wait === 'any' || q.dir > 0)).sort((p, q) => Math.abs(p.x - S.wall - off) - Math.abs(q.x - S.wall - off)); if (c.length) S.d = a.give(c[0], 'dig'); } }});
      if (S.d && r.home >= 8) ok++; if (S.d && r.home === 10) ten++; }
    row.push(`${ok} (${ten})`); }
  console.log(D.toFixed(2) + ' s  ', row.join('\t')); }
const r = game({digId: 0, digX: 200, noGlide: true, noTunnel: true, max: 120, extra: (s) => { if (s.stuck) stuckT.push(s.time.toFixed(1)); }}); console.log('all ten penned: the stuck card comes at', stuckT[0], 's');
