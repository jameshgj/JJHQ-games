// edge.mjs: a Build tapped at every 0.25 of the last 30 units before each edge (on the one scout that gets there), and a fine sweep of the rest
import {R, level, cells, T, L, RL, S} from './lib.mjs';
const tally = {};
for (const dir of [1, -1]) for (let x = dir > 0 ? S : RL - 0.2; dir > 0 ? x < RL : x >= L; x += dir * 0.25) {
  const s = R.createGame(level, cells); while (!s.lems.length) R.step(s, 1 / 30);
  const b = s.lems[0]; Object.assign(b, {x, y: T, dir, state: 'walk', turn: 0, land: 0});
  const ok = R.give(s, b, 'build'), k = (dir > 0 ? 'right ' : 'left ') + (ok ? 'TAKEN' : s.refusal.text); (tally[k] ||= []).push(x);
}
for (const k in tally) console.log(k, tally[k].length, 'places', Math.min(...tally[k]), 'to', Math.max(...tally[k]));
