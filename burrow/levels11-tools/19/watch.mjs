// The demo told tap by tap, with where everybody is every few seconds. usage: node watch.mjs [seconds between lines]
import {play, level} from './lib.mjs';
const every = +(process.argv[2] ?? 0);
let t = '', next = 0;
const r = play({log: (...a) => console.log(t, ...a), extra: (s) => {
  t = s.time.toFixed(2).padStart(7);
  if (every && s.time >= next) { next += every; console.log(t, '  ' + s.lems.filter((b) => b.alive).map((b) => b.id + b.state[0] + (b.dir > 0 ? '>' : '<') + Math.round(b.x) + ',' + Math.round(b.y)).join(' ')); }
}});
console.log('home', r.home, 'lost', r.lost, 'time', r.time, 'longest fall survived', r.info.maxFall.toFixed(0), 'stuck at', r.info.stuckAt, 'left', r.s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; '));
