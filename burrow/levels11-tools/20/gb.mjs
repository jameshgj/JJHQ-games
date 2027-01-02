// THE SECOND GUARD, in the last room. The slope is begun by each walker going up the bank, at every 6th frame of 12 s; then the
// guard is given to the 1st, 2nd, 3rd, 4th one on the way to the well, at every 10th frame from its landing to the lip.
import {R, G, F, at, way, fresh, clone, demo, play, room, tally} from './lib20.mjs';
const s = fresh(); while (!s.sent.tunnel2) { demo(s, ['slant', 'guard2']); R.step(s, F); }
const res = {1: [], 2: [], 3: [], 4: []}, gaps = []; let slants = 0, win = [];
for (let n = 0; s.time < Number(process.argv[2] || 75); n++) {
  if (n % 6 === 0) for (const b of s.lems) {
    if (!b.alive || b.state !== 'walk' || way(b) < 0 || room(b) !== 'ice') continue;
    const c = clone(s); if (!R.give(c, c.lems[b.id], 'slant')) continue;
    c.sent.slant = 1; slants++;
    let first = null;
    for (let m = 0; c.time < s.time + 60 && !c.lost; m++) {
      demo(c, ['guard2']); R.step(c, F);
      const on = c.lems.filter((l) => l.alive && l.state === 'walk' && room(l) === 'last' && way(l) > 0).sort((p, q) => at(q) - at(p));
      if (!on.length) continue;
      if (!first) { first = {t: c.time, x: at(on[0])}; }
      if (at(on[0]) > G.b0 - 1) { win.push(c.time - first.t); break; }
      if (on.length > 1 && m % 10 === 0) gaps.push(at(on[0]) - at(on[1]));
      if (m % 10 === 0) for (const k of [1, 2, 3, 4]) { const l = on[k - 1]; if (!l) continue; const e = clone(c); if (R.give(e, e.lems[l.id], 'guard')) { e.sent.guard2 = 1; play(e); res[k].push(e.home); } }
    }
  }
  demo(s, ['slant', 'guard2']); R.step(s, F);
}
console.log('slopes begun', slants, '| seconds from the first landing to the lip:', Math.min(...win).toFixed(1), 'to', Math.max(...win).toFixed(1));
for (const k of [1, 2, 3, 4]) console.log('guard on number', k, ':', res[k].length, 'plays:', tally(res[k].map((h) => h + ' home')));
gaps.sort((a, b) => a - b); console.log('units between the first two: median', gaps[gaps.length >> 1]?.toFixed(1), ' under 3:', (100 * gaps.filter((g) => g < 3).length / gaps.length).toFixed(0) + '%');
