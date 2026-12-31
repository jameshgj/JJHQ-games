// Over the water with a guard holding the drop behind, then down three floors. The guard follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const rest = (state) => state.spawned >= state.level.total && state.counts.dig <= 1 &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 600);

export default [
  {key: 'build', job: 'build', when: (b) => b.id === 0 && on(b, 300) && b.dir > 0 && b.x >= 196 && b.x < 208},
  {key: 'guard', job: 'guard', when: (b) => on(b, 300) && b.dir < 0 && b.x < 146 && b.x > 120},
  {key: 'dig1', job: 'dig', when: (b) => on(b, 300) && b.x > 400 && b.x < 420},
  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 440) && b.dir < 0 && b.x <= 340 && b.x > 339},
  {key: 'dig2', job: 'dig', when: (b) => on(b, 440) && b.x > 140 && b.x < 165},
  {key: 'dig3', job: 'dig', when: (b) => on(b, 580) && b.x > 215 && b.x < 240},
  {key: 'release', release: true, when: (b, state) => rest(state)}
];
