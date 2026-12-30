// The solution the demo plays: a glider for every one of the ten, then one of them digs at the shaft. They float down
// both drops, and the first to reach the pool builds across it. Everyone gets home.
// Each entry is used once, on the first living lemming that matches `when`.

const inGallery = (b) => b.state === 'walk' && b.y > 280 && b.y < 330;
const allSeeded = (state) => state.spawned >= state.level.total && state.lems.every((l) => !l.alive || l.glide);

export default [
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({key: 'g' + n, job: 'glide', when: (b) => b.id === n && inGallery(b)})),
  // the dig waits for the last glider: nobody can survive the drop without one
  {key: 'dig', job: 'dig', when: (b, state) => inGallery(b) && allSeeded(state) &&
    (b.dir > 0 ? b.x > 244 && b.x < 248 : b.x > 266 && b.x < 270)},
  // given short of the stair's own start, so that a slow player has room: the builder walks on to it
  {key: 'build', job: 'build', when: (b) => b.glide && b.state === 'walk' && b.y > 843 && b.y < 862 && b.dir > 0 && b.x > 152 && b.x < 156}
];
