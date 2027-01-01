import fs from 'node:fs';
import {load, R} from './lib.mjs';
const L = await load(process.argv[2]);
const s = R.createGame(L.level, L.cells); const plan = [[0,'build',2.7],[1,'build',6.6],[9,'slant',24.37]]; let i = 0;
s.emit = (t, d) => { if (t === 'lost') console.log('lost', d.how, d.x, d.y); };
let last = '';
while (!s.over && s.time < 120) {
  while (i < plan.length && s.time >= plan[i][2] - 1e-6) { const b = s.lems[plan[i][0]]; const ok = R.give(s, b, plan[i][1]); console.log('give', plan[i][1], 'to', b.id, 'x', b.x.toFixed(0), 'y', b.y, 'dir', b.dir, ok ? '' : s.refusal.text); i++; }
  R.step(s, 1/30);
  const b = s.lems[1]; if (b && b.state !== last && i > 1) { console.log('lemming 1', b.state, b.x.toFixed(0), b.y, 'dir', b.dir, 't', s.time.toFixed(1)); last = b.state; }
}
console.log('home', s.home, 'lost', s.lost);
