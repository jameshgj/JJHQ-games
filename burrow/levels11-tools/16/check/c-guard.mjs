// Part c/d: the Guard on the k-th lemming that crosses x beyond the wall (walking left), then my player; with and without the rescue from the pit.
import {newGame, tick, band} from './lib.mjs'; import {carryOn, inPit} from './player.mjs'; import {ranges, tapWhen, crossing, res, leftOf} from './common.mjs';
const start = (bx, tx) => { const s = newGame(), r = tapWhen(s, crossing(bx, -1, 399, 401), 'build', 30); while (r.b.state === 'build') tick(s); tapWhen(s, crossing(tx, -1, 340, 392), 'tunnel', 30); return s; };
const kth = (k, x, y0, y1) => { const f = crossing(x, -1, y0, y1, (b) => !seen.has(b.id)), seen = new Set(); return (s) => { const b = f(s); if (!b) return null; seen.add(b.id); return seen.size === k ? b : null; }; };
for (const [name, y0, y1, xs] of [['RIDGE', 400, 410, [156, 57]], ['SHELF and tunnel', 355, 380, [228, 155]]])
  for (const k of [1, 2, 3, 5]) { const rows = [], t = [];
    for (let x = xs[0]; x >= xs[1]; x--) { const s = start(346, 234), r = tapWhen(s, kth(k, x, y0, y1), 'guard', 40);
      if (!r) { rows.push([x, 'nobody crosses']); continue; } if (!r.ok) { rows.push([x, 'refused: ' + s.refusal.text]); continue; }
      const t0 = s.time; const pitAt = new Set(); const gid = r.b.id; while (s.time < t0 + 14) { tick(s); for (const b of s.lems) if (b.alive && inPit(b)) pitAt.add(b.id); }
      carryOn(s); t.push(s.time); const inP = pitAt.size;
      rows.push([x, `${inP} in the pit, ends ${res(s)} ${leftOf(s)}`]); }
    console.log(name, 'guard on number', k, '\n   ' + ranges(rows), '\n   longest game', Math.max(0, ...t).toFixed(0), 's'); }
