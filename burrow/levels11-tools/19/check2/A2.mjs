// A2: whole games: Guard to #1 at each place; the scout then builds and opens the floor; the Guard is sent walking (a) when the way is ready, (b) d seconds after he stood.
import {game} from './bot.mjs'; import {zone} from './w.mjs';
const fps = +(process.argv[2] ?? 30), stepT = +(process.argv[3] ?? 0.2);
export function play2(tG, rel, o = {}) { let g = null, tg = null, done = false;
  const r = game({fps, guard: false, pit: false, noTunnel: true, max: 200, ...o, extra: (s, api) => { const b = s.lems[1];
    if (!g && s.time >= tG && b?.alive) { if (api.give(b, 'guard')) { g = {x: b.x, z: zone(b)}; tg = s.time; } }
    if (g && !done && (rel === 'ready' ? api.st.floor && s.time > api.st.floor + 4 : s.time >= tg + rel)) { if (b.alive && b.state === 'guard') api.rel(b); done = true; }
    if (o.ex) o.ex(s, api); }});
  const inH = r.s.lems.filter((b) => b.alive && zone(b) === 'hollow').length; return {g, home: r.home, lost: r.lost, inH, out: r.out, t: r.t, r}; }
if (process.argv[1].endsWith('A2.mjs')) for (const rel of ['ready', 0.04, 0.5, 1, 2, 4, 8]) { const T = {}; let n = 0;
  for (let t = 2.1; t < 13.3; t += rel === 'ready' ? stepT : stepT * 2) { const r = play2(t, rel); if (!r.g) continue; n++; const k = `${r.g.z}: home ${r.home} lost ${r.lost} hollow ${r.inH} elsewhere ${r.out - r.inH}`; (T[k] ??= []).push(+r.g.x.toFixed(0)); }
  console.log(`release ${rel}: ${n} games`); for (const k in T) console.log(`   ${T[k].length} x ${k}   (x ${Math.min(...T[k])}..${Math.max(...T[k])})`); }
