// Blue Ice: dig through the first snow gap, tunnel the white wall, slant through the second gap, tunnel the second white
// wall, dig through the third. Each entry is used once, on the first living lemming that matches `when`. In the game a tap lands
// a moment after the lemming is chosen (about 9 units further on), so each window is at the near end of its snow.
const on = (b, y) => b.state === 'walk' && !b.aim && Math.abs(b.y - y) < 7;

export default [
  {key: 'dig1', job: 'dig', when: (b) => on(b, 300) && b.dir > 0 && b.x >= 371 && b.x < 376},
  {key: 'tunnel1', job: 'tunnel', when: (b) => on(b, 430) && b.dir < 0 && b.x < 340 && b.x > 300},
  {key: 'slant', job: 'slant', when: (b) => on(b, 430) && (b.dir > 0 ? b.x >= 153 && b.x < 157 : b.x > 173 && b.x <= 177)},
  {key: 'tunnel2', job: 'tunnel', when: (b) => on(b, 560) && b.dir > 0 && b.x > 190 && b.x < 240},
  {key: 'dig2', job: 'dig', when: (b) => on(b, 560) && b.dir > 0 && b.x >= 357 && b.x < 362}
];
