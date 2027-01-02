// Guard given k steps after he lands in the last passage: to the scout (who = 0), or, the scout being in the hollow, to the n-th of the band who comes down.
// node landBottom.mjs fps  (LEVELDIR=... for another mask)
import {level, mask} from './lib.mjs'; import {game} from './bot.mjs';
export function land(fps, nth, k) { const seen = []; let c = -1, g = null, lateT = null; const r = game({fps, guard: false, early: true, extra: (s, api) => {
    if (nth === 0) { api.c.early = !!g; if (api.st.built && !g) api.c.early = false; }
    for (const b of s.lems) if (b.alive && b.state === 'walk' && b.y === 644 && b.x < 222 && b.dir > 0 && !seen.includes(b)) seen.push(b);
    const b = seen[nth]; if (b && !g && b.alive) { c++; if (c >= k) { const x = b.x; if (api.give(b, 'guard')) g = {id: b.id, x: +x.toFixed(2), t: +s.time.toFixed(2)}; } }
    if (g) { const G = s.lems[g.id]; if (G.state === 'guard' && s.spawned >= 10 && s.lems.every((q) => q === G || !q.alive || q.state === 'exit' || q.y > 655 || (q.y > 620 && q.dir < 0))) { lateT ??= s.time; if (s.time > lateT + 0.5) api.rel(G); } } }});
  return {home: r.home, lost: r.lost, g}; }
if (process.argv[1].endsWith('landBottom.mjs')) { const fps = +(process.argv[2] ?? 60);
  for (const nth of [0, 1, 2, 3]) console.log(`${fps} fps, guard = ${nth ? 'no. ' + nth + ' of the band' : 'the scout'}: ` + Array.from({length: fps / 4 + 1}, (_, k) => { const r = land(fps, nth, k); return `${k}:${r.g ? r.g.x.toFixed(1) + '→' + r.home : '-'}`; }).join(' ')); }
