// The replays named in REPORT.md, played again from lemming number, place and direction alone. node replays.mjs
// (Level step-by-step, 60 steps a second. A tap falls on the first step at which that lemming has reached that x.)
import {play, brief, showTaps} from './lib.mjs';
const R = 1, L = -1;
const tap = (job, n, x, dir, after = 0) => ({job, id: n - 1, x, dir, after});
const let_go = (t) => ({job: 'release', pick: (s) => s.time >= t ? s.lems.find((b) => b.alive && b.state === 'guard') ?? null : null});
const run = (name, want, taps, o = {}) => {
  const r = play(taps, {until: 130, stopStuck: false, ...o});
  const got = `home ${r.home}, lost ${r.lost}`;
  console.log(`${got === want ? 'ok  ' : 'DIFF'} ${name}: ${brief(r)}\n      ${showTaps(r).replaceAll('\n    ', '\n      ')}` + (r.lost ? '\n      lost: ' + r.events.filter((e) => e.type === 'lost').map((e) => `${e.t}s x ${e.x}`).join(', ') : ''));
};
run('R1 no Guard, ten home', 'home 10, lost 0', [tap('build', 1, 412.2, R), tap('build', 2, 252.8, L), tap('build', 2, 131.8, L, 20)]);
run('R2 no Guard, the other window', 'home 10, lost 0', [tap('build', 1, 422.2, R), tap('build', 2, 252.8, L), tap('build', 2, 131.8, L, 20)]);
run('R3 the bridge 2 units further back: all ten die in a gap of 2', 'home 0, lost 10', [tap('build', 1, 420, R)]);
run('R4 the hint followed from x 190: both Builds taken, no way back', 'home 0, lost 0', [tap('guard', 1, 300, R), tap('build', 2, 190.2, L), tap('build', 6, 84.5, L, 17), tap('build', 5, 250.4, L, 23)]);
run('R5 first stair x 206, second at its top: the band drops through a gap of 3 at the rock', 'home 0, lost 0', [tap('guard', 1, 300, R), tap('build', 2, 206.5, L), tap('build', 8, 150.5, L, 16)]);
run('R6 a Build to one walking right, 50 before the Guard: the builder goes through the Guard and dies', 'home 0, lost 1', [tap('guard', 1, 300, R), tap('build', 3, 250.4, R)]);
run('R7 the only Guard let go at 12 s', 'home 1, lost 9', [tap('guard', 1, 300, R), tap('build', 2, 250.4, L), let_go(12), tap('build', 7, 134.3, L, 15)]);
run('R8 Guard at the burrow in the first 0.02 s, wrong-way Build: the stair leads over the Guard', 'home 0, lost 9', [tap('guard', 1, 250.6, R), tap('build', 2, 123.4, R)]);
run('R9 two slips: the neighbour gets the Guard, a wrong-way Build; still eight home', 'home 8, lost 2', [tap('guard', 2, 300, R), tap('build', 4, 261.8, R), tap('build', 6, 246.2, L, 10), tap('build', 8, 130.6, L, 24), let_go(45.6)]);
run('R10 my good game', 'home 10, lost 0', [tap('guard', 1, 300, R), tap('build', 2, 250.4, L), tap('build', 7, 134.3, L, 15), let_go(43)]);
