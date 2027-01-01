// One Build too many or in the wrong place: with the Guard on lemming 0 at each place, a Build to EVERY walker at every moment, then the
// plan carries on with the two that are left (the demo's own two, wherever they fit). Who is lost, who still gets home?
//   node haz.mjs [step of guard place] [seconds between moments] [from] [to]
import {play, guard, level, R, F, up, ROOT} from './lib.mjs';
import {pathToFileURL} from 'node:url';
const demo = (await import(pathToFileURL((process.env.LEVEL_DIR || ROOT + '/levels/step-by-step') + '/demo.js').href)).default;
const [gs = 12, ts = 0.5, from = 240, to = 420] = process.argv.slice(2).map(Number);
const build = ['build1', 'build2'].map((k) => demo.find((a) => a.key === k));
const sum = {}, bad = [];
let n = 0;
for (let g = from; g <= to; g += gs) {
  const ids = [...Array(10).keys()];
  for (let t = 1; t <= 44; t += ts) for (const id of ids) {
    const plan = [guard(g), {job: 'build', after: [], when: (b, s) => b.id === id && s.time >= t && s.time < t + 0.05},
      {...build[0], after: [0, 1]}, {...build[1], after: [0, 1]}];
    const r = play(plan, {limit: 170});
    const x = r.log.find((l) => l.k === 1);
    if (!x || x.ok !== 1) continue;
    n++;
    const kind = r.home === 10 ? 'ten home' : r.lost ? 'lost ' + r.lost + ' home ' + r.home : 'stuck, none lost, home ' + r.home;
    sum[kind] = (sum[kind] || 0) + 1;
    if (r.home < 10) bad.push({g, t, id, x: x.x, up: x.up, dir: x.dir, home: r.home, lost: r.lost, n: r.log.length});
  }
}
console.log('games', n, JSON.stringify(sum));
const key = (b) => `guard ${b.g} dir ${b.dir > 0 ? 'right' : 'left'} ${b.up > 1 ? 'on a stair' : 'on the floor'} home ${b.home} lost ${b.lost}`;
const groups = {};
for (const b of bad) (groups[key(b)] ||= []).push(b);
for (const k in groups) { const v = groups[k], xs = v.map((b) => b.x), ts2 = v.map((b) => b.t); console.log(k, '|', v.length, '| x', Math.min(...xs), 'to', Math.max(...xs), '| t', Math.min(...ts2).toFixed(1), 'to', Math.max(...ts2).toFixed(1), '| e.g. id', v[0].id, 't', v[0].t.toFixed(2), 'x', v[0].x); }
