// Three gliders go ahead, the fifth starts the slant well back from the edge, and the fourth guards it for any who get past.
// Each entry is used once, on the first living lemming that matches `when`.

const onShelf = (b) => b.state === 'walk' && b.y < 310 && b.dir > 0;

export default [
  {key: 'g0', job: 'glide', when: (b) => b.id === 0 && onShelf(b) && b.x > 180},
  {key: 'g1', job: 'glide', when: (b) => b.id === 1 && onShelf(b) && b.x > 180},
  {key: 'g2', job: 'glide', when: (b) => b.id === 2 && onShelf(b) && b.x > 180},
  {key: 'slant', job: 'slant', when: (b) => b.id === 4 && onShelf(b) && b.x > 116},
  {key: 'guard', job: 'guard', when: (b) => b.id === 3 && onShelf(b) && b.x > 268}
];
