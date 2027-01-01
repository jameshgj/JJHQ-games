// The whole solution played loosely: every tap anywhere in its window, the Tunnel any time from 1 s after the scout's Build, Slant or Dig for the floor.
import {createRandom} from '/home/claude/work/critter/engine/rules.js'; import {game, walk, inHole} from './bot.mjs';
const rnd = createRandom(77), h = {}; const u = (a, b) => a + rnd() * (b - a);
for (let g = 0; g < 400; g++) { const tT = u(1, 45); let t = null; const o = {fps: [20, 30, 60][g % 3], digX: u(180, 229), glideX: u(75, 260), buildX: u(350, 429), floorJob: rnd() < 0.5 ? 'dig' : 'slant', floorX: u(108, 170), guardX: u(213.5, 333), noTunnel: true, max: 330};
  const r = game({...o, extra: (s, a) => { if (!t && a.st.built && s.time > a.st.built + tT) { const b = s.lems.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0); if (b && a.give(b, 'tunnel')) t = s.time; } }}); h[r.home] = (h[r.home] ?? 0) + 1; if (r.home < 10) console.log(r.home, r.lost, JSON.stringify(o).slice(0, 200), 'tunnel +' + tT.toFixed(1), r.left.slice(0, 80)); if (Object.keys(h).length > 1 && (h[10] ?? 0) < g - 12) break; }
console.log('loose play, games by number home', h);
