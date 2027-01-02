// B3 spare Build in the hollow under the chute, by the n-th who walks there; B6 spare Build in the door's niche; D15 spare Dig in the tunnel's floor between pit and hollow.
import {game} from './bot.mjs'; import {zone} from './w.mjs';
const T = {}; const add = (k, r, ex) => { const v = `${r.home} home${r.lost ? ' lost ' + r.lost : ''}${r.out ? ' left ' + r.out : ''}`; ((T[k] ??= {})[v] ??= []).push(ex); };
const nth = (n, ok) => { const seen = []; return (s) => { for (const b of s.lems) if (b.alive && b.state === 'walk' && !b.aim && ok(b) && !seen.includes(b)) seen.push(b); return seen[n - 1]; }; };
for (const digX of [184, 200, 222]) for (const n of [1, 2, 4, 8]) for (let X = 265; X <= 313; X += 6) { const f = nth(n, (b) => zone(b) === 'under' && b.y === 408); let d = null;
  const r = game({digX, extra: (s, api) => { const b = f(s); if (!d && b && b.state === 'walk' && zone(b) === 'under' && b.dir > 0 && b.x >= X) d = api.give(b, 'build') ? 'ok' : 'refused'; }}); add(`hollow Build > ${d}`, r, `pit${digX} n${n} x${X}`); }
for (const n of [1, 2, 5, 9]) for (const X of [86, 83, 80, 77, 74, 71, 69]) { const f = nth(n, (b) => zone(b) === 'last' && b.dir < 0); let d = null;
  const r = game({extra: (s, api) => { const b = f(s); if (!d && b && b.state === 'walk' && b.dir < 0 && b.x <= X) d = api.give(b, 'build') ? 'ok' : 'refused'; }}); add(`niche Build < ${d}`, r, `n${n} x${X}`); }
for (const digX of [184, 200, 222]) for (const n of [1, 2, 4]) for (const X of [236, 242, 248, 254, 260]) for (const wait of [0, 14]) { let d = null, dt = 0; const f = nth(n, (b) => zone(b) === 'pit' && b.x > 232);
  const r = game({digX, floorJob: 'slant', extra: (s, api) => { const b = f(s); if (!d && api.st.tunnelAt && b && b.state === 'walk' && zone(b) === 'pit' && b.dir > 0 && b.x >= X) { d = api.give(b, 'dig') ? 'ok' : 'refused'; dt = s.time; } }}); add(`tunnel-floor Dig ${d}`, r, `pit${digX} n${n} x${X}`); if (wait === 0) break; }
for (const k in T) console.log(k, '|', Object.entries(T[k]).map(([v, e]) => `${e.length} x ${v} (${e[0]})`).join('; '));
