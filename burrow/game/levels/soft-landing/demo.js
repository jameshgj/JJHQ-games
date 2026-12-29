// A glider for each of the first eight, given on the shelf well before the edge. Eight home is enough.
// Each entry is used once, on the first living lemming that matches `when`.

const onShelf = (b) => b.state === 'walk' && b.y < 370 && b.dir > 0;

export default [0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
  {key: 'g' + n, job: 'glide', when: (b) => b.id === n && onShelf(b) && b.x > 220}
));
