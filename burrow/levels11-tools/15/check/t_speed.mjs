import {fresh, run, tap, clone, drop, where, sum, R} from './lib.mjs';
// no taps
let s = fresh(); run(s); console.log('no taps', sum(s), JSON.stringify(s.log));
// time of a plain game of 100 s with a bridge
console.time('game'); s = fresh(); run(s, (s) => s.lems[0]?.x >= 345); tap(s, 0, 'build'); run(s, null, 100); console.timeEnd('game');
console.log(sum(s), JSON.stringify(s.log.filter((l) => l.type !== 'step')), s.taps, where(s));
console.time('clone x100'); for (let i = 0; i < 100; i++) drop(clone(s)); console.timeEnd('clone x100');
