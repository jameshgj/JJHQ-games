// One scout down each side, two guards on top. Right: a tunnel from the door's side. Left: a stair under the edge. Then the
// left guard is sent walking and the band drops on to the stair; the right guard goes home last.
// Each entry is used once, on the first living lemming that matches `when`.

const T = 330, F = 510, B = 610, LIP = 157;           // the shelf, the crevasse's floor, the door's floor; the left edge
const on = (b, y) => b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 8;
// the left scout is ahead of `b`, on its way to the left edge or already over it
const ahead = (b, state) => state.lems.some((l) => l.alive && l.glide && l.dir < 0 && l.x < b.x - 2 && l.x < 240);
// a stair stands under the left edge, and nobody is still building it
const stair = (state) => {
  if (state.lems.some((l) => l.alive && l.state === 'build')) return false;
  for (let y = F - 130; y < F; y++) if (state.grid.stair[y * state.level.size.w + LIP - 1]) return true;
  return false;
};

export default [
  {key: 'glide1', job: 'glide', when: (b) => on(b, T) && b.dir > 0 && b.x >= 250},
  {key: 'guard1', job: 'guard', when: (b) => on(b, T) && b.dir > 0 && !b.glide && b.x >= 300},
  {key: 'glide2', job: 'glide', when: (b) => on(b, T) && b.dir < 0 && b.x < 240},
  {key: 'guard2', job: 'guard', when: (b, state) => on(b, T) && b.dir < 0 && !b.glide && b.x < 215 && ahead(b, state)},
  {key: 'tunnel', job: 'tunnel', when: (b) => on(b, B) && b.dir < 0 && b.x < 396},
  {key: 'build', job: 'build', when: (b) => b.glide && b.state === 'walk' && b.dir > 0 && b.x >= 40 && b.x < 152 && b.y > T + 40 && b.y <= F},
  {key: 'release1', release: true, when: (b, state) => b.x < 240 && stair(state)},
  {key: 'release2', release: true, when: (b, state) => state.spawned >= state.level.total &&
    state.lems.every((l) => l === b || !l.alive || l.y > T + 8)}
];
