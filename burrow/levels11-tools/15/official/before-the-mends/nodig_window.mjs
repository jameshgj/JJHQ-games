// How wide is the win without the Dig (two Builds only)? Build 1: lemming 0 at every frame from x 374 on. Build 2: every walker, every frame.
// usage: node official/nodig_window.mjs [dt,dt,...]
import {R, fresh, clone, play, walker, zone} from '../lib15.mjs';
const dts = (process.argv[2] || '1/30,1/60,1/24').split(',').map(eval);
for (const dt of dts) { const s = fresh(); const firsts = [];
  while (s.time < 20) { const b = s.lems[0]; if (b && !b.alive) break; if (b && b.x >= 374 && b.y > 380) { const q = clone(s); if (R.give(q, q.lems[0], 'build')) firsts.push({q, x: b.x, y: b.y, t: s.time, fall: b.state}); } R.step(s, dt); }
  console.log('dt ' + dt.toFixed(4) + ': Build 1 taken from x 374 on at ' + firsts.length + ' frames, x ' + firsts[0]?.x.toFixed(1) + ' to ' + firsts.at(-1)?.x.toFixed(1));
  for (const f of firsts.filter((e) => e.x >= +(process.env.FROM || 0))) { const q0 = f.q, wins = []; let plays = 0;
    while (q0.time < 45 && !q0.over && !q0.stuck) { for (const w of q0.lems) if (walker(w)) { const q = clone(q0); if (!R.give(q, q.lems[w.id], 'build')) continue; plays++; const r = play({s: q, c: {back: [], b1: {forced: 1}, b2: {forced: 1}}, dt, o: {off: ['dig', 'tunnel']}}); if (r.home >= 8) wins.push({id: w.id, x: w.x, y: w.y, t: q0.time, z: zone(q0, w), d: w.dir, home: r.home}); } R.step(q0, dt); }
    const by = {}; for (const w of wins) { const k = '#' + w.id + ' ' + w.z + (w.d > 0 ? ' >' : ' <'); (by[k] ||= []).push(w); }
    console.log('  Build 1 at x ' + f.x.toFixed(2) + ' y ' + f.y.toFixed(0) + ' (' + f.fall + ', t ' + f.t.toFixed(2) + '): ' + wins.length + ' of ' + plays + ' second Builds pass' + Object.entries(by).map(([k, v]) => '; ' + k + ' x ' + Math.min(...v.map((e) => e.x)).toFixed(1) + '-' + Math.max(...v.map((e) => e.x)).toFixed(1) + ' t ' + Math.min(...v.map((e) => e.t)).toFixed(2) + '-' + Math.max(...v.map((e) => e.t)).toFixed(2) + ' home ' + [...new Set(v.map((e) => e.home))]).join('')); }
}
