// For every lost row of a sweep where the moved job is the Guard: what a player with the second Guard can still save.
// usage: node ans.mjs <level folder> <sweep json> <lip> <build x0> <build x1>
import fs from 'node:fs';
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const lip = +process.argv[4], xb0 = +process.argv[5], xb1 = +process.argv[6];
const rows = JSON.parse(fs.readFileSync(process.argv[3])).filter((r) => r.job === 'guard' && ['lost', 'stuck'].includes(r.cls));
const floor = L.level.spawn.y, out = [];
const walker = (s, f) => s.lems.find((b) => b.alive && b.state === 'walk' && !b.aim && f(b));
for (const row of rows) {
  let best = -1, how = '';
  const bkey = L.script.findIndex((a) => a.key === 'build');
  for (const near of [110, 70, 40, 12]) for (const rel of ['soon', 'after build', 'never']) for (const nth of [1, 2]) {
    const st = {seen: new Set()};
    const extra = (s) => {
      const built = s.counts.build < L.level.jobs.build;
      if (!st.g1) {
        if (row.mode === 'turn' && !built) return;
        const b = walker(s, (l) => l.dir === row.dir && Math.abs(l.x - row.x) < 1.5 && Math.abs(l.y - row.y) <= 4);
        if (b && R.give(s, b, 'guard')) st.g1 = b; return;
      }
      if (!st.g2) {
        const b = walker(s, (l) => l.dir < 0 && Math.abs(l.y - floor) < 8 && l.x < st.g1.x - 3 && l.x <= lip + near && l.x >= lip);
        if (b) { st.seen.add(b.id); if (st.seen.size >= nth && R.give(s, b, 'guard')) { st.g2 = b; st.t2 = s.time; } }
        return;
      }
      if (s.time < st.t2 + 0.3) return;
      const bs = s.lems.find((l) => l.alive && l.state === 'build');
      const go = rel === 'soon' || (rel === 'after build' && built && !bs);
      if (go && !st.rel && st.g1.state === 'guard' && R.release(s, st.g1)) st.rel = true;
      if (!built) { const b = walker(s, (l) => l.dir > 0 && Math.abs(l.y - floor) < 8 && l.x >= xb0 && l.x < xb1); if (b) R.give(s, b, 'build'); }
    };
    const r = play(L, {skip: ['guard', 'build'].filter((k) => k === 'guard' || row.mode !== 'turn'), extra, end: 300});
    if (st.g1 && r.s.home > best) { best = r.s.home; how = `second guard ${nth === 1 ? 'first' : 'second'} coming back within ${near} of lip, first released ${rel}`; }
  }
  out.push({row, best, how});
}
fs.writeFileSync('ans.json', JSON.stringify(out.map((o) => ({mode: o.row.mode, dir: o.row.dir, x: o.row.x, y: o.row.y, t: o.row.t, home: o.row.home, spare: o.row.spare, best: o.best, how: o.how}))));
const bad = out.filter((o) => o.best < 8);
console.log(rows.length + ' guard rows lost or stuck; answered with 10 home: ' + out.filter((o) => o.best === 10).length + ', 9: ' + out.filter((o) => o.best === 9).length + ', 8: ' + out.filter((o) => o.best === 8).length + ', under 8: ' + bad.length);
for (const o of bad) console.log('  not answered:', o.row.mode, o.row.dir > 0 ? 'right' : 'left', 'x', o.row.x, 'y', o.row.y, 't', o.row.t, 'best', o.best);
