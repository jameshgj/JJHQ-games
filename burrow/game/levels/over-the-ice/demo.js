// A stair from the far end of the room, a tunnel given low on it (it starts up at the wall, over the ice), and one guard on the
// ridge beyond. The guard follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const walk = (b) => b.state === 'walk' && !b.aim;
const ridge = (b) => walk(b) && Math.abs(b.y - 407) < 2 && b.x < 156 && b.x > 66;
const rest = (state) => state.spawned >= state.level.total &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 430);

export default [
  {key: 'build', job: 'build', when: (b) => walk(b) && b.dir < 0 && b.y === 400 && b.x <= 352 && b.x > 346},
  {key: 'tunnel', job: 'tunnel', when: (b, state) => walk(b) && b.dir < 0 && b.y < 399 && b.y > 360 && b.x > 300 &&
    !state.lems.some((l) => l.alive && l.state === 'build')},
  {key: 'guard', job: 'guard', when: (b) => ridge(b) && b.dir < 0 && b.x < 148},
  {key: 'release', release: true, when: (b, state) => rest(state)}
];
