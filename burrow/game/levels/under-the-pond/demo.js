// Guard before the water, slant down the other way, past the end of the stone bed, tunnel back under it, a stair from the
// balcony to the far bank, then send the guard home. Each entry is used once, on the first living lemming that matches `when`.

const FLOOR = 440, SHELF = 548;                     // the near floor, and the stone shelf under the pond
const on = (b, y) => b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 6;
const some = (s, f) => s.lems.some((o) => o.alive && f(o));
const first = (b, s, y) => !some(s, (o) => o !== b && o.dir > 0 && on(o, y) && o.x > b.x);           // nobody ahead of it
const low = FLOOR + 66;                             // from here down a tunnel passes under the stone bed
const foot = (b, s) => b.y > low && s.grid.solid[(Math.floor(b.y) - 12) * s.level.size.w + Math.floor(b.x - 9)];     // just turned at the slope's foot

// someone coming the other way, close enough ahead to cross under a finger on its way to b
const oncoming = (b, s) => some(s, (o) => o !== b && o.dir !== b.dir && Math.abs(o.y - b.y) < 40 && (o.x - b.x) * b.dir > -8 && (o.x - b.x) * b.dir < 40);

export default [
  {key: 'guard', job: 'guard', when: (b) => on(b, FLOOR) && b.dir > 0 && b.x >= 214},
  {key: 'slant', job: 'slant', when: (b) => on(b, FLOOR) && b.dir < 0 && b.x <= 144 && b.x > 106},
  {key: 'tunnel', job: 'tunnel', when: (b, s) => s.time > 25 && on(b, b.y) && b.dir > 0 && b.x < 190 && !oncoming(b, s) && foot(b, s) && !some(s, (o) => o.state === 'slant') &&
    !some(s, (o) => o.state === 'guard' && o.y > low && o.x > b.x)},
  {key: 'build', job: 'build', when: (b, s) => on(b, SHELF) && b.dir > 0 && b.x >= 298 && b.x < 371 && first(b, s, SHELF)},
  {key: 'release', release: true, when: (b, s) => s.home > 0 || s.lems.some((o) => o.state === 'exit')}
];
