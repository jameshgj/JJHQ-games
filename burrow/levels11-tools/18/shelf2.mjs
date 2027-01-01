// shelf2.mjs: one Build tapped on every walker on the shelf, every 0.2 s of the solution's game; the solution is carried on after it.
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
import {open, close} from './build2.mjs';
const tally = {}, who = {}, bad = [];
for (let t = 0.8; t < 31; t += 0.2) for (let id = 0; id < 10; id++) {
  const r = play([...open, {job: 'build', when: (b, s) => s.time >= t && s.time < t + 0.05 && b.id === id && at(b, T) && b.x > L - 1 && b.x < RL + 1}, ...close,
    {job: 'build', after: [99], when: () => false}], {end: 120});
  const a = r.acts[4]; if (!a) continue;
  const k = a.ok ? r.lost + ' lost' : 'refused: ' + a.why; tally[k] = (tally[k] || 0) + 1;
  if (a.ok && r.lost) { const one = r.lost === 1 ? 'one: ' : 'more: '; who[one + (t < 11 ? 'before the left guard stands' : 'both guards up')] = (who[one + (t < 11 ? 'before the left guard stands' : 'both guards up')] || 0) + 1; if (r.lost > 1) bad.push({t: +t.toFixed(1), id, x: a.x, dir: a.dir, lost: r.lost, deaths: r.deaths.slice(0, 2)}); }
}
console.log(tally, who); for (const b of bad.slice(0, 14)) console.log(JSON.stringify(b)); console.log('more than one lost:', bad.length);
