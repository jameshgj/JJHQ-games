// The moments of pageshots.mjs for Level 12. cond is tried on the game's state G after every 1/30 s of page time;
// cam [x, y] closes the camera on that place, pre keeps the page's own view as it was when that first held.
const A = 'G.lems.filter((l) => l.alive)';
const is = (state, more) => `${A}.some((l) => l.state === '${state}' && ${more})`;
export const FIRST = [
  {n: 1, cond: `G.time >= 2.0 && ${A}.length >= 2`},
  {n: 2, cond: `${is('walk', 'l.y < 305 && l.x >= 66 && l.x <= 72')} && ${A}.length >= 3`, cam: [80, 310]},
  {n: 3, cond: is('dig', 'l.y > 303 && l.y < 330 && l.x > 360'), cam: [370, 318]},
  {n: 4, cond: is('tunnel', 'l.y > 420 && l.y < 440 && l.x < 272'), cam: [266, 395]},
  {n: 5, cond: is('fall', 'l.x > 150 && l.x < 182 && l.y > 446 && l.y < 490'), cam: [170, 448]},
  {n: 6, cond: is('tunnel', 'l.y > 550 && l.y < 570 && l.x > 276'), cam: [282, 525]},
  {n: 7, cond: `G.door >= 0.4 && ${A}.filter((l) => l.y > 680).length >= 2`, cam: [285, 660]},
  {n: 8, cond: `G.door > 0.95 && ${A}.some((l) => l.state === 'exit' && l.t > l.wave + 1.06 && l.t < l.wave + 1.16)`, cam: [248, 668]},
];
// the second run: one job of its own, a dig at lid A (the decoy)
export const OWN = [{key: 'digA', job: 'dig', when: (b) => b.state === 'walk' && b.dir > 0 && Math.abs(b.y - 300) < 7 && b.x >= 58 && b.x < 66}];
export const SECOND = [
  {n: 9, cond: `${is('walk', 'l.y > 425 && l.x > 14 && l.x < 88')} && ${A}.length >= 5`, cam: [75, 370]},
];
