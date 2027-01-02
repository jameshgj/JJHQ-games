// The whole level searched from its first second with a smaller tray: is every job needed? Releases are moves too.
// usage: node whole.mjs <guard,dig,tunnel,slant,glide,build counts e.g. 2,0,2,1,1,2> [cell width] [states kept a depth] [kept per set of jobs] [seconds]
import * as L from './lib.mjs'; import {explore, summary} from './explore.mjs';
const c = (process.argv[2] || '2,1,2,1,1,2').split(',').map(Number), q = +(process.argv[3] || 8), width = +(process.argv[4] || 120), perKey = +(process.argv[5] || 12), secs = +(process.argv[6] || 1800);
const root = L.createGame(L.level, L.cells); L.JOBS.forEach((j, i) => { root.counts[j] = c[i]; });
console.log('tray', JSON.stringify(root.counts));
const r = explore(root, {depth: 12, q, label: process.argv[2], maxMs: secs * 1000, again: 2, width, perKey, tail: 32});
summary(r, console.log, 25);
