// One goes ahead by glider. The next digs a pit down on to the stone, and the rest fall in and wait there: the only guard is
// wanted at the bottom. The scout lays steps under the lip, opens the gallery's floor and stands guard before the hollow; then
// a tunnel lets the others out. The guard follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const WIDE = 480, TOP = 290, GALLERY = 570;
const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const scout = (b) => b.glide;
// the first one has gone on past it
const ahead = (b, state) => b.id > 0 && (state.lems[0].y > 300 || state.lems[0].x > b.x + 4);
const last = (b, state) => b.y > state.level.door.y - 24;             // down in the last room
const guarded = (state) => state.lems.some((l) => l.alive && l.state === 'guard' && last(l, state));
// in the pit, walking right, and it will be a moment yet before it comes to the wall and turns
const inPit = (b, state) => b.state === 'walk' && b.y > 314 && b.y < 366 && b.x < 246 && b.dir > 0 && b.turn <= 0 &&
  !state.grid.solid[Math.floor(b.y - 10) * WIDE + Math.floor(b.x + 9.5)];
const allTurned = (state) => state.spawned >= state.level.total &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit' || (last(l, state) && l.dir < 0));

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && on(b, TOP) && b.x >= 200},
  {key: 'dig', job: 'dig', when: (b, state) => ahead(b, state) && on(b, TOP) && b.dir > 0 && b.x >= 188 && b.x < 214},
  {key: 'build', job: 'build', when: (b) => scout(b) && b.state === 'walk' && b.y > 520 && b.dir < 0 && b.x < 392 && b.x > 352},
  {key: 'slant', job: 'slant', when: (b) => scout(b) && on(b, GALLERY) && b.dir < 0 && b.x < 156 && b.x > 118},
  {key: 'guard', job: 'guard', when: (b, state) => scout(b) && on(b, state.level.door.y) && b.dir > 0 && b.x >= 274 && b.x < 326},
  {key: 'tunnel', job: 'tunnel', when: (b, state) => guarded(state) && inPit(b, state)},
  {key: 'release', release: true, when: (b, state) => state.counts.tunnel < state.level.jobs.tunnel && allTurned(state)}
];
