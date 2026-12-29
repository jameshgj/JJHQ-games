// The first lemming stands guard before the water; the first to come back to the snow wall tunnels through it.
// Each entry is used once, on the first living lemming that matches `when`.

export default [
  {key: 'guard', job: 'guard', when: (b) => b.id === 0 && b.state === 'walk' && b.y > 420 && b.dir > 0 && b.x > 340},
  {key: 'tunnel', job: 'tunnel', when: (b) => b.state === 'walk' && b.y > 420 && b.y < 440 && b.dir < 0 && b.x > 182 && b.x < 192}
];
