// Every level's own demo under studio's rules, line (b)'s and the joined ones, at four frame times: every lemming's place at every step,
// the whole ground at the end (solid, stair, wood, dug), the end time and who gets the longer stay at the door.
import {R, use, load, start, run, world, V} from './lib.mjs'; await use('b');
const LV = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark']; let bad = 0;
for (const name of LV) { const script = (await import(V + 'joined/levels/' + name + '/demo.js')).default, o = [];
  for (const dt of [1 / 30, 1 / 60, .05, 4 / 30]) { const res = {};
    for (const v of ['a', 'bA', 'joined']) { const st = start(world(name, {jobs: load(name).level.jobs}), v), used = {}, seen = [], path = [];
      run(v, st, 200, dt, (s) => { for (const a of script) if (!used[a.key]) { const b = s.lems.find((l) => l.alive && (a.release ? l.state === 'guard' && a.when(l, s) : l.state === 'walk' && a.when(l, s))); if (b) used[a.key] = a.release ? R[v].release(s, b) : R[v].give(s, b, a.job); } for (const l of s.lems) { path.push(l.x, l.y, l.dir); if (l.state === 'exit' && !seen.some((q) => q[0] === l.id)) seen.push([l.id, l.wave]); } });
      res[v] = {home: st.home, t: st.time.toFixed(3), path: path.join(), ground: ['solid', 'stair', 'wood', 'dug'].map((g) => Buffer.from(st.grid[g].buffer).toString('latin1')).join(''), stairs: st.grid.stair.reduce((x, y) => x + y, 0), wave: seen.map((q, i) => (q[1] ? i + 1 : 0)).filter(Boolean).join()}; }
    const J = res.joined, same = ['a', 'bA'].every((v) => res[v].path === J.path && res[v].ground === J.ground && res[v].t === J.t); if (!same || J.home !== 10 || J.wave !== String(load(name).level.need)) bad++; o.push(`${J.home} home ${J.t} s, longer stay on arrival ${J.wave}, ${J.stairs} stair cells${same ? '' : ' DIFFERS'}`); }
  console.log(name + ': ' + [...new Set(o)].join(' | ')); }
console.log(bad ? bad + ' runs differ or fail' : 'all 40 runs: the same path for every lemming, the same ground, ten home');
