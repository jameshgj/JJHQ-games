// The scout goes first and far; the hollow holds the band, not a guard; both guards are for the two drops on the way home.
// Each entry is used once, on the first living lemming that matches `when`.

// the band sets off to the left: `at` and `way` count from the burrow's side
const at = (b) => 480 - b.x, way = (b) => -b.dir;
const walks = (b, y0, y1) => b.state === 'walk' && !b.aim && b.y > y0 && b.y <= y1;
const last = (state) => state.spawned >= state.level.total;
// both stairs stand and the first guard is at its place
const ready = (state) => state.counts.build === 0 && state.counts.guard < 2 && state.lems.every((l) => l.state !== 'build');

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && walks(b, 296, 300) && at(b) >= 232},
  {key: 'dig', job: 'dig', when: (b) => walks(b, 296, 300) && b.id > 0 && way(b) > 0 && at(b) >= 200 && at(b) < 225},
  {key: 'build', job: 'build', when: (b) => walks(b, 360, 504) && at(b) > 383 && at(b) < 421 && way(b) < 0},
  {key: 'tunnel', job: 'tunnel', when: (b) => walks(b, 475, 476) && at(b) > 301 && at(b) < 350 && way(b) < 0},
  {key: 'build2', job: 'build', when: (b) => walks(b, 476, 544) && at(b) > 265 && at(b) < 293 && way(b) < 0},
  {key: 'guard', job: 'guard', when: (b) => walks(b, 614, 616) && way(b) < 0 && at(b) < 120},
  {key: 'tunnel2', job: 'tunnel', when: (b, state) => last(state) && walks(b, 349, 350) && way(b) > 0 && ready(state)},
  {key: 'slant', job: 'slant', when: (b) => walks(b, 575, 616) && way(b) > 0 && at(b) > 218},
  {key: 'guard2', job: 'guard', when: (b) => walks(b, 794, 796) && way(b) > 0 && at(b) > 380},
  {key: 'release', release: true, when: (b, state) => last(state) && b.y < 776 && state.lems.every((l) => !l.alive || l === b || l.y > 776)},
  {key: 'release2', release: true, when: (b, state) => last(state) && state.lems.every((l) => !l.alive || l === b || l.state === 'exit')}
];
