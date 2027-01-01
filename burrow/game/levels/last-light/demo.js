// The scout goes first and far; the hollow holds the band, not a guard; both guards are for the two drops on the way home.
// Each entry is used once, on the first living lemming that matches `when`.

// the band sets off to the left: `at` and `way` count from the burrow's side
const at = (b) => 480 - b.x, way = (b) => -b.dir;
const walks = (b, y0, y1) => b.state === 'walk' && !b.aim && b.y > y0 && b.y <= y1;
// the digger is not the one that goes ahead: that one has the glider, or is the first and will get it
const next = (b, state) => !b.glide && b.id > 0 && (state.counts.glide > 0 || state.lems.some((l) => l.glide && l.id < b.id));
const last = (state) => state.spawned >= state.level.total;
// coming back down the rocks: in the scout's room, and in the shaft under the hollow
const scoutRocks = (b) => way(b) < 0 && walks(b, 390, 523) && at(b) > 387 && at(b) < 425;
const shaftRocks = (b) => way(b) < 0 && walks(b, 491, 555) && at(b) > 285 && at(b) < 313;
const inWell = (l) => l.y > 822;
// both stairs stand and the first guard is at its place
const ready = (state) => state.counts.build === 0 && state.counts.guard < 2 && state.lems.every((l) => l.state !== 'build');

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && walks(b, 263, 330) && at(b) >= 232},
  {key: 'dig', job: 'dig', when: (b, state) => walks(b, 326, 330) && next(b, state) && way(b) > 0 && at(b) >= 200 && at(b) < 225},
  {key: 'build', job: 'build', when: (b, state) => (state.counts.build > 1 ? scoutRocks(b) : shaftRocks(b))},
  {key: 'tunnel', job: 'tunnel', when: (b) => walks(b, 490, 491) && at(b) > 351 && at(b) < 363 && way(b) < 0},
  {key: 'build2', job: 'build', when: (b, state) => state.counts.build === 1 && shaftRocks(b)},
  {key: 'guard', job: 'guard', when: (b) => walks(b, 630, 632) && way(b) < 0 && at(b) < 120},
  {key: 'tunnel2', job: 'tunnel', when: (b, state) => last(state) && walks(b, 365, 366) && way(b) > 0 && at(b) > 183 && at(b) < 198 && ready(state)},
  {key: 'slant', job: 'slant', when: (b) => walks(b, 591, 632) && way(b) > 0 && at(b) > 216 && at(b) < 241},
  {key: 'guard2', job: 'guard', when: (b, state) => walks(b, 810, 812) && way(b) > 0 && at(b) > 360 && state.lems.every((l) => !l.alive || l === b || l.y !== b.y || way(l) < 0 || at(l) <= at(b))},
  {key: 'release', release: true, when: (b, state) => last(state) && b.y < 792 && state.lems.every((l) => !l.alive || l === b || l.y > 792)},
  {key: 'release2', release: true, when: (b, state) => last(state) && state.lems.every((l) => !l.alive || l === b || l.state === 'exit' || inWell(l))}
];
