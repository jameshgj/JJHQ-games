// The first lemming guards the edge. One walking back to the left, short of the ice, starts the slant.
// Each entry is used once, on the first living lemming that matches `when`.

const onTop = (b) => b.state === 'walk' && b.y < 370;

export default [
  {key: 'guard', job: 'guard', when: (b) => b.id === 0 && onTop(b) && b.dir > 0 && b.x > 350},
  {key: 'slant', job: 'slant', when: (b) => onTop(b) && b.dir < 0 && b.x < 262 && b.x > 215}
];
