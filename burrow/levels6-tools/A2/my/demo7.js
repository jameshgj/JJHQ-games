// The first lemming builds across the water. One that turns back stands guard before the drop, and follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const onShelf = (b) => b.state === 'walk' && b.y > 400 && b.y < 450;
const allOver = (state) => state.spawned >= state.level.total && state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit');

export default [
  {key: 'build', job: 'build', when: (b) => b.id === 0 && onShelf(b) && b.dir > 0 && b.x >= 312 && b.x < 322},
  {key: 'guard', job: 'guard', when: (b) => onShelf(b) && b.dir < 0 && b.x <= 180 && b.x > 140},
  {key: 'release', release: true, when: (b, state) => allOver(state)}
];
