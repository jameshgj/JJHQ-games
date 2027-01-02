// THE TEMPTING WRONG IDEA: the second stair given to the first one that comes back, to bridge the shaft, at every place on the hill. Who is lost?
// usage: node wrongidea.mjs [step=1] [dt=1/30]
import {R, G, play, walker, on} from './lib15.mjs';
const step = +(process.argv[2] || 1), dt = eval(process.argv[3] || '1/30'), runs = []; let last = null;
for (let x = G.SX - 1; x > G.L; x -= step) { let done = null, at = 0; const r = play({dt, limit: 120, o: {off: ['dig', 'tunnel']}, each: (s, c) => { if (!c.b1 || done) return; const b = s.lems.find((l) => walker(l) && l.dir < 0 && on(l, G.H, 2) && l.x <= x && l.x > x - 3); if (b) { done = R.give(s, b, 'build') ? 'taken' : s.refusal.text; at = b.x; c.b2 = {forced: 1}; } }});
  const k = (done || 'nobody came') + ', lost ' + r.lost + ', home ' + r.home + (r.stuck ? ', stuck' : ''); if (!last || last.k !== k) runs.push(last = {k, x0: x, x1: x}); else last.x1 = x; }
console.log('second stair walking left from (dt ' + dt.toFixed(4) + '):'); for (const r of runs) console.log('  x ' + r.x0.toFixed(0) + ' to ' + r.x1.toFixed(0) + ': ' + r.k);
