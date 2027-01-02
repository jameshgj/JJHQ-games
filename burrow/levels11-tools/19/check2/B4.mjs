// the 6 poor games of the spare Dig in the tunnel's floor again, the second Tunnel given with sense (to the one furthest right in a hole)
import {game, inHole, walk} from './bot.mjs'; import {zone} from './w.mjs'; const o = {};
for (const digX of [184, 200, 222]) for (const n of [1, 2, 4]) for (const X of [236, 242, 248, 254, 260]) { let d = null, t1 = 0, t2 = 0; const seen = [];
  const r = game({digX, noTunnel: true, extra: (s, api) => { for (const b of s.lems) if (walk(b) && zone(b) === 'pit' && b.x > 232 && !seen.includes(b)) seen.push(b); const b = seen[n - 1];
    if (!d && t1 && b && walk(b) && zone(b) === 'pit' && b.dir > 0 && b.x >= X) d = api.give(b, 'dig') ? s.time : -1;
    if (api.st.guardAt && !t1) { const q = s.lems.find((w) => walk(w) && inHole(w) && w.dir > 0 && w.turn <= 0); if (q && api.give(q, 'tunnel')) t1 = s.time; }
    if (d > 0 && !t2 && s.time > Math.max(d, t1) + 15) { const q = s.lems.filter((w) => walk(w) && inHole(w) && w.dir > 0 && w.turn <= 0).sort((a, b) => b.x - a.x)[0]; if (q && api.give(q, 'tunnel')) t2 = s.time; } }});
  if (d > 0) { const k = `${r.home} home left ${r.out}`; (o[k] ??= []).push(`pit${digX} n${n} x${X}`); } }
for (const k in o) console.log(o[k].length, 'x', k, o[k].slice(0, 5).join('; '));
