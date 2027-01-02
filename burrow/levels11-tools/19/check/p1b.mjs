import {play} from './lib.mjs';
console.log('--- idea 1 to the end: guard at the top, scout stairs, guard released, dig at the lower patch');
play([{t: 2, id: 0, job: 'glide'}, {t: 4, id: 1, job: 'guard', x: [120, 400]},
  {t: 10, id: 0, job: 'build', dir: -1, x: [350, 375], y: [500, 620], state: 'walk'},
  {t: 37, id: 1, release: true}, {t: 38, id: 0, job: 'dig', x: [130, 150], y: [560, 575]}], {log: true, max: 200, every: 10});
