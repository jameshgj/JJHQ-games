// item 5: the one Guard given to every walker at every half second up to 40 s; the demo's Builds go on
import {play, ROOT, up} from './lib.mjs';
import {pathToFileURL} from 'node:url';
const demo = (await import(pathToFileURL(ROOT + '/levels/step-by-step/demo.js').href)).default;
const [b1, b2] = ['build1', 'build2'].map((k) => demo.find((a) => a.key === k));
const groups = {}; let n = 0, stair = 0, refused = 0;
for (let t = 0.5; t <= 40; t += 0.5) for (let id = 0; id < 10; id++) {
  const plan = [{job: 'guard', when: (b, s) => b.id === id && s.time >= t && s.time < t + 0.05}, {...b1, after: []}, {...b2, after: [1]}];
  const r = play(plan, {limit: 200});
  const g = r.log.find((l) => l.k === 0); if (!g) continue; if (g.ok !== 1) { refused++; continue; }
  n++; if (g.up >= 1) stair++;
  const builds = r.log.filter((l) => l.job === 'build' && l.ok === 1).length;
  const k = `home ${r.home} lost ${r.lost} ${r.end} builds ${builds}`;
  (groups[k] ||= []).push({x: g.x, t: g.t, id, dir: g.dir, up: g.up, d: r.deaths});
}
const mm = (v) => v.length ? Math.min(...v) + '..' + Math.max(...v) : '-';
console.log(`guards given ${n} (refused ${refused}), on a stair ${stair}`);
for (const [k, v] of Object.entries(groups).sort((a, b) => b[1].length - a[1].length)) {
  const d = v.flatMap((e) => e.d);
  console.log(`${k} | ${v.length} games | guard x ${mm(v.map((e) => e.x))} t ${mm(v.map((e) => e.t))} right ${v.filter((e) => e.dir > 0).length} left ${v.filter((e) => e.dir < 0).length} | lost: ${[...new Set(d.map((e) => e.how))].join(',') || '-'} x ${mm(d.map((e) => e.x))} t ${mm(d.map((e) => e.t))}`);
}
