import {fresh, clone, drop, run, tap, walks, R, sum, where} from './lib.mjs';
// every Dig taken on the first stair, followed to its end: spent or given back?
for (const X1 of [318.2, 326, 334, 342, 350, 358, 366, 370, 374, 376, 378, 379, 380, 381, 382, 382.7]) {
  const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1); tap(s, 0, 'build'); const x1 = s.taps[0].x; const seen = {};
  run(s, (s) => {
    for (const b of s.lems) if (b.state === 'walk' && R.isStair(s, b.x, b.y + 0.5)) {
      const c = clone(s); if (tap(c, b.id, 'dig')) {
        const t = c.time; run(c, (c) => c.time > t + 6 || (c.counts.dig > 0)); const back = c.counts.dig > 0, o = c.lems[b.id];
        const k = `${b.x < 400 ? 'foot' : 'end'} ${b.dir > 0 ? '>' : '<'} ${back ? 'given back' : 'SPENT'}`; const r = (seen[k] ??= {n: 0, x: [], eg: null}); r.n++; r.x.push(b.x); r.eg ??= `t ${t.toFixed(2)} #${b.id} ${b.x.toFixed(1)},${b.y} -> ${o.state}@${o.x.toFixed(1)},${o.y.toFixed(1)} ${o.alive ? '' : 'DEAD'} after ${(c.time - t).toFixed(2)} s ${JSON.stringify(c.log.filter((l) => l.type !== 'step').slice(0, 3))}`;
      } drop(c); }
    return s.time > 30;
  });
  console.log(x1, Object.entries(seen).map(([k, r]) => `\n    ${k}: ${r.n} at x ${Math.min(...r.x).toFixed(1)}..${Math.max(...r.x).toFixed(1)}  ${r.eg}`).join('') || 'refused everywhere on it');
}
