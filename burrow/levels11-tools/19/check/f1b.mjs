// claim f, slip 1: the FIRST one digs (all ten penned). At 25 s one tunnels right and gets the glider; D seconds later somebody in the
// tunnel (not the tunneller) digs; then the sensible game goes on. How late may that Dig come, and how well must it be aimed?
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
import {game, word, walk, inHole} from './bot.mjs';
const rnd = createRandom(5), digXs = [183, 189, 195, 201, 207, 213, 219, 225, 229], tab = {};
for (let D = 0.5; D <= 11; D += 0.5) { const c = {};
  for (const digX of digXs) for (let k = 0; k < 1; k++) { const S = {}; const pick = 0.999;
    const r = game({digId: 0, digX, glideX: 1e9, noGlide: true, max: 330, t0: 0, extra: (s, a) => {
      const L = s.lems; if (!S.t && s.time >= 25) { const b = L.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0 && q.land <= 0); if (b && a.give(b, 'tunnel')) { S.t = s.time; S.id = b.id; S.wall = Math.max(...L.filter(inHole).map((q) => q.x)) + 2; } }
      if (S.t && !S.g && s.time > S.t + 0.5) S.g = a.give(L[S.id], 'glide');
      if (S.t && !S.d && s.time >= S.t + D) { const c2 = L.filter((q) => q.id !== S.id && walk(q) && inHole(q) && q.y < 400 && q.x > S.wall + 1 && q.x < 262); c2.sort((p, q) => p.x - q.x); if (c2.length) { const b = c2[Math.floor(pick * c2.length)]; S.d = a.give(b, 'dig'); S.x = b.x; } } }});
    const v = S.d ? (r.home >= 8 ? r.home + ' home' : '<8') : 'no Dig taken'; c[v] = (c[v] ?? 0) + 1; }
  tab[D] = c; }
for (const k of Object.keys(tab).sort((a, b) => a - b)) console.log(`Dig ${k}s after the Tunnel:`, JSON.stringify(tab[k]));
