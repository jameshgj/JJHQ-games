// The first lemming guards the lip. One walking back to the left starts a slant, which cuts a slope down into the cave.
// (Where the guard is set too far back for that, one walking right from well back of the burrow starts the slant instead.)
// When everyone else is home or in the cave, the guard is sent after the others, so all ten get home.
// Each entry is used once, on the first living lemming that matches `when`.

const onTop = (b) => b.state === 'walk' && b.y < 384;
// Everyone is out, the slope has been started, and nobody but the guard is still up on the cliff top.
const allDown = (state) => state.spawned >= state.level.total && state.counts.slant < state.level.jobs.slant &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit' || (l.state === 'walk' && l.y > 490));

export default [
  {key: 'guard', job: 'guard', when: (b) => onTop(b) && b.dir > 0 && b.x > 350},
  {key: 'slant', job: 'slant', when: (b) => onTop(b) && (b.dir < 0 ? b.x < 266 && b.x > 250 : b.x > 100 && b.x < 116)},
  {key: 'release', release: true, when: (b, state) => allDown(state)}
];
