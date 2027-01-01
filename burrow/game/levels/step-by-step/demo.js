// The first lemming plugs the passage before the deep hole. One that comes back out builds before the hollow; one near
// the top of that stair builds again from there. The guard follows last. Each entry is used once, on the first living lemming that matches `when`.

const FLOOR = 520, WIDE = 480;
const up = (b) => FLOOR - b.y;                      // how high it stands above the floor: on a stair
const walks = (b, dir) => b.state === 'walk' && b.dir === dir;
const guarded = (state) => state.lems.some((l) => l.alive && l.state === 'guard');
const building = (state) => state.lems.some((l) => l.alive && l.state === 'build');
const allOver = (state) => state.spawned >= state.level.total && state.lems.every((l) => !l.alive || l.state === 'guard' || l.state === 'exit');
// the stair goes on for a few steps yet: time for the tap before this one walks off its end
function goesOn(b, state) {
  const i = Math.floor(b.x) - 13;
  for (let j = Math.floor(b.y) - 7; j <= b.y + 2; j++) if (state.grid.wood[j * WIDE + i]) return true;
  return false;
}

export default [
  {key: 'guard', job: 'guard', when: (b) => walks(b, 1) && b.x >= 370 && b.x < 400},
  {key: 'build1', job: 'build', when: (b, state) => guarded(state) && walks(b, -1) && Math.abs(up(b)) < 2 && b.x <= 262 && b.x > 236},
  {key: 'build2', job: 'build', when: (b, state) => !building(state) && walks(b, -1) && up(b) >= 24 && b.x <= 188 && b.x > 96 && goesOn(b, state)},
  {key: 'release', release: true, when: (b, state) => allOver(state)}
];
