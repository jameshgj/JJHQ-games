// Points b and c: how long until the first is lost with no taps; what a Guard on the first, second, third, fourth lemming saves, and where
// the tap works. After the Guard the demo's own Builds go on.
import {play, guard, level, ROOT, F} from './lib.mjs';
import {pathToFileURL} from 'node:url';
const demo = (await import(pathToFileURL((process.env.LEVEL_DIR || ROOT + '/levels/step-by-step') + '/demo.js').href)).default;
const idle = play([], {limit: 60});
console.log('b. no taps: first out', level.spawn.first, 's; falls at', idle.deaths.slice(0, 4).map((d) => d.t).join(', '), 's;', (idle.deaths[0].t - level.spawn.first).toFixed(2), 's after the first is out');
const two = ['build1', 'build2'].map((k) => ({...demo.find((a) => a.key === k)}));
for (let id = 0; id < 5; id++) {
  const out = {}; let t0 = 1e9, t1 = 0;
  for (let gx = level.spawn.x + 1; gx < 430; gx += 2) {
    const r = play([guard(gx, id), {...two[0], after: [0]}, {...two[1], after: [0, 1]}], {limit: 200});
    const g = r.log[0]; if (!g || g.ok !== 1) { (out['not given'] ||= []).push(gx); continue; }
    const k = r.home + ' home' + (r.end === 'stuck' ? ' (stuck)' : ''); (out[k] ||= []).push(gx); t0 = Math.min(t0, g.t); t1 = Math.max(t1, g.t);
  }
  console.log('c. Guard on lemming', id + 1, Object.entries(out).map(([k, v]) => k + ': x ' + v[0] + '..' + v[v.length - 1] + ' (' + v.length + ' places)').join('; '), '| taps at', t0.toFixed(1), 'to', t1.toFixed(1), 's');
}
