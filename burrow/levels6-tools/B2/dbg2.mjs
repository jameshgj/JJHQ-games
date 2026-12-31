import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const g = +process.argv[3], near = +process.argv[4];
const st = {}; const walker = (s, f) => s.lems.find((b) => b.alive && b.state === 'walk' && !b.aim && f(b));
const r = play(L, {skip: ['guard', 'build'], end: 100, extra: (s) => {
  if (!st.g1) { const b = walker(s, (l) => l.id === 0 && l.dir > 0 && l.x >= g); if (b && R.give(s, b, 'guard')) { st.g1 = b; console.log('g1', b.x, s.time.toFixed(1)); } return; }
  if (!st.g2) { const b = walker(s, (l) => l.dir < 0 && Math.abs(l.y - 360) < 8 && l.x < st.g1.x - 5 && l.x <= 56 + near && l.x >= 56); if (b && R.give(s, b, 'guard')) { st.g2 = b; st.t2 = s.time; console.log('g2', b.id, b.x.toFixed(1), s.time.toFixed(1)); } }
  if (st.g2 && !st.rel && s.time > st.t2 + 0.5 && R.release(s, st.g1)) { st.rel = true; console.log('rel', s.time.toFixed(1), st.g1.dir, st.g1.x); }
  if (st.rel && !st.b) { const b = walker(s, (l) => l.dir > 0 && Math.abs(l.y - 360) < 8 && l.x >= 195 && l.x < 207); if (b && R.give(s, b, 'build')) { st.b = b; console.log('build', b.id, s.time.toFixed(1)); } }
}});
console.log(r.s.home, r.s.lost, r.info.deaths.map((d) => d.how + d.t.toFixed(1) + ' ' + d.x + ',' + d.y).join(' | '), r.s.counts);
for (const b of r.s.lems) if (b.alive) console.log(b.id, b.state, b.x.toFixed(0), b.y, b.dir);
