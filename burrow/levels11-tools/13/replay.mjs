// replay a solver win from its report (node replay.mjs step-by-step_1.json "build x3"): every Build, and where walkers turned
import fs from 'node:fs';
import {level, cells, R, F, up} from './lib.mjs';
const [file, jobs] = process.argv.slice(2);
const w = JSON.parse(fs.readFileSync(file, 'utf8')).search.wins.find((v) => v.jobs === jobs);
const s = R.createGame(level, cells), dirs = new Map(), turns = [], deaths = [];
s.emit = (type, d) => { if (type === 'lost') deaths.push(`${d.how} x ${Math.round(d.x)} t ${s.time.toFixed(1)}`); };
let k = 0, i = 0;
while (!s.over && s.time < 200) {
  while (i < w.actions.length && w.actions[i].step <= k) { const a = w.actions[i++], b = s.lems[a.id];
    const ok = R.give(s, b, a.job); console.log(`${a.job} id ${a.id} t ${a.t} x ${b.x.toFixed(1)} up ${up(b).toFixed(1)} dir ${b.dir} ${b.state} ${ok}`);
    if (ok) dirs.set('aim' + a.id, b); }
  R.step(s, 1 / 30); k++;
  for (const b of s.lems) { if (!b.alive) continue; const o = dirs.get(b.id);
    if (b.state === 'build' && o?.st !== 'build') console.log(`  id ${b.id} begins at x ${b.x.toFixed(1)} up ${up(b).toFixed(1)} dir ${b.dir} t ${s.time.toFixed(2)}`);
    if (o && o.dir !== b.dir) turns.push({id: b.id, x: Math.round(b.x), up: Math.round(up(b)), t: +s.time.toFixed(1), to: b.dir});
    dirs.set(b.id, {dir: b.dir, st: b.state}); }
}
console.log('home', s.home, 'lost', s.lost, 'time', s.time.toFixed(1), deaths.join('; '));
console.log('turns:', turns.slice(0, 24).map((t) => `${t.id}@x${t.x},up${t.up},t${t.t}${t.to > 0 ? '>R' : '>L'}`).join(' '), '| of', turns.length);
