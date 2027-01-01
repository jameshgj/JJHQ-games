// Part c: the first Build at every x in the room, both directions; then my careful player goes on.
import {newGame, tick} from './lib.mjs'; import {carryOn, climbs} from './player.mjs'; import {ranges, tapWhen, crossing, res, leftOf} from './common.mjs';
for (const dir of [-1, 1]) { const rows = [], times = [];
  for (let x = 356; x >= 218; x--) { const s = newGame(), r = tapWhen(s, crossing(x, dir, 399, 401), 'build', 30);
    if (!r) { rows.push([x, 'nobody crosses']); continue; } if (!r.ok) { rows.push([x, 'refused: ' + s.refusal.text]); continue; }
    while (r.b.state === 'build') tick(s);
    const up = climbs(s, -1, 352, 400, (a, y) => a < 219.5 && y <= 377); carryOn(s); times.push(s.time);
    rows.push([x, `${up ? 'over the ice' : 'too low'}, ends ${res(s)}, Builds left ${s.counts.build}`]); }
  console.log(dir < 0 ? 'walking LEFT' : 'walking RIGHT', '\n   ' + ranges(rows), '\n   longest game', Math.max(...times).toFixed(0), 's'); }
