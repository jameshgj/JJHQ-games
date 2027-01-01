// one.mjs early dir x : replay one wasted first slant and look for a second slant from any walker (on top or in a pocket)
import {play, top, walkerAt} from './lib.mjs';
const [early, dir, x] = [process.argv[2] === '1', +process.argv[3], +process.argv[4]];
const guard = {job: 'guard', when: (b) => top(b) && b.dir > 0 && b.x > 350};
const first = {job: 'slant', when: (b, s) => (early || s.counts.guard === 0) && walkerAt(x, dir)(b) && s.time > 0};
let r = play([guard, first], {limit: 120});
console.log(r.log, 'home', r.home, 'lost', r.lost, r.deaths.slice(0, 2), r.time, r.s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; '));
const l = r.log.find((e) => e.i === 1);
const wins = [];
for (const d2 of [1, -1]) for (let x2 = 10; x2 <= 345; x2 += 5) {
  const second = {job: 'slant', when: (b, s) => s.counts.slant === 1 && s.time > l.t + 0.5 && b.state === 'walk' && b.y < 505 && b.dir === d2 && (d2 > 0 ? b.x >= x2 && b.x < x2 + 5 : b.x <= x2 && b.x > x2 - 5)};
  const q = play([guard, first, second], {limit: 150});
  const e = q.log.find((e) => e.i === 2);
  if (e && e.ok && q.home >= 8) wins.push((d2 > 0 ? 'r' : 'l') + x2 + '=' + q.home);
}
console.log('second slants that pass:', wins.length, wins.slice(0, 20).join(' '));
