// The first lemming stands guard before the water; the first to come back to the snow wall tunnels through it.
// Once nobody still needs turning back, the guard is sent after the others, so all ten get home.
// Each entry is used once, on the first living lemming that matches `when`.

// Everyone is out, the tunnel is open, and every other lemming is past the wall or already walking back towards it.
const allTurned = (state) => state.spawned >= state.level.total && state.counts.tunnel < state.level.jobs.tunnel &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || (l.state !== 'tunnel' && (l.dir < 0 || l.y > 445)));

export default [
  {key: 'guard', job: 'guard', when: (b) => b.id === 0 && b.state === 'walk' && b.y > 420 && b.dir > 0 && b.x > 340},
  {key: 'tunnel', job: 'tunnel', when: (b) => b.state === 'walk' && b.y > 420 && b.y < 440 && b.dir < 0 && b.x > 186 && b.x < 196},
  {key: 'release', release: true, when: (b, state) => allTurned(state)}
];
