// The player has the idea (second Build near the TOP of the first stair) but begins the first stair at x1. Guard x 300.
// How often does the second do it; and where it does not, at how many places does the third (and last) Build still save the game?
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const G = {job: 'guard', id: 0, x: 300, dir: 1};
console.log('x1: second Build at 6 places in the top third of the first stair -> how many win (9 or more home) | after a failed second: third Build on the stair (every 4 units), places that win / places taken');
for (const x1 of [170, 180, 186, 190, 194, 196, 198, 200, 202, 204, 206, 208, 210, 212, 214, 216, 220]) {
  let win = 0, refused = 0, n = 0, t3 = 0, w3 = 0, failed = 0, some = 0;
  for (const d of [84, 90, 96, 102, 108, 114]) {
    const x2 = x1 - d; n++;
    const r = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x2, 400, 512))}], {until: 120});
    if (!r.given[2] || !r.given[2].ok) { refused++; continue; }
    if (r.home >= 8) { win++; continue; }
    failed++; let any = 0;
    for (let x3 = 78; x3 < x1 - 2; x3 += 4) {
      const q = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x2, 400, 512))}, {job: 'build', pick: idle(near(x3, 400, 517), 26)}], {until: 130});
      if (q.given[3]?.ok) { t3++; if (q.home >= 8) { w3++; any++; } }
    }
    if (any) some++;
  }
  console.log(`${x1}: ${win} of ${n} win, ${refused} refused (no room, kept), ${failed} fail | third: ${w3} of ${t3} places win`);
}
