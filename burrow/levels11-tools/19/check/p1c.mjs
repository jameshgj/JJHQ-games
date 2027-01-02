import {play} from './lib.mjs';
console.log('--- idea 2: glide the first; the second digs in the white patch; scout stairs, digs low patch, then is the guard; one in the pit tunnels right');
play([{t: 2, id: 0, job: 'glide'}, {t: 4, id: 1, job: 'dig', x: [200, 230]},
  {t: 10, id: 0, job: 'build', dir: -1, x: [350, 375], y: [500, 620], state: 'walk'},
  {t: 38, id: 0, job: 'dig', x: [130, 150], y: [560, 575]},
  {t: 50, id: 0, job: 'guard', x: [280, 334], y: [675, 685], dir: 1},
  {t: 60, job: 'tunnel', dir: 1, x: [180, 250], y: [300, 400], state: 'walk'}], {log: true, max: 200, every: 10});
