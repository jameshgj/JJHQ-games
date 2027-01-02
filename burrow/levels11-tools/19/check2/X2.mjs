// the two poor games of X.mjs with Build + Dig looked at again: what became of the spare Tunnel
import {game, walk, inHole} from './bot.mjs';
for (const [digX, b1, x1, t1, b2, x2, t2] of [[190, 3, 296, 60.6, 6, 242, 61.3], [185, 6, 309, 62.2, 7, 241, 62.4]]) for (const sense of [0, 1]) { let a = 0, d = 0, t = 0; const r = game({digX, oneTunnel: !!sense, extra: (s, api) => { const p = s.lems[b1], q = s.lems[b2];
    if (!a && s.time > t1 - 0.06 && walk(p)) a = api.give(p, 'build') ? s.time : 0; if (!d && s.time > t2 - 0.06 && walk(q)) d = api.give(q, 'dig') ? s.time : 0;
    if (sense && d && !t && s.time > d + 8) { const w = s.lems.filter((w) => walk(w) && inHole(w) && w.dir > 0 && w.turn <= 0 && w.y > 360).sort((m, n) => n.x - m.x)[0]; if (w && api.give(w, 'tunnel')) t = s.time; } }});
  console.log(sense ? 'with sense' : 'the bot   ', `${r.home} home, left ${r.out};`, r.told.filter((q) => /^(tunnel|build|dig)/.test(q)).slice(1).join(' | '), 'tunnels left', r.s.counts.tunnel); }
