// Guard behind the first one, slant down before the ice, tunnel under the pond, a stair from the balcony to the far bank,
// then send the guard walking. Each entry is used once, on the first living lemming that matches `when`.

const LEDGE = 400, SLOT = 440, SHELF = 538;                     // the three floors
const on = (b, y) => b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 6;
const some = (s, f) => s.lems.some((o) => o.alive && f(o));
const solid = (s, x, y) => s.grid.solid[Math.floor(y) * s.level.size.w + Math.floor(x)];
const guarded = (b, s) => some(s, (o) => o.state === 'guard' && Math.abs(o.y - b.y) < 90 && o.y > LEDGE + 20 && o.x > b.x && o.x < 268);
const front = (b, s, y) => !some(s, (o) => o !== b && o.dir > 0 && on(o, y) && o.x > b.x && o.x < b.x + 60);      // nobody close ahead of it
// on a slope, going down it to the right; or, where the slope was dug the other way, going up it from its foot
const down = (b, s) => b.y > SLOT + 12 && b.y < SHELF - 12 && !solid(s, b.x + 16, b.y + 4);
const foot = (b, s) => b.y > SHELF - 24 && solid(s, b.x + 6, b.y - 3) && !solid(s, b.x + 6, b.y - 14);

export default [
  {key: 'guard', job: 'guard', when: (b) => b.id === 1 && on(b, LEDGE) && b.dir > 0 && b.x >= 82},
  {key: 'slant', job: 'slant', when: (b, s) => on(b, SLOT) && b.dir > 0 && b.x < 149 && (b.x >= 118 || guarded(b, s)) && front(b, s, SLOT)},
  {key: 'tunnel', job: 'tunnel', when: (b, s) => on(b, b.y) && b.dir > 0 && b.x < 252 && !some(s, (o) => o.state === 'slant') &&
    !guarded(b, s) && (down(b, s) || foot(b, s))},
  {key: 'build', job: 'build', when: (b, s) => on(b, SHELF) && b.dir > 0 && b.x >= 306 && b.x < 366 && front(b, s, SHELF)},
  {key: 'release', release: true, when: (b, s) => s.home > 0 || s.lems.some((o) => o.state === 'exit')}
];
