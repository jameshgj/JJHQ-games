// sb1.mjs: two replays of a Build on the shelf with both guards standing: who is lost, from where
import {R, level, cells, T, FT, DEMO, frame, newGame} from './lib2.mjs';
for (const [when, id, dir] of [[11, 0, 0], [11, 4, -1], [11, 4, 1], [11.5, 6, 1], [10.43, 5, -1]]) {
  const s = newGame(), done = []; while (s.time < when) frame(s, DEMO, done);
  const b = s.lems.find((l) => l.state === 'walk' && l.y === T && (dir === 0 || l.dir === dir) && (!id || l.id >= id)); if (!b) continue;
  const at = [Math.round(b.x), b.dir, b.id]; if (!R.give(s, b, 'build')) continue;
  const last = {}; const out = [];
  while (!s.over && !s.stuck && s.time < 150) { frame(s, DEMO, done); for (const l of s.lems) { if (l.state === 'walk') last[l.id] = [Math.round(l.x), Math.round(l.y), l.dir]; if (l.state === 'dead' && l.how && !out.some((o) => o.id === l.id)) out.push({id: l.id, builder: l.id === at[2], leftGroundAt: last[l.id], t: +s.time.toFixed(1)}); } }
  console.log('Build at t', when, 'to #' + at[2], 'x', at[0], at[1] > 0 ? '>' : '<', '-> home', s.home, 'lost', s.lost, JSON.stringify(out.slice(0, 3)));
}
