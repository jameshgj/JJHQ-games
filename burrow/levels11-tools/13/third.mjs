// The way home stands (two stairs). Now the spare Build is given too, to any walker at any moment after that: does anybody still fail to
// get home? First Build at several places, second early and late on it.
import {play, guard, first, next} from './lib.mjs';
const sum = {}, bad = []; let n = 0;
for (const x1 of [230, 242, 258, 276, 294]) for (const x2 of [x1 - 112, 190]) {
  if (x2 > 192) continue;
  let done = null;
  play([guard(370), first(x1), next(x2)], {limit: 170, watch: (s) => { if (done === null && s.counts.build === 1 && !s.lems.some((l) => l.state === 'build')) done = s.time; }});
  for (let t = done + 0.1; t < done + 26; t += 0.4) for (let id = 0; id < 10; id++) {
    const r = play([guard(370), first(x1), next(x2), {job: 'build', after: [0, 1, 2], when: (b, s) => b.id === id && s.time >= t && s.time < t + 0.05}], {limit: 170});
    const x = r.log[3]; if (!x || x.ok !== 1) continue;
    n++; const k = r.home + ' home, ' + r.lost + ' lost, ' + r.end; sum[k] = (sum[k] || 0) + 1;
    if (r.home < 10) bad.push(`x1 ${x1} x2 ${x2}: third to ${id} at t ${t.toFixed(1)} x ${x.x} up ${x.up} dir ${x.dir} -> ${k}`);
  }
}
console.log('games', n, JSON.stringify(sum)); console.log(bad.slice(0, 14).join('\n'));
