// The first lemming guards the edge. One walking back to the left, short of the ice, starts the slant.
// Once everyone else is down on the cave floor or home, the guard is sent after the others, so all ten get home.
// Each entry is used once, on the first living lemming that matches `when`.

const onTop = (b) => b.state === 'walk' && b.y < 370;
// Everyone is out, the slope has been started, and nobody but the guard is still up where the water can be walked into.
const allDown = (state) => state.spawned >= state.level.total && state.counts.slant < state.level.jobs.slant &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit' || (l.state === 'walk' && l.y > 560));

export default [
  {key: 'guard', job: 'guard', when: (b) => b.id === 0 && onTop(b) && b.dir > 0 && b.x > 350},
  {key: 'slant', job: 'slant', when: (b) => onTop(b) && b.dir < 0 && b.x < 262 && b.x > 215},
  {key: 'release', release: true, when: (b, state) => allDown(state)}
];
