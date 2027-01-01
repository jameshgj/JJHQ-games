// After a wrong first Slant (to the right, at each of several places): does a second one, given to a walker facing left at each
// place and height, still bring at least eight home? One line per first slope: wins by where the second was given.
import {R, fresh, clone, carryOn, F, Y0} from './lib17.mjs';
for (const x0 of [94, 105, 115, 125, 135, 145]) {
  const s = fresh(); let ok = false;
  while (!ok && s.time < 60) {
    if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
    const b = s.lems.find((b) => b.alive && b.id > 0 && b.state === 'walk' && b.dir > 0 && Math.abs(b.y - Y0) < 3 && b.x >= x0 && b.x < x0 + 1);
    if (b) ok = R.give(s, b, 'slant'); R.step(s, F);
  }
  while (s.lems.some((b) => b.state === 'slant')) R.step(s, F);
  const seen = new Map();
  for (let k = 0; k < 30 * 40; k++) {
    for (const b of s.lems) if (b.alive && b.state === 'walk' && b.dir < 0 && b.x < 175) {
      const key = Math.floor(b.x / 3) + ',' + Math.floor(b.y / 6); if (seen.has(key)) continue;
      const c = clone(s), q = c.lems.find((o) => o.id === b.id); seen.set(key, {x: b.x, y: b.y, r: R.give(c, q, 'slant') ? (carryOn(c).home) : 'no'});
    }
    R.step(s, F);
  }
  const v = [...seen.values()], g = (f) => { const t = v.filter(f), n = (h) => t.filter(h).length; return `${n((o) => o.r >= 8)} win, ${n((o) => o.r === 'no')} refused, ${n((o) => typeof o.r === 'number' && o.r < 8)} fail`; };
  console.log('first at', x0, '| on the floor left of it:', g((o) => o.y < Y0 + 3 && o.x < x0), '| on its slope, upper half:', g((o) => o.y >= Y0 + 3 && o.y < Y0 + 20), '| lower half:', g((o) => o.y >= Y0 + 20 && o.x < 175));
}
