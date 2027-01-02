// One odd tap in a sensible game: `job` given at a random moment (uniform over the game) to a random lemming that can take it, and the bot goes on.
// usage: node e3.mjs job games seed [fps]     prints by zone: games and the spread of homes; then the worst few
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
import {game, word, walk, where} from './bot.mjs';
const [job, n = '300', seed = '1', fps = '30'] = process.argv.slice(2), rnd = createRandom(+seed * 977 + job.length * 13), z = {}, bad = [];
for (let g = 0; g < +n; g++) {
  const t0 = 1 + rnd() * 112, who = Math.floor(rnd() * 10), floorJob = job === 'slant' ? 'dig' : rnd() < 0.5 && job !== 'dig' ? 'dig' : 'slant'; let at = null;
  const r = game({fps: +fps, floorJob, max: 330, extra: (s, a) => { if (at || s.time < t0) return;
    for (let k = 0; k < 10 && !at; k++) { const b = s.lems[(who + k) % 10]; if (b && walk(b)) { const w = where(b), x = b.x, y = b.y, d = b.dir; if (a.give(b, job)) { if (job === 'build' && w === 'slope') a.st.built = s.time; at = {w, x: +x.toFixed(1), y: Math.round(y), d, t: +s.time.toFixed(2), id: b.id}; } } } }});
  if (!at) continue;
  const k = at.w + (at.d > 0 ? ' >' : ' <'); ((z[k] ??= {})[r.home] ??= 0); z[k][r.home]++;
  if (r.home < 8) bad.push({home: r.home, lost: r.lost, ...at, left: r.left.slice(0, 90)});
}
console.log(job, 'by zone {homes: games}'); for (const k of Object.keys(z).sort()) console.log('  ', k.padEnd(10), JSON.stringify(z[k]));
bad.sort((a, b) => a.w < b.w ? -1 : 1); let last = '', c = 0; for (const b of bad) { c = b.w + b.d === last ? c + 1 : 0; last = b.w + b.d; if (c < 3) console.log('    ', JSON.stringify(b)); }
