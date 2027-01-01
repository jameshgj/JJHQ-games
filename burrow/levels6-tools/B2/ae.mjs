// usage: node ae.mjs <level folder> <lip x> [--guardkey guard]
import {load, play, guardNth, R} from './lib.mjs';
const L = await load(process.argv[2]);
const lip = +process.argv[3];
if (process.env.XB) { const xb = +process.env.XB, i = L.script.findIndex((a) => a.key === 'build'); L.script[i] = {key: 'build', job: 'build', when: (b) => b.id === 0 && b.state === 'walk' && b.dir > 0 && b.x >= xb}; }
const sp = L.level.spawn;
// a: no taps
const idle = play(L, {skip: L.script.map((a) => a.key), end: 40});
console.log('b) no taps: first out t=' + idle.info.t0.toFixed(2) + ', first death ' + (idle.info.deaths[0] ? (idle.info.deaths[0].t - idle.info.t0).toFixed(2) + ' s after (' + idle.info.deaths[0].how + ' at ' + idle.info.deaths[0].x + ',' + idle.info.deaths[0].y + ')' : 'none'));
// returners with no guard
const ng = play(L, {skip: ['guard'], end: 120});
console.log('no guard: home ' + ng.s.home + ' lost ' + ng.s.lost + '; returners ' + ng.info.turns.map((u) => '#' + u.id + ' t=' + u.t.toFixed(1) + ' x=' + u.x.toFixed(0) + ',y=' + u.y.toFixed(0)).join(' | '));
console.log('  deaths ' + ng.info.deaths.map((d) => d.how + ' t=' + d.t.toFixed(1) + ' ' + d.x + ',' + d.y).join(' | '));
for (let k = 1; k <= 5; k++) {
  if (ng.info.turns.length < k) break;
  const T = ng.info.turns[k - 1];
  const rows = [];
  const xs = []; for (let x = Math.ceil(T.x); x >= lip - 2; x -= 3) xs.push(x);
  xs.push(lip + 1, lip);
  for (const gx of [...new Set(xs)].sort((a, b) => b - a)) {
    const rec = {};
    const r = play(L, {skip: ['guard'], extra: guardNth(k, gx, rec), end: 250});
    const v = rec.ok === undefined ? 'no tap (gone)' : rec.ok ? r.s.home + ' home' : 'refused: ' + rec.why;
    rows.push({gx, x: rec.x, y: rec.y, t: rec.t, v});
  }
  // merge
  const out = [];
  for (const r of rows) { const l = out[out.length - 1]; if (l && l.v === r.v) l.x1 = r.gx, l.t1 = r.t ?? l.t1; else out.push({v: r.v, x0: r.gx, x1: r.gx, t0: r.t, t1: r.t}); }
  console.log('guard on returner ' + k + ' (turns t=' + T.t.toFixed(1) + ' x=' + T.x.toFixed(0) + '): ' + out.map((o) => 'x ' + o.x0 + '..' + o.x1 + ' (t ' + (o.t0?.toFixed(1)) + '-' + (o.t1?.toFixed(1)) + '): ' + o.v).join(' ; '));
}
