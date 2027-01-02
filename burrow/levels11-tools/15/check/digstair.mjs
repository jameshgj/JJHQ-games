// A Dig given on the first stair: where is it taken, and what does it do?   node digstair.mjs [X1 ...]
import {fresh, clone, drop, run, tap, walks, R, sum, where} from './lib.mjs';
const xs = process.argv.slice(2).map(Number); const list = xs.length ? xs : [320, 330, 340, 350, 360, 370, 374, 376, 378, 379, 380, 381, 382, 382.6];
for (const X1 of list) {
  const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1); const x1 = s.lems[0].x; tap(s, 0, 'build');
  const got = []; let eg = null;
  run(s, (s) => {
    for (const b of s.lems) if (b.state === 'walk' && R.isStair(s, b.x, b.y + 0.5) && s.time < 24) {
      const c = clone(s); if (tap(c, b.id, 'dig')) { got.push({t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: b.y, dir: b.dir}); if (!eg) { const t = c.time; const tr = []; run(c, (c) => { const o = c.lems[b.id]; if (tr.length < 40 && (c.time - t) * 4 > tr.length) tr.push(`${o.state}@${o.x.toFixed(0)},${o.y.toFixed(1)}`); return c.time > t + 8; }); eg = {tr, log: c.log.filter((l) => l.type !== 'step')}; } } drop(c); }
    return s.time > 24;
  });
  console.log(`first stair at ${x1.toFixed(2)}: Dig taken on it ${got.length} times`, got.length ? `x ${Math.min(...got.map((g) => g.x))}..${Math.max(...got.map((g) => g.x))}` : '', got.length ? JSON.stringify(got[0]) + ' ' + eg.tr.slice(0, 14).join(' ') + ' ' + JSON.stringify(eg.log) : '');
}
