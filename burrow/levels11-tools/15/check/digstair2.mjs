import {fresh, clone, drop, run, tap, walks, R, sum, where} from './lib.mjs';
for (const [X1, tx, id] of [[370.2, 383.5, 2], [380.2, 384, 2], [380.2, 400, 2], [380.2, 440, 4]]) {
  const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1); tap(s, 0, 'build');
  run(s, (s) => { const b = s.lems[id]; return b && b.state === 'walk' && R.isStair(s, b.x, b.y + 0.5) && b.x >= tx; });
  const b = s.lems[id]; console.log(`\nfirst stair ${s.taps[0].x}; Dig to #${id} at ${b.x.toFixed(1)},${b.y} t ${s.time.toFixed(2)}:`, tap(s, id, 'dig'), 'aim', JSON.stringify(b.aim), 'state', b.state, 'digs left', s.counts.dig);
  let last = ''; const t0 = s.time;
  run(s, (s) => { const k = `${b.state} aim ${b.aim ? b.aim.x.toFixed(1) + ',' + b.aim.y : '-'} dir ${b.dir} digs ${s.counts.dig} | ${s.say}`; if (k !== last) { console.log('  ', s.time.toFixed(2), b.x.toFixed(1), b.y.toFixed(1), k); last = k; } return s.time > t0 + 12 || !b.alive; });
}
