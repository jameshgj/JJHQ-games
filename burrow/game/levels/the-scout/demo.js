// One goes ahead. The first floats down alone, the next stands guard so that the rest wait, the scout lays steps under the
// lip and opens the way to the door, and then the guard is sent walking: everyone lands on the steps.
// Each entry is used once, on the first living lemming that matches `when`.

const onRun = (b) => b.state === 'walk' && b.y > 384 && b.y < 404;
const below = (b) => b.state === 'walk' && b.y > 460;
const scoutAhead = (b, state) => state.lems.some((l) => l.glide && l !== b && (l.y > b.y + 8 || l.x > b.x));

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && onRun(b) && b.x > 200},
  {key: 'guard', job: 'guard', when: (b, state) => onRun(b) && b.dir > 0 && b.x > 240 && b.x < 276 && !b.glide && scoutAhead(b, state)},
  {key: 'build', job: 'build', when: (b) => below(b) && b.dir < 0 && b.x < 346 && b.x > 300},
  {key: 'tunnel', job: 'tunnel', when: (b) => below(b) && b.dir < 0 && b.y > 540 && b.x < 250 && b.x > 154},
  {key: 'release', release: true, when: (b, state) => state.lems.some((l) => l.state === 'tunnel')}
];
