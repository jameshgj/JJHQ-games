// The moments of the page shots (Level 18). n names the file shot<n>.jpg; cond is an expression on G = window.__demo; cam is
// the middle of a close view (z 2.05). The lists run forward in time, so the order in a list is the order of the game.
const live = 'G.lems.filter((l) => l.alive)';
export const FIRST = [      // the level's own demo (window.__showMe())
  {n: 1, pre: 'G.time >= 2.9', cond: 'G.spawned >= 3 && G.time >= 3.4'},
  {n: 2, cond: live + '.some((l) => l.glide && l.state === "fall" && l.x > 422 && l.y >= 430)', cam: [363, 440]},
  {n: 3, cond: live + '.some((l) => l.glide && l.state === "fall" && l.x < 158 && l.y >= 425)', cam: [125, 428]},
  {n: 5, cond: live + '.some((l) => l.state === "tunnel" && l.x <= 228 && l.x >= 214 && l.y > 590)', cam: [245, 575]},
  {n: 4, cond: live + '.some((l) => l.state === "build" && l.q >= 6)', cam: [120, 455]},
  {n: 6, cond: live + '.some((l) => l.state === "fall" && !l.glide && l.x <= 158 && l.y >= 385 && l.y < 405) && ' + live + '.filter((l) => l.state === "walk" && l.x < 150 && l.y > 390 && l.y < 450).length >= 3', cam: [125, 420]},
  {n: 7, cond: live + '.filter((l) => l.state === "walk" && l.dir > 0 && l.x > 170 && l.x < 245 && l.y >= 600).length >= 2 && ' + live + '.some((l) => l.state === "walk" && l.dir > 0 && l.x >= 206 && l.x < 214 && l.y >= 606)', cam: [218, 575]},
  {n: 8, cond: 'G.door > 0.9 && (' + live + '.some((l) => l.state === "exit" && l.t > 0.15) || G.parting.some((p) => p.t < 0.6))', cam: [363, 575]},
];
export const SECOND = [     // no taps at all
  {n: 9, cond: live + '.some((l) => l.state === "fall" && l.x > 422 && l.y >= 466 && l.y < 482)', cam: [363, 460]},
];
export const THIRD = [      // only the demo's first guard
  {n: 10, cond: live + '.some((l) => l.state === "fall" && l.x < 157 && l.y >= 445 && l.y < 462)', cam: [117, 445]},
];
