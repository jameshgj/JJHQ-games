// WHO DIGS: the Dig given to the k-th lemming that comes back, for several spacings, Build places and pit places. Prints homes.
// usage: node returners.mjs [every,every,...] [xb1,...] [xd,...]
import {R, G, level, play} from './lib15.mjs';
const L = (i, d) => (process.argv[i] || d).split(',').map(Number);
for (const every of L(2, '0.9,1,1.1,1.2,1.3,1.5')) { level.spawn.every = every;
  for (const xb1 of L(3, '320,345,370')) { let line = 'every ' + every + ' build at ' + xb1 + ':';
    const none = play({o: {xb1, off: ['dig']}});
    line += ' no pit ' + none.home + ' (' + none.c.back.length + ' came back)';
    for (const k of [1, 2, 3, 4]) line += ' | #' + k + ': ' + L(4, '133,125,115,105,98').map((xd) => { const r = play({o: {xb1, k, xd}}); return r.home; }).join(' ');
    console.log(line); } }
