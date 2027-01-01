// There is no guard. The first lemming builds over the water, and the ones behind it turn back towards the shaft. The first to
// come back digs in the snow on the stone: the others fall in and wait. Down below, the builder builds over the wall at
// the end of the ice; then a tunnel out of the pit lets the others follow.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const inPit = (b) => b.state === 'walk' && b.y > 350 && b.y < 392 && b.x < 138;

export default [
  {key: 'build1', job: 'build', when: (b) => b.id === 0 && on(b, 400) && b.dir > 0 && b.x >= 322 && b.x < 340},
  {key: 'dig', job: 'dig', when: (b) => on(b, 330) && b.dir < 0 && b.x <= 133 && b.x > 110},
  {key: 'build2', job: 'build', when: (b) => b.state === 'walk' && b.dir < 0 && b.y > 566 && b.x <= 338 && b.x > 318},
  // once the builder is home; tapped as the lemming turns to face away from the shaft
  {key: 'tunnel', job: 'tunnel', when: (b, state) => state.home > 0 && inPit(b) && b.dir > 0 && b.turn > 0.05}
];
