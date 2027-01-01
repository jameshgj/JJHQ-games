// The spare Dig in the floor of the tunnel out of the pit, at place X (given to the first follower there), then the spare Tunnel for those it pens.
import {game, word, stretches, walk, inHole} from './bot.mjs';
const pits = (process.argv[2] ?? '200').split(',').map(Number), fps = +(process.argv[3] ?? 30), st = +(process.argv[4] ?? 2);
for (const digX of pits) { const rows = [];
  for (let X = digX + 2; X <= 264; X += st) { let d = null, no = new Set(), t2 = null, deep = 0;
    const r = game({digX, fps, oneTunnel: true, max: 330, extra: (s, a) => {
      if (!d && a.st.tunnelAt) { const T = s.lems.find((b) => b.state === 'tunnel'); const b = s.lems.find((q) => walk(q) && inHole(q) && q !== T && q.dir > 0 && q.x >= X && q.x < 263.5 && s.time > a.st.tunnelAt + 0.5); if (b) { const x = b.x; d = a.give(b, 'dig') ? `at ${x.toFixed(1)}` : 'refused ' + s.refusal.code; a.by = b.id; a.td = s.time; } }
      if (d && a.td && s.time > a.td + 12 && !t2) { for (const b of s.lems) if (walk(b) && inHole(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0) { deep = Math.round(b.y); if (a.give(b, 'tunnel')) { t2 = s.time; break; } no.add(s.refusal.code); } }
      const g = s.lems.find((b) => b.alive && b.state === 'guard'); if (g && s.stuck) a.rel(g); }});
    rows.push([X, `dig ${d ? d.replace(/at.*/, 'taken') : 'nobody there'}; then tunnel ${t2 ? 'taken' : no.size ? 'REFUSED ' + [...no] + ' at depth ' + deep : 'not needed'}; ${word(r)}`]); }
  console.log(`first pit at ${digX}, ${fps} fps\n` + stretches(rows)); }
