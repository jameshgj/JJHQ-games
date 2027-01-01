// Part d: after every wrong first Build, how wide is the window for the second (the last) one? A left-walker at x 225..355 (any height) every 2 units.
import {newGame, tick, clone, R} from './lib.mjs'; import {tapWhen, crossing} from './common.mjs';
const up = (s) => { const e = s.time + 22; while (s.time < e) { tick(s); if (s.lems.some((b) => b.alive && b.x < 226 && b.x > 217 && b.y <= 377)) return true; } return false; };
let worst = null; const lines = [];
for (const [dir, xs] of [[1, [335, 325, 315, 305, 295, 285, 275, 265, 255, 245, 235]], [-1, [290, 288, 280, 276, 272, 268, 264, 260, 256, 252, 248]]]) for (const x of xs) {
  const s = newGame(), r = tapWhen(s, crossing(x, dir, 399, 401), 'build', 30); if (!r?.ok) { lines.push(`${x}${dir > 0 ? '>' : '<'} refused`); continue; } while (r.b.state === 'build') tick(s);
  let ok = 0, no = 0, ref = 0; const good = [];
  for (let x2 = 355; x2 >= 229; x2 -= 2) { const c = clone(s), q = tapWhen(c, crossing(x2, -1, 330, 401), 'build', 25); if (!q) continue; if (!q.ok) { ref++; continue; } while (q.b.state === 'build') tick(c); if (up(c)) { ok++; good.push(x2); } else no++; }
  const runs = []; for (const g of good) { const l = runs.at(-1); if (l && l[1] - g === 2) l[1] = g; else runs.push([g, g]); }
  lines.push(`first ${x}${dir > 0 ? '>' : '<'}: second works from ${runs.map((q) => q[0] === q[1] ? q[0] : q[0] + '..' + q[1]).join(', ')}  (fails ${no}, refused ${ref})`); if (!worst || ok < worst[1]) worst = [`${x}${dir > 0 ? '>' : '<'}`, ok]; }
console.log(lines.join('\n')); console.log('narrowest after first', worst[0], ':', worst[1] * 2, 'units in all');
