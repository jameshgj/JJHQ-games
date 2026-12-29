// The solution the demo plays: four gliders go ahead, a guard holds the rest in the upper gallery,
// the first glider digs down, and the first to reach the pool builds across it.
// Each entry is used once, on the first living lemming that matches `when`.

const inGallery = (b) => b.state === 'walk' && b.y > 280 && b.y < 330;

export default [
  {key: 'g0', job: 'glide', when: (b) => b.id === 0 && inGallery(b)},
  {key: 'g1', job: 'glide', when: (b) => b.id === 1 && inGallery(b)},
  {key: 'g2', job: 'glide', when: (b) => b.id === 2 && inGallery(b)},
  {key: 'g3', job: 'glide', when: (b) => b.id === 3 && inGallery(b)},
  {key: 'guard', job: 'guard', when: (b) => b.id === 4 && inGallery(b) && b.x > 190 && b.dir > 0},
  {key: 'dig', job: 'dig', when: (b) => b.id === 0 && b.glide && inGallery(b) && b.x > 250 && b.x < 257 && b.dir > 0},
  {key: 'build', job: 'build', when: (b) => b.glide && b.state === 'walk' && b.y > 843 && b.y < 862 && b.dir > 0 && b.x > 164 && b.x < 174}
];
