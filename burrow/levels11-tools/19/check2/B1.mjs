// B1: the one Build the chute takes (x 271-272, walking up it, so only after a Guard on the chute turned them): what it does
import {level, mask, createGame, step, give, release} from './lib.mjs'; import {zone} from './w.mjs'; import {game} from './bot.mjs';
const T = {}; let n = 0;
for (const gx of [276, 284, 292, 300, 308, 314]) for (const who of [2, 3, 5, 9]) for (const X of [271.2, 271.9, 272.6]) for (const rel of [30, 45]) for (const pit of [0, 1]) {
  let gd = 0, bt = null, rl = 0, pieces = 0;
  const r = game({max: 170, pit: false, guard: false, noTunnel: true, extra: (s, api) => { const a = s.lems[1], b = s.lems[who];
    if (!gd && a && a.state === 'walk' && a.x >= gx && a.y > 292) gd = api.give(a, 'guard');
    if (gd && !bt && b && b.state === 'walk' && b.dir < 0 && zone(b) === 'chute' && b.x <= X && b.x > 270) { if (api.give(b, 'build')) bt = s.time; }
    if (pit && bt && s.counts.dig === 2 && s.time > bt + 3) { const d = s.lems.find((q) => q.state === 'walk' && zone(q) === 'run' && q.x > 190 && q.x < 220 && q.dir > 0); if (d) api.give(d, 'dig'); }
    if (gd && !rl && s.time > Math.max(rel, (api.st.floor || 0) + 3)) rl = api.rel(a); }});
  n++; const c = {}; for (const b of r.s.lems) if (b.alive) c[zone(b)] = (c[zone(b)] ?? 0) + 1;
  const k = `build ${bt ? 'taken' : 'never'}, left ${r.s.counts.build}, pit ${pit}: home ${r.home} lost ${r.lost} ${JSON.stringify(c)}`; (T[k] ??= []).push(`gx${gx} #${who} X${X} rel${rel}`); }
console.log(n, 'games'); for (const k in T) console.log(T[k].length, 'x', k, ' e.g.', T[k][0]);
