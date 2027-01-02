import {play} from './lib.mjs';
console.log('--- idea 2b: as idea 2, and the guard double-tapped once the others are past');
let r = play([{t: 2, id: 0, job: 'glide'}, {t: 4, id: 1, job: 'dig', x: [200, 230]},
  {t: 10, id: 0, job: 'build', dir: -1, x: [350, 375], y: [500, 620], state: 'walk'},
  {t: 38, id: 0, job: 'dig', x: [130, 150], y: [560, 575]},
  {t: 50, id: 0, job: 'guard', x: [280, 334], y: [675, 685], dir: 1},
  {t: 60, job: 'tunnel', dir: 1, x: [180, 250], y: [300, 400], state: 'walk'},
  {t: 119, id: 0, release: true}], {max: 200});
console.log('home', r.home, 'lost', r.lost, 'time', r.time);
console.log('--- idea 3a: no hold: the first builds off the ledge end across the wide shaft');
r = play([{t: 2, id: 0, job: 'build', x: [325, 338], y: [400, 412]}, {t: 2, id: 0, job: 'build', x: [331, 338], y: [400, 412]}, {t: 2, id: 0, job: 'build', x: [336, 338], y: [400, 412]}], {log: true, max: 20});
console.log('--- idea 3b: glide the first, slant at the patch by the second, no hold');
r = play([{t: 2, id: 0, job: 'glide'}, {t: 4, id: 1, job: 'slant', x: [185, 230], y: [285, 295]},
  {t: 10, id: 0, job: 'build', dir: -1, x: [350, 375], y: [500, 620], state: 'walk'}], {log: true, max: 60});
