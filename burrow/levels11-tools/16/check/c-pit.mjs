// Part c/d: the rescue. No Guard (or a wasted one): the whole band is in the pit, one Build and one Tunnel left. The Build at every x, both ways; then the Tunnel.
import {newGame, act, tick, clone, band} from './lib.mjs'; import {carryOn, inPit, climbs} from './player.mjs'; import {ranges, tapWhen, crossing, res, leftOf} from './common.mjs';
const base = newGame(); tapWhen(base, crossing(346, -1, 399, 401), 'build'); tapWhen(base, crossing(235, -1, 360, 386), 'tunnel');
while (!base.lems.every((b) => b.alive && inPit(b)) || base.lems.length < 10) tick(base);
console.log('all ten in the pit at', base.time.toFixed(1), 's, tray', leftOf(base));
for (const dir of [1, -1]) { const rows = [], t = [];
  for (let x = 12; x <= 66; x++) { const s = clone(base), r = tapWhen(s, crossing(x, dir, 440, 470), 'build', 40);
    if (!r) { rows.push([x, 'nobody crosses']); continue; } if (!r.ok) { rows.push([x, 'refused: ' + s.refusal.text]); continue; }
    carryOn(s, {guard: false}); t.push(s.time); rows.push([x, `ends ${res(s)} ${leftOf(s)}`]); }
  console.log(dir > 0 ? 'Build walking RIGHT' : 'Build walking LEFT', '\n   ' + ranges(rows), '\n   longest', Math.max(0, ...t).toFixed(0), 's'); }
// the Tunnel in the pit, at every x, on the stair begun at x 20 and on the floor
const s0 = clone(base); const r0 = tapWhen(s0, crossing(20, 1, 460, 470), 'build'); while (r0.b.state === 'build') tick(s0);
for (const dir of [1, -1]) { const rows = []; for (let x = 12; x <= 66; x++) { const s = clone(s0), r = tapWhen(s, crossing(x, dir, 440, 470), 'tunnel', 40);
    if (!r) { rows.push([x, 'nobody crosses']); continue; } if (!r.ok) { rows.push([x, 'refused: ' + s.refusal.text]); continue; } carryOn(s, {guard: false}); rows.push([x, `taken, ends ${res(s)} ${leftOf(s)}`]); }
  console.log(dir > 0 ? 'Tunnel walking RIGHT (after a stair from x 20)' : 'Tunnel walking LEFT', '\n   ' + ranges(rows)); }
{ const s = clone(base), r = tapWhen(s, crossing(40, 1, 460, 470), 'tunnel'); console.log('Tunnel on the pit floor, no stair:', r.ok ? 'taken' : 'refused: ' + s.refusal.text); }
