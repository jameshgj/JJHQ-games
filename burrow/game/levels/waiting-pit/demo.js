// There is no guard. The first lemming builds over the water; the first one that turns back digs a pit on to the stone, and
// the rest fall in and wait. The builder goes on and bridges the gap in the cellar; then a tunnel lets the others out.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const inPit = (b) => b.y > 350 && b.y < 412 && b.x < 140;

export default [
  {key: 'build1', job: 'build', when: (b) => b.id === 0 && on(b, 395) && b.dir > 0 && b.x >= 340 && b.x < 352},
  {key: 'dig', job: 'dig', when: (b) => on(b, 330) && b.dir < 0 && b.x <= 122 && b.x > 100},
  {key: 'build2', job: 'build', when: (b) => on(b, 570) && b.dir < 0 && b.x <= 314 && b.x > 290},
  {key: 'tunnel', job: 'tunnel', when: (b, state) => state.counts.build === 0 && state.home > 0 && b.state === 'walk' && inPit(b) && b.dir > 0 && b.turn > 0.05}
];
