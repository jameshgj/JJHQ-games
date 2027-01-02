// The moments of the page shots, as conditions on the game's own state G. Shared by pageshots.mjs and sim_moments.mjs.
const alive = 'G.lems.filter((l) => l.alive)';
const some = (c) => `${alive}.some((l) => ${c})`;
const many = (c, n) => `${alive}.filter((l) => ${c}).length >= ${n}`;
const guard = some("l.state === 'guard'");
// n: shot number; cond; cam: [x, y] in level units at zoom 2.05, or null for the page's own opening view
export const FIRST = [
  {n: 1, pre: 'G.time >= 3.0', cond: `G.time >= 4.6 && ${many('true', 4)}`, cam: null},
  {n: 2, cond: some("l.state === 'build' && l.q >= 6"), cam: [282, 352]},
  {n: 3, cond: some("l.state === 'tunnel' && l.x < 197 && l.x > 185"), cam: [222, 362]},
  {n: 4, cond: `${guard} && ${some("l.state === 'fall' && l.x < 160 && l.y > 382 && l.y < 405")}`, cam: [150, 385]},
  {n: 5, cond: some("l.state === 'fall' && l.x > 152 && l.x < 190 && l.y > 462 && l.y < 490"), cam: [180, 462]},
  {n: 6, cond: `G.door > 0.95 && ${many("l.state === 'walk' && l.y > 505 && l.x > 250 && l.x < 366", 3)}`, cam: [330, 480]},
  {n: 7, cond: "(G.parting || []).some((q) => q.t - q.b.wave > 1.17 && q.t - q.b.wave < 1.25) && !G.lems.some((l) => l.alive && l.x > 348 && l.x < 396 && l.y > 500)", cam: [372, 492]},
];
// the second game: the stair and the tunnel as in the demo, nobody made Guard
export const SECOND = [{n: 8, cond: many("l.state === 'walk' && l.y > 455 && l.x < 66", 7), cam: [90, 420]}];
