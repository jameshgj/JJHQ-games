// Item 4: slips a few units off the sensible places, and whether there is a way back. The good game: Guard #1 x 300, Build x 250, Build x 134.
import {play, showTaps, brief} from './lib.mjs';
const L = -1, R = 1;
const near = (x, lo, hi, w = 0.6, dir = L) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const idle = (f, from = 0) => (s) => s.time < from || s.lems.some((o) => o.state === 'build') ? null : f(s);
const back = {job: 'release', pick: (s) => (s.spawned === 10 && !s.lems.some((b) => b.alive && b.state !== 'guard') ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
const G = {job: 'guard', id: 0, x: 300, dir: R}, B1 = {job: 'build', pick: near(250, 520, 520)}, B2 = {job: 'build', pick: idle(near(134, 400, 490))};
const show = (title, taps, o = {}) => { const r = play(taps, {until: 200, ...o});
  console.log(`${title}\n    ${showTaps(r)}\n    => ${brief(r)}${r.lost ? ' | lost: ' + r.events.filter((e) => e.type === 'lost').map((e) => `${e.t}s x ${e.x}`).join(', ') : ''} | Builds left ${r.state.counts.build}`); return r; };
console.log('--- 1 the neighbour gets the Guard'); show('1', [{job: 'guard', id: 1, x: 280, dir: R}, B1, B2, back]);
console.log('--- 2 the Guard at the very lip'); show('2', [{job: 'guard', id: 0, x: 428, dir: R}, B1, B2, back]);
console.log('--- 3 first stair a little too near the rock (x 206), second at its top (x 150)');
show('3', [G, {job: 'build', pick: near(206, 520, 520)}, {job: 'build', pick: idle(near(150, 400, 510))}]);
for (const x3 of [140, 130, 120, 110, 100, 95, 90, 85]) { const r = play([G, {job: 'build', pick: near(206, 520, 520)}, {job: 'build', pick: idle(near(150, 400, 510))}, {job: 'build', pick: idle(near(x3, 400, 515), 34)}, back], {until: 200}); console.log(`   answer: third Build on that stair at x ${r.given[3]?.x} ${r.given[3]?.ok ? '' : r.given[3]?.why}: ${brief(r)}`); }
console.log('--- 4 second Build to a follower while the first is still building (x 190 on the stair)');
show('4', [G, B1, {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build' && o.q >= 8) ? near(195, 400, 516)(s) : null}, back]);
console.log('--- 5 second Build too late: it has dropped off the end and walks on the floor at x 116'); 
show('5', [G, B1, {job: 'build', pick: idle(near(116, 520, 520), 16)}, {job: 'build', pick: idle(near(134, 400, 490))}, back]);
console.log('--- 6 second Build to one UNDER the stair at x 140');
show('6', [G, B1, {job: 'build', pick: idle(near(140, 520, 520), 16)}, {job: 'build', pick: idle(near(134, 400, 490))}, back]);
console.log('--- 7 second Build too low on the stair (x 212)');
show('7a', [G, B1, {job: 'build', pick: idle(near(212, 400, 516))}]);
show('7b answered', [G, B1, {job: 'build', pick: idle(near(212, 400, 516))}, {job: 'build', pick: idle(near(104, 400, 490))}, back]);
console.log('--- 8 first Build to one walking right at x 250'); show('8', [G, {job: 'build', pick: near(250, 520, 520, 0.6, R)}, {job: 'build', pick: idle(near(246, 500, 520))}, {job: 'build', pick: idle(near(130, 400, 490))}, back]);
console.log('--- 9 first Build deep in the tunnel (Guard 400, Build x 370)'); show('9', [{job: 'guard', id: 0, x: 400, dir: R}, {job: 'build', pick: near(370, 520, 520)}, {job: 'build', pick: idle(near(250, 520, 520), 20)}, {job: 'build', pick: idle(near(134, 400, 490))}, back]);
console.log('--- 10 both lemmings of a pair get the first Build (double tap in a crowd)');
show('10', [G, B1, {job: 'build', pick: (s) => { const b = s.lems.find((o) => o.state === 'build'); return b ? s.lems.find((o) => o !== b && o.state === 'walk' && o.dir < 0 && Math.abs(o.x - b.x) < 30 && o.y > 505) ?? null : null; }}, B2, back]);
