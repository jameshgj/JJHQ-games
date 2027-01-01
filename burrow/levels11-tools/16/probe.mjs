// exhaustive answer search for a stray Build on the ridge: the Guard on any walker at any whole x, any cave, either way
import {play, walk, noB, B1, T1, rel} from './h.mjs';
const X = +process.argv[2];
const S = {job: 'build', after: [1], when: (b, s) => walk(b) && noB(s) && Math.abs(b.y - 407) < 2 && b.dir === -1 && Math.floor(b.x) === X};
const w = play([B1(), T1([0]), S], {limit: 100}); console.log('build at', JSON.stringify(w.done[2]));
let best = 0, how;
for (const dir of [-1, 1]) for (let gx = 13; gx <= 355 && best < 8; gx++) for (const [lo, hi] of [[386, 408], [360, 386], [408, 470]]) {
  const g = {job: 'guard', after: [2], when: (b) => walk(b) && b.dir === dir && Math.floor(b.x) === gx && b.y > lo && b.y <= hi};
  for (const d of [null, 5, 20, 45]) { const q = play(d === null ? [B1(), T1([0]), S, g] : [B1(), T1([0]), S, g, rel(3, d)]); if (!q.done[3]) break; if (q.home > best) { best = q.home; how = [gx, dir, lo, d, q.done[3]]; } if (best >= 8) break; }
}
console.log('x', X, 'best', best, JSON.stringify(how));
