import {game, word, walk, inHole} from './bot.mjs';
const c = {}; const bad = [];
for (const digX of [182, 190, 200, 210, 220, 228]) for (const gap of [0.1, 0.3, 0.6, 1, 2, 3, 5]) for (const dir of [1, -1]) { let t1, d2;
  const r = game({digX, oneTunnel: true, max: 330, extra: (s, a) => { if (a.st.tunnelAt && !d2 && s.time >= a.st.tunnelAt + gap) { const b = s.lems.find((q) => walk(q) && inHole(q) && q.dir === dir); if (b) { d2 = a.give(b, 'tunnel') ? 'taken' : 'refused'; } } }});
  const v = `second Tunnel ${d2}: ${word(r)}`; c[v] = (c[v] ?? 0) + 1; if (r.home < 10) bad.push([digX, gap, dir, word(r)]); }
console.log('Tunnel doubled in one pit', c, bad.slice(0, 4));
