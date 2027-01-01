// Guard before the water, slant down behind the burrow, tunnel under the pond, a stair from the balcony to the far bank,
// then send the guard home. Each entry is used once, on the first living lemming that matches `when`.

const FLOOR = 440, SHELF = 544;                     // the near floor, and the stone shelf under the pond
const on = (b, y) => b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 6;
const some = (s, f) => s.lems.some((o) => o.alive && f(o));
const solid = (s, x, y) => s.grid.solid[Math.floor(y) * s.level.size.w + Math.floor(x)];
const first = (b, s, y) => !some(s, (o) => o !== b && o.dir > 0 && on(o, y) && o.x > b.x);           // nobody ahead of it
const barred = (b, s) => some(s, (o) => o.state === 'guard' && o.y > FLOOR + 12 && o.x > b.x);       // a guard stands on the way down
// on a slope, going down it to the right; or, where the slope was dug the other way, going up it from its foot
const down = (b, s) => b.y > FLOOR + 12 && b.y < SHELF - 12 && !solid(s, b.x + 16, b.y + 4);
const foot = (b, s) => b.y > SHELF - 34 && solid(s, b.x + 6, b.y - 3) && !solid(s, b.x + 6, b.y - 14);

export default [
  {key: 'guard', job: 'guard', when: (b) => on(b, FLOOR) && b.dir > 0 && b.x >= 214},
  {key: 'slant', job: 'slant', when: (b) => on(b, FLOOR) && b.dir > 0 && b.x >= 104 && b.x < 142},
  {key: 'tunnel', job: 'tunnel', when: (b, s) => on(b, b.y) && b.dir > 0 && b.x < 250 && !some(s, (o) => o.state === 'slant') &&
    !barred(b, s) && (down(b, s) || foot(b, s))},
  {key: 'build', job: 'build', when: (b, s) => on(b, SHELF) && b.dir > 0 && b.x >= 302 && b.x < 370 && first(b, s, SHELF)},
  {key: 'release', release: true, when: (b, s) => s.home > 0 || s.lems.some((o) => o.state === 'exit')}
];
