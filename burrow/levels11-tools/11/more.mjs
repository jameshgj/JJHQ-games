// Further probes: slant taps from the cave and the floor below; every slant tap as a first, wrong one, then any way back.
import {play, top, SL, walkerAt, level} from './lib.mjs';
const guard = {job: 'guard', when: (b) => top(b) && b.dir > 0 && b.x > 350};
const sol = [guard, {job: 'slant', when: SL}];
// jobs spent from the cave and from the foot of the cliff (the spare, after the solution)
for (const [name, y] of [['cave', 500], ['foot', 620]]) {
  const res = new Map();
  for (const dir of [1, -1]) for (let x = 5; x <= 475; x += 5) {
    const tap = {job: 'slant', when: (b) => b.state === 'walk' && Math.abs(b.y - y) < 3 && b.dir === dir && Math.abs(b.x - x) < 2.5};
    const r = play([...sol, tap]);
    const l = r.log.find((e) => e.i === 2);
    if (!l) continue;
    const key = (l.ok ? 'taken' : l.code) + ' -> ' + r.home + ' home ' + r.lost + ' lost';
    if (!res.has(key)) res.set(key, []);
    res.get(key).push((dir > 0 ? 'r' : 'l') + x);
  }
  console.log(name, [...res].map(([k, v]) => k + ' [' + v.length + ': ' + v.slice(0, 3).join(' ') + (v.length > 3 ? ' ..' : '') + ']').join(' | '));
}
