// pace.mjs: for a spawn interval and a first guard at xg: who comes back first and second to the left lip, how far apart, and at the right lip
import {R, level, cells, T, L, RL, S} from './lib.mjs';
const rows = [];
for (const every of [0.9, 1.0, 1.2, 1.35, 1.5]) for (const xg of [262, 300, 340, 380, 400, 412]) {
  const lv = structuredClone(level); lv.spawn.every = every;
  const s = R.createGame(lv, cells); const order = []; let gap01 = null, over = 0, lead = null, harm = null;
  while (s.time < 60 && order.length < 3) {
    const g0 = s.lems[0]; if (g0 && !g0.glide) { s.counts.glide = 1; R.give(s, g0, 'glide'); }
    const g1 = s.lems[1]; if (g1 && g1.state === 'walk' && g1.x >= xg) { gap01 = +(g0.x - g1.x).toFixed(0); R.give(s, g1, 'guard'); }
    const [b2, b3] = [s.lems[2], s.lems[3]];
    if (b2 && b3 && b2.dir < 0 && b3.dir < 0 && b2.y === T && b3.y === T) { const l = b2.x < b3.x ? 2 : 3; if (lead && l !== lead) over++; lead = l; }
    // from when on is nobody left of the second one coming back?
    if (b3 && b3.dir < 0 && harm === null && s.spawned === 10 && s.lems.slice(4).every((l) => l.x > b3.x)) harm = Math.round(b3.x);
    for (const b of s.lems.slice(2)) if (b.y > T + 1 && !order.some((o) => o.id === b.id)) order.push({id: b.id, t: s.time});
    R.step(s, 1 / 60);
  }
  rows.push({every, xg, 'guard is behind scout by': gap01, order: order.map((o) => '#' + o.id).join(' '), 'gap 1-2 (s)': +(order[1].t - order[0].t).toFixed(2), 'gap 2-3 (s)': +(order[2].t - order[1].t).toFixed(2), overtakes: over, 'second is clear from x': harm});
}
console.table(rows);
