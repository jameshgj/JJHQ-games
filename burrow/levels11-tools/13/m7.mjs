// item 7: the longest fall anybody survives: demo (as the page taps it, and at once) and haz.mjs's games (haz.mjs's defaults)
import {play, guard, ROOT} from './lib.mjs';
import {playScript} from '/home/claude/work/critter/tests/lib/run.mjs';
import {level, cells} from './lib.mjs';
import {pathToFileURL} from 'node:url';
const demo = (await import(pathToFileURL(ROOT + '/levels/step-by-step/demo.js').href)).default;
const tracker = () => { const t = {max: 0, at: null, n: 0}; let wrapped = null; t.watch = (s) => { if (wrapped === s) return; wrapped = s; const e = s.emit;
  s.emit = (type, d) => { if (type === 'landed') { t.n++; if (d.drop > t.max) { t.max = d.drop; t.at = {x: +d.lem.x.toFixed(1), up: +(level.spawn.y - d.lem.y).toFixed(1), time: +s.time.toFixed(2), tag: t.tag}; } } e(type, d); }; }; return t; };
const dm = tracker();
const r = play(demo.map((a) => ({job: a.job, release: a.release, when: a.when, after: []})), {limit: 200, sendGuards: false, watch: dm.watch});
console.log('demo: home', r.home, 'lost', r.lost, 'landings', dm.n, 'longest', dm.max.toFixed(1), JSON.stringify(dm.at));
const build = ['build1', 'build2'].map((k) => demo.find((a) => a.key === k));
const hz = tracker(), sum = {}; let n = 0;
for (let g = 240; g <= 420; g += 12) for (let t = 1; t <= 44; t += 0.5) for (let id = 0; id < 10; id++) {
  hz.tag = {g, t, id};
  const plan = [guard(g), {job: 'build', after: [], when: (b, s) => b.id === id && s.time >= t && s.time < t + 0.05}, {...build[0], after: [0, 1]}, {...build[1], after: [0, 1]}];
  const q = play(plan, {limit: 170, watch: hz.watch});
  const x = q.log.find((l) => l.k === 1); if (!x || x.ok !== 1) continue;
  n++; const k = q.home === 10 ? 'ten home' : q.lost ? 'lost ' + q.lost + ' home ' + q.home : 'stuck, none lost, home ' + q.home; sum[k] = (sum[k] || 0) + 1;
}
console.log('haz games', n, JSON.stringify(sum));
console.log('haz longest survived fall', hz.max.toFixed(1), JSON.stringify(hz.at), '(landings counted in all games tried, also where the extra Build was not accepted)', hz.n);
