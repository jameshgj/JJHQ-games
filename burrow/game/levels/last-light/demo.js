// The scout goes first and far; the hollow holds the band, not a guard; both guards are for the two drops on the way home.
// Each entry is used once, on the first living lemming that matches `when`.

// the band sets off to the left: `at` and `way` count from the burrow's side
const at = (b) => 480 - b.x, way = (b) => -b.dir;
const walks = (b, y0, y1) => b.state === 'walk' && !b.aim && b.y > y0 && b.y <= y1;
// the digger is not the one that goes ahead: that one has the glider, or is the first and will get it
const next = (b, state) => !b.glide && b.id > 0 && (state.counts.glide > 0 || state.lems.some((l) => l.glide && l.id < b.id));
const last = (state) => state.spawned >= state.level.total;
// coming back down the rocks, in the scout's room or in the shaft
const onRocks = (b) => way(b) < 0 && ((walks(b, 360, 493) && at(b) > 387 && at(b) < 425) ||
  (walks(b, 461, 525) && at(b) > 285 && at(b) < 313));
// both stairs stand and the first guard is at its place
const ready = (state) => state.counts.build === 0 && state.counts.guard < 2 && state.lems.every((l) => l.state !== 'build');

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && walks(b, 296, 300) && at(b) >= 232},
  {key: 'dig', job: 'dig', when: (b, state) => walks(b, 296, 300) && next(b, state) && way(b) > 0 && at(b) >= 200 && at(b) < 225},
  {key: 'build', job: 'build', when: onRocks},
  {key: 'tunnel', job: 'tunnel', when: (b) => walks(b, 460, 461) && at(b) > 351 && at(b) < 363 && way(b) < 0},
  {key: 'build2', job: 'build', when: onRocks},
  {key: 'guard', job: 'guard', when: (b) => walks(b, 600, 602) && way(b) < 0 && at(b) < 120},
  {key: 'tunnel2', job: 'tunnel', when: (b, state) => last(state) && walks(b, 335, 336) && way(b) > 0 && at(b) > 182 && ready(state)},
  {key: 'slant', job: 'slant', when: (b) => walks(b, 561, 602) && way(b) > 0 && at(b) > 216 && at(b) < 241},
  {key: 'guard2', job: 'guard', when: (b) => walks(b, 780, 782) && way(b) > 0 && at(b) > 380},
  {key: 'release', release: true, when: (b, state) => last(state) && b.y < 762 && state.lems.every((l) => !l.alive || l === b || l.y > 762)},
  {key: 'release2', release: true, when: (b, state) => last(state) && state.lems.every((l) => !l.alive || l === b || l.state === 'exit')}
];
