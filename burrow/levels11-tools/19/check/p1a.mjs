import {play} from './lib.mjs';
console.log('--- no taps at all');
play([], {log: true, max: 60});
console.log('--- idea 1: glide the first, guard the second in the gallery; scout builds left off the slope');
play([{t: 2, id: 0, job: 'glide'}, {t: 4, id: 1, job: 'guard', x: [120, 400]},
  {t: 10, id: 0, job: 'build', dir: -1, x: [350, 375], y: [500, 620], state: 'walk'}], {log: true, max: 60, every: 2});
