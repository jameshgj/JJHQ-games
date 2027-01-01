// The judge's sweep, first Build: every place, walking left; then the solution's own two taps with the two Builds left.
import {play, brief, showTaps} from './lib.mjs';
const near = (x, lo, hi, w = 0.8, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const back = {job: 'release', seq: false, pick: (s) => (s.spawned === 10 && s.home > 0 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
const c = [];
for (let x1 = 73; x1 <= 291; x1 += 3) {
  const r = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(250, 505, 520), 12)}, {job: 'build', pick: idle(near(134, 400, 490), 20)}, back], {until: 170});
  const k = (r.given[1]?.ok ? '' : 'first refused, kept; then ') + `home ${r.home} lost ${r.lost}`; const g = c.at(-1); if (g && g.k === k) g.b = x1; else c.push({k, a: x1, b: x1});
}
console.log('first Build at x1 (left), then Builds x 250 and x 134: ' + c.map((g) => `x ${g.a}..${g.b} ${g.k}`).join(' | '));
// sly ways by hand, no Guard
const lastRight = (lo) => (s) => s.lems.some((o) => o.state === 'build') ? null : s.lems.filter((b) => b.alive && b.state === 'walk' && b.dir > 0 && b.x >= lo && b.x < 430 && b.y >= 502).sort((a, b) => b.x - a.x)[0] ?? null;
const show = (t, taps, o = {}) => { const r = play(taps, {until: 120, stopStuck: false, ...o}); console.log(`${t}\n    ${showTaps(r)}\n    => ${brief(r)}`); };
show('three builders one after another at the lip, as walls', [{job: 'build', id: 0, x: 428, dir: 1}, {job: 'build', pick: lastRight(420)}, {job: 'build', pick: lastRight(420)}]);
show('builder as a wall just outside the burrow, then the two stairs by those it turned', [{job: 'build', id: 0, x: 268, dir: 1}, {job: 'build', pick: near(245, 520, 520)}, {job: 'build', pick: idle(near(128, 400, 490))}]);
show('two builders side by side going right in the tunnel, then one stair', [{job: 'build', id: 0, x: 300, dir: 1}, {job: 'build', id: 1, x: 272, dir: 1}, {job: 'build', pick: near(190, 520, 520)}]);
// a second Build right at the foot of the first: how often is that enough? Guard x 300
let n = 0, w = 0; const hits = [];
for (let x1 = 186; x1 <= 226; x1 += 2) for (const d of [3, 6, 9, 12, 15, 18]) { const r = play([{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: idle(near(x1 - d, 400, 517.5))}], {until: 110}); if (!r.given[2]?.ok) continue; n++; if (r.home >= 8) { w++; hits.push(`${x1}-${d}`); } }
console.log(`second Build within 18 units of the first one's foot, first at x 186 to 226: wins ${w} of ${n}: ${hits.join(' ')}`);
