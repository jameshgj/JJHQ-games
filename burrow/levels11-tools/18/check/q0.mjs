import {go, show, run} from './kit.mjs'; import demo from '/home/claude/work/critter/levels/both-sides/demo.js';
const r = go(); console.log('my plan', r.sum, r.t + 's', show(r)); for (const f of [20, 30, 50, 60, 120]) { const d = run(demo.map((e) => ({...e, k: e.key})), {dt: 1 / f}); console.log('demo at', f, d.sum, d.t + 's'); }
const n = run([], {until: 40}); console.log('no taps: first death', n.died[0].t, n.sum);
