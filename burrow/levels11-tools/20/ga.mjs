// THE FIRST GUARD, given to the scout at every frame from the shelf to the deep drop: what comes of it, by place. usage: node ga.mjs
import {R, G, F, at, way, fresh, clone, demo, play, room, runs, verdict} from './lib20.mjs';
const g = fresh(), rows = [];
while (g.time < 60) { demo(g, ['guard']); const b = g.lems[0];
  if (b?.alive && b.state === 'walk' && room(b) === 'ice') { const c = clone(g); if (R.give(c, c.lems[0], 'guard')) { c.sent.guard = 1; play(c); rows.push({x: +at(b).toFixed(1), t: +g.time.toFixed(2), k: (b.y < G.C - 2 ? 'on the shelf: ' : 'on the floor: ') + verdict(c)}); } }
  R.step(g, F); }
for (const r of runs(rows.sort((p, q) => q.x - p.x), 2)) console.log(r.x0 + ' .. ' + r.x1, '(' + r.n + ')', r.k);
