// How long are the landing moments in which a Guard is a mistake? First Guard to the first of the band (the scout let go) and to the scout, t seconds after it lands under the shelf; second Guard to the first one down. usage: node holdtest.mjs
import * as L from './lib2.mjs';
const lates = [0, 0.05, 0.1, 0.15, 0.2, 0.24, 0.3, 0.4, 0.6, 1];
const after = (ok, late) => { let f = null, t0 = 0; return (b, s, t) => { if (!ok(b)) return false; if (!f) { f = b; t0 = t; } return b === f && t >= t0 + late - 1e-9; }; };
for (const [t, mk] of [
  ['first Guard to the scout', (late) => ({guard1: {w: after((b) => b.glide && b.dir > 0 && L.room(b) === 'ice floor', late)}})],
  ['first Guard to the first of the band', (late) => ({guard1: {need: ['tunnel2'], w: after((b) => !b.glide && b.dir > 0 && L.room(b) === 'ice floor', late)}, tunnel2: {need: ['build2']}})],
  ['second Guard to the first one down', (late) => ({guard2: {w: after((b) => b.y > 811 && b.y < 813 && b.dir < 0, late)}})]])
  for (const fps of [30, 60]) console.log(t.padEnd(38), '1/' + fps, lates.map((l) => { const rs = [0, 1, 2, 3].map((k) => L.play({P: {b2: 165 + 8 * k, slx: 268 - 7 * k, dx: 290 - 9 * k}, ...mk(l)}, {dt: 1 / fps, maxT: 300, quietFor: 1})); return l + 's:' + rs.map((r) => r.home + (r.lost ? '(-' + r.lost + ')' : '')).join(',') + ' @' + (rs[0].taps.find((x) => x[1] === (t[0] === 's' ? 'guard2' : 'guard1') && x[5] === 'taken') || [])[3]?.split(',')[0]; }).join('  ')); 
