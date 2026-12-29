// One dig on the plain snow between the ice, one more in the gallery through the gap in the stone. Everyone else follows.
// Each entry is used once, on the first living lemming that matches `when`.

export default [
  {key: 'dig1', job: 'dig', when: (b) => b.state === 'walk' && b.y < 310 && b.dir > 0 && b.x > 250 && b.x < 258},
  {key: 'dig2', job: 'dig', when: (b) => b.state === 'walk' && b.y > 430 && b.y < 445 && b.x > 356 && b.x < 372}
];
