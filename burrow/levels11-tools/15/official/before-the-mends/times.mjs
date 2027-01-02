// POINT c, the seconds. usage: node official/times.mjs   (also: every play of returner k digging that brings home under 11-k, by Dig place)
import {R, G, fresh, clone, play, zone, walker, on} from '../lib15.mjs';
const span = (a) => a.length ? Math.min(...a).toFixed(2) + ' to ' + Math.max(...a).toFixed(2) : '-';
for (const dt of [1 / 30, 1 / 60, 1 / 24]) {
  console.log('dt ' + dt.toFixed(4));
  // the returners on the snow patch (walking left, x PL..PR), nobody digging; Build 1 at several places
  const on_ = [[], [], [], []], at = [[], [], [], []], ids = new Set();
  for (const xb1 of [318.5, 330, 345, 360, 377.5]) { const s = fresh(), c = {back: []}; let first = null; const T = new Map(); let b1 = false;
    while (s.time < 50 && !s.over) { if (first === null && s.spawned) first = s.time;
      const l = s.lems[0]; if (!b1 && l && walker(l) && l.dir > 0 && on(l, G.S) && l.x >= xb1) b1 = R.give(s, l, 'build');
      R.step(s, dt); for (const b of s.lems) if (walker(b) && b.dir < 0 && on(b, G.H, 2) && b.x < G.PR && b.x > G.PL) { const e = T.get(b.id) || T.set(b.id, {in: s.time, n: 0}).get(b.id); e.n += dt; } }
    [...T].sort((a, b) => a[1].in - b[1].in).forEach(([id, e], k) => { if (k < 4) { on_[k].push(e.n); at[k].push(e.in - first); ids.add(k + ':#' + id); } }); }
  for (let k = 0; k < 4; k++) console.log('  returner ' + (k + 1) + ': seconds on the patch ' + span(on_[k]) + ', comes on ' + span(at[k]) + ' s after the first lemming came out');
  console.log('  who: ' + [...ids].sort().join(' '));
  // Build windows for lemming 0: every frame it walks, is a Build taken there?
  const windows = (job2) => { const s = fresh(), acc = []; let b1 = false, c = {back: []};
    if (!job2) { while (s.time < 40 && !s.over) { const l = s.lems[0]; if (l && walker(l) && l.dir > 0 && on(l, G.S, 3) && l.x >= G.P) { const q = clone(s); acc.push({t: s.time, x: l.x, ok: R.give(q, q.lems[0], 'build')}); } R.step(s, dt); if (l && !l.alive) break; } }
    else play({dt, o: {xb2: 0}, limit: 60, each: (q0) => { const l = q0.lems[0]; if (l && walker(l) && l.dir < 0 && on(l, G.T, 3) && l.x > G.W2 - 1) { const q = clone(q0); acc.push({t: q0.time, x: l.x, ok: R.give(q, q.lems[0], 'build')}); } }});
    return acc; };
  for (const j of [0, 1]) { const a = windows(j), ok = a.filter((e) => e.ok); console.log('  lemming 0, Build ' + (j + 1) + ': walks there ' + (a.length * dt).toFixed(2) + ' s (x ' + a[0].x.toFixed(1) + ' to ' + a[a.length - 1].x.toFixed(1) + '); taken for ' + (ok.length * dt).toFixed(2) + ' s, x ' + (ok.length ? ok[0].x.toFixed(1) + ' to ' + ok[ok.length - 1].x.toFixed(1) : '-')); }
}
if (process.env.SHORT) process.exit(0);
// every failing dig play, by the Dig place
for (const dt of [1 / 30, 1 / 60, 1 / 24]) for (const k of [1, 2, 3, 4]) { const by = {}; let ex = null;
  for (let xb1 = G.P + 0.3; xb1 < G.W1; xb1 += 3) for (let xd = G.PR - 0.3; xd > G.PL; xd -= 3) { const r = play({dt, o: {xb1, k, xd}}); if (r.home < 11 - k) { const key = xd.toFixed(1) + ' home ' + r.home; by[key] = (by[key] || 0) + 1; ex ||= {xb1, xd, home: r.home}; } }
  if (ex) console.log('fail dt ' + dt.toFixed(4) + ' returner ' + k + ': by dig place ' + JSON.stringify(by) + ', one: ' + JSON.stringify(ex)); }
