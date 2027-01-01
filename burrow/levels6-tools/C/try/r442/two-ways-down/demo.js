// Three digs and a tunnel. Every fall is short.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 7;

export default [
  {key: 'dig1', job: 'dig', when: (b) => on(b, 300) && b.dir > 0 && b.x >= 225 && b.x < 240},
  {key: 'dig2', job: 'dig', when: (b) => on(b, 440) && b.dir < 0 && b.x <= 115 && b.x > 100},
  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 580) && b.dir > 0 && b.x >= 176 && b.x < 177},
  {key: 'dig3', job: 'dig', when: (b) => on(b, 580) && b.x > 292 && b.x < 315}
];
