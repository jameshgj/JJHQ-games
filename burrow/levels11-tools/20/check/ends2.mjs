// The intended way up to the moment the scout stands on the ice floor with both stairs up and the band in the hollow: Guard 2, Tunnel 1, Slant 1 left.
// Which orders and which subsets of those four (releases included) bring eight home? usage: node ends2.mjs [guard tunnel slant counts] [cell] [depth] [seconds]
import * as L from './lib.mjs'; import {explore, summary} from './explore.mjs';
const [g, t, s] = (process.argv[2] || '2,1,1').split(',').map(Number), q = +(process.argv[3] || 6), depth = +(process.argv[4] || 6), secs = +(process.argv[5] || 1500);
const root = L.carry(L.createGame(L.level, L.cells), L.solution({guard1: null}), {stopWhen: (st) => st.lems[0]?.y > 601 && st.lems[0].state === 'walk'}).state;
Object.assign(root.counts, {guard: g, tunnel: t, slant: s}); console.log('root at', root.time.toFixed(1), 's', JSON.stringify(root.counts));
summary(explore(root, {depth, q, label: 'G' + g + ' T' + t + ' S' + s, maxMs: secs * 1000, again: 1, width: 400, perKey: 60, tail: 32}), console.log, 30);
