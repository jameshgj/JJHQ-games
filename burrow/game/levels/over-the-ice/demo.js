// A stair from the far end of the room, a tunnel from it over the ice, and one guard on the ridge. The guard follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const walk = (b) => b.state === 'walk' && !b.aim;
const ridge = (b) => walk(b) && Math.abs(b.y - 407) < 2 && b.x < 156 && b.x > 66;
const rest = (state) => state.spawned >= state.level.total &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 430);

export default [
  {key: 'build', job: 'build', when: (b) => walk(b) && b.dir < 0 && b.y === 400 && b.x <= 340 && b.x > 338},
  {key: 'tunnel', job: 'tunnel', when: (b, state) => walk(b) && b.dir < 0 && b.y < 398 && b.x < 345 && b.x > 184 &&
    !state.lems.some((l) => l.alive && l.state === 'build')},
  {key: 'guard', job: 'guard', when: (b) => ridge(b) && b.dir < 0 && b.x < 115},
  {key: 'release', release: true, when: (b, state) => rest(state)}
];
