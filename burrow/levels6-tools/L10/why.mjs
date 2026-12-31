// the sweep's guard rows that ans.mjs cannot bring to 8: how many are already lost (or past saving) when the tap is made
import fs from 'node:fs';
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
const rows = JSON.parse(fs.readFileSync(process.argv[3])).filter((r) => r.job === 'guard' && ['lost', 'stuck'].includes(r.cls));
for (const row of rows.filter((r) => process.argv.slice(4).map(Number).includes(r.x) && r.dir === 1 && r.mode === 'turn')) {
  let given = false, at = null;
  const r = play(L, {skip: ['guard'], end: 300, extra: (s, info) => {
    if (given || s.counts.build === L.level.jobs.build) return;
    const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir === row.dir && Math.abs(l.x - row.x) < 1.5 && Math.abs(l.y - row.y) <= 4);
    if (b && R.give(s, b, 'guard')) { given = true; at = {id: b.id, t: +s.time.toFixed(1), lost: s.lost, others: s.lems.filter((l) => l.alive && l !== b).map((l) => `#${l.id}:${Math.round(l.x)}${l.dir > 0 ? '>' : '<'}${l.state === 'walk' ? '' : l.state}`).join(' ')}; }
  }});
  console.log('row x', row.x, 'tap', JSON.stringify(at), 'deaths at', r.info.deaths.map((d) => d.t.toFixed(1)).join(' '));
}
