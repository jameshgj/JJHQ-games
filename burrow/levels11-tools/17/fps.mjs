// the solution at other frame times than the tests' 1/30 s: phones at 60, 90 and 120 pictures a second, and a slow one
import {R, fresh, DIR} from './lib17.mjs';
const script = (await import(DIR + '/demo.js')).default;
for (const f of [1 / 20, 1 / 30, 1 / 45, 1 / 60, 1 / 90, 1 / 120, 1 / 144]) {
  const s = fresh(), sent = new Set(); s.script = {};
  while (!s.over && s.time < 200) { script.forEach((a, i) => { if (sent.has(i)) return; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) sent.add(i); }); R.step(s, f); }
  console.log('1/' + Math.round(1 / f), 'home', s.home, 'lost', s.lost, 't', s.time.toFixed(1));
}
