// One goes ahead by glider. The next digs a pit down on to the stone, and the rest fall in and wait there: the only guard is
// wanted at the bottom. The scout lays steps under the lip, opens the gallery's floor and stands guard before the hollow; then
// a tunnel lets the others out. The guard follows last.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const inPit = (b) => b.state === 'walk' && b.y > 314 && b.y < 366 && b.x < 240;
const scout = (b) => b.glide;
// the first one has gone on past it
const ahead = (b, state) => b.id > 0 && (state.lems[0].y > 300 || state.lems[0].x > b.x + 4);
const allTurned = (state) => state.spawned >= state.level.total &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit' || (l.y > state.level.door.y - 24 && l.dir < 0));

export default [
  {key: 'glide', job: 'glide', when: (b) => b.id === 0 && on(b, 290) && b.x >= 200},
  {key: 'dig', job: 'dig', when: (b, state) => ahead(b, state) && on(b, 290) && b.dir > 0 && b.x >= 188 && b.x < 214},
  {key: 'build', job: 'build', when: (b) => scout(b) && b.state === 'walk' && b.y > 500 && b.dir < 0 && b.x < 372 && b.x > 332},
  {key: 'slant', job: 'slant', when: (b) => scout(b) && on(b, 552) && b.dir < 0 && b.x < 140 && b.x > 100},
  {key: 'guard', job: 'guard', when: (b, state) => scout(b) && on(b, state.level.door.y) && b.dir > 0 && b.x >= 258 && b.x < 310},
  {key: 'tunnel', job: 'tunnel', when: (b, state) => state.counts.guard === 0 && inPit(b) && b.dir > 0 && b.turn > 0.05},
  {key: 'release', release: true, when: (b, state) => state.counts.tunnel === 0 && allTurned(state)}
];
