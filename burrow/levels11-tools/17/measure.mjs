// The numbers for points a to e, where Level 17 has water: the pond (the Guard) and the lower lake (the Build).
import {R, fresh, clone, carryOn, end, F, Y0, S, W, XC, XO, XW, XE, level, cells, LOW, XT} from './lib17.mjs';
const sol = (x, y) => cells[y * 480 + x] & 1, hard = (x, y) => cells[y * 480 + x] & 2, wat = (x, y) => cells[y * 480 + x] & 4;
// a. both waters are open, their edges in view
const first = (x, y0) => { for (let y = y0; y < 1040; y++) if (sol(x, y) || wat(x, y)) return (wat(x, y) ? 'water' : 'ground') + ' at ' + y; };
console.log('a  pond: from the slot at x', W - 2, first(W - 2, 425), '| x', W + 2, first(W + 2, 425), '| lake: balcony x', XW - 2, first(XW - 2, 530), '| x', XW + 2, first(XW + 2, 530));
// b. no taps
let s = fresh(), t0 = null; while (!s.over && s.time < 60) { R.step(s, F); if (t0 === null && s.lems.length) t0 = s.time; }
console.log('b  no taps: first out', t0.toFixed(2), 's; deaths', s.deaths.slice(0, 4).map((d) => (d.t - t0).toFixed(2) + ' s after').join(', '), '; home', s.home);
// c. the Guard on the 1st, 2nd, 3rd, 4th lemming, at every half unit from the burrow to the water
for (const id of [0, 1, 2, 3]) {
  const runs = []; 
  for (let x = 146; x < W; x += id ? 4 : 1) { const s = fresh(); let g = null; while (g === null && s.time < 40) { const b = s.lems[id]; if (b && b.alive && b.x >= x && b.dir > 0) g = R.give(s, b, 'guard') ? {x: b.x, t: s.time - t0} : 'no'; else if (b && !b.alive) break; R.step(s, F); } if (!g || g === 'no') continue; carryOn(s); const l = runs.at(-1); if (l && l.h === s.home) { l.x1 = g.x; l.t1 = g.t; } else runs.push({h: s.home, x0: g.x, x1: g.x, t0: g.t, t1: g.t}); }
  console.log('c  Guard on lemming', id + 1, ':', runs.map((r) => `x ${r.x0.toFixed(0)}..${r.x1.toFixed(0)} (${r.t0.toFixed(1)}..${r.t1.toFixed(1)} s after the first is out): ${r.h} home`).join(' ; '));
}
// the first tap of all at 8 s
{ const s = fresh(); while (s.time < t0 + 8) R.step(s, F); const b = s.lems[0]; console.log('c  first tap 8 s after the first is out: lemming 1 at x', b.x.toFixed(0), R.give(s, b, 'guard') ? 'taken' : 'refused', '->', (carryOn(s), end(s))); }
// d. the Build on the balcony, late by so many seconds after the front walker first could take it (right at the brink where it must)
const base = (react, from) => { const s = fresh(); let open = null, out = null; carryOn(s, {guardAt: 214, onStep: (q) => { if (open === null && [8, 16, 24, 32, 40, 48, 56].some((k) => !R.isSolid(q, XC - 2, S - k))) open = q.time; if (out === null && q.lems.some((b) => b.alive && b.x >= XO - 3 && Math.abs(b.y - S) < 6)) out = q.time; }}); return {s, open, out}; };
{ const {s, open, out} = base(); console.log('d  the tunnel opens at', open.toFixed(1), 's; the first walker reaches the balcony', (out - open).toFixed(1), 's later; from there', ((XW - XO + 3) / 24).toFixed(1), 's to the brink'); }
for (const late of [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15]) {
  const s = fresh(); let out = null, done = false;
  const keep = s.counts.build; s.counts.build = 0;
  carryOn(s, {onStep: (q) => { if (out === null && q.lems.some((b) => b.alive && b.x >= XO - 3 && Math.abs(b.y - S) < 6)) out = q.time; if (!done && out !== null && q.time >= out + late) { q.counts.build = keep; done = true; } }});
  console.log('d  Build', late, 's after the first walker steps out on the balcony: home', s.home, 'lost', s.lost);
}
