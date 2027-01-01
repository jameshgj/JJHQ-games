// Every wasted first slant (any walker, any spot, either way, with and without the guard first): is there still a win?
import {play, top, walkerAt} from './lib.mjs';
const guard = {job: 'guard', when: (b) => top(b) && b.dir > 0 && b.x > 350};
const out = [], xs = [];
for (let x = 10; x <= 345; x += 5) xs.push(x);
let wasted = 0, saved = 0; const lost = [];
for (const early of [true, false]) for (const dir of [1, -1]) for (const x of xs) {
  const first = {job: 'slant', when: (b, s) => (early || s.counts.guard === 0) && walkerAt(x, dir)(b) && s.time > 0};
  let r = play([guard, first], {limit: 120});
  const l = r.log.find((e) => e.i === 1);
  if (!l || !l.ok || r.home >= 8) continue;
  wasted++;
  let win = null;
  search: for (const d2 of [1, -1]) for (let x2 = 10; x2 <= 345; x2 += 5) {
    const second = {job: 'slant', when: (b, s) => s.counts.slant === 1 && s.time > l.t + 0.5 && b.state === 'walk' && b.y < 505 && b.dir === d2 && (d2 > 0 ? b.x >= x2 && b.x < x2 + 5 : b.x <= x2 && b.x > x2 - 5)};
    const q = play([guard, first, second]);
    if (q.home >= 8 && q.log.find((e) => e.i === 2)?.ok) { win = (d2 > 0 ? 'r' : 'l') + x2; break search; }
  }
  if (win) saved++; else lost.push({early, dir, x, id: l.id, lost: r.lost});
}
console.log('wasted first slants tried', wasted, '| a second slant still passes after', saved, '| none found after', lost.length);
console.log(JSON.stringify(lost));
