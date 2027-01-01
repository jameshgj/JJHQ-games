// Part c: the Tunnel at every x on (or before) the finished stair; stairs begun at 350, 330, 310, 295. Then half-built stairs.
import {newGame, tick, band} from './lib.mjs'; import {carryOn, climbs} from './player.mjs'; import {ranges, tapWhen, crossing, res, leftOf} from './common.mjs';
const how = (s, r) => { let t0 = s.time, w = 0; while (r.b.aim && s.time - t0 < 30) tick(s); w = s.time - t0; return w; };
for (const bx of [350, 330, 310, 295]) { const rows = []; let maxWalk = 0;
  for (let x = 355; x >= 218; x--) { const s = newGame(), r0 = tapWhen(s, crossing(bx, -1, 399, 401), 'build', 30); while (r0.b.state === 'build') tick(s);
    const r = tapWhen(s, crossing(x, -1, 340, 401), 'tunnel', 30); if (!r) { rows.push([x, 'nobody crosses']); continue; }
    if (!r.ok) { rows.push([x, 'refused: ' + s.refusal.text]); continue; }
    const t2 = s.counts.tunnel; maxWalk = Math.max(maxWalk, how(s, r)); const back = s.counts.tunnel > t2; carryOn(s);
    rows.push([x, `taken${back ? ', given back' : ''}, ends ${res(s)} ${leftOf(s)}`]); }
  console.log('stair begun at', bx, '\n   ' + ranges(rows), '\n   longest walk to the wall', maxWalk.toFixed(1), 's'); }
// half-built: Tunnel on the first left-walker that is on the stair while the builder is still laying piece n
const rows = [];
for (let q = 1; q <= 12; q++) { const s = newGame(), r0 = tapWhen(s, crossing(346, -1, 399, 401), 'build', 30), B = r0.b; while (B.state === 'build' && B.q < q) tick(s);
  const r = tapWhen(s, (g) => g.lems.find((b) => b !== B && b.alive && b.state === 'walk' && !b.aim && b.turn <= 0 && b.dir < 0 && b.y < 400), 'tunnel', 20);
  if (!r) { rows.push([q, 'nobody']); continue; } if (!r.ok) { const w = s.refusal.text; carryOn(s); rows.push([q, `refused: ${w} then ends ${res(s)} ${leftOf(s)}`]); continue; }
  const t2 = s.counts.tunnel; how(s, r); carryOn(s); rows.push([q, `taken${s.counts.tunnel > t2 ? ', given back' : ''}, ends ${res(s)} ${leftOf(s)}`]); }
console.log('while the builder lays piece n\n   ' + ranges(rows));
