// There is no guard. The first lemming builds over the water, and the ones behind it turn back towards the shaft. The first to
// come back digs in the snow on the stone: the others fall in and wait. The builder goes on and builds over the gap in the
// cellar; then a tunnel out of the pit lets the others follow.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const inPit = (b) => b.state === 'walk' && b.y > 350 && b.y < 392 && b.x < 138;

export default [
  {key: 'build1', job: 'build', when: (b) => b.id === 0 && on(b, 395) && b.dir > 0 && b.x >= 340 && b.x < 352},
  {key: 'dig', job: 'dig', when: (b) => on(b, 330) && b.dir < 0 && b.x <= 118 && b.x > 100},
  {key: 'build2', job: 'build', when: (b) => on(b, 570) && b.dir < 0 && b.x <= 312 && b.x > 290},
  // once the builder is home; tapped as the lemming turns to face away from the shaft
  {key: 'tunnel', job: 'tunnel', when: (b, state) => state.home > 0 && inPit(b) && b.dir > 0 && b.turn > 0.05}
];
