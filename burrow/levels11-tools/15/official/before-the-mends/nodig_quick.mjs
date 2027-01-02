// The first Build of the win without the Dig: at which frames of lemming 0 does it work, with #3 building at 22.8 s? usage: node official/nodig_quick.mjs
import {R, fresh, clone, play, walker} from '../lib15.mjs';
for (const dt of [1 / 20, 1 / 24, 1 / 30, 1 / 47, 1 / 60, 1 / 120]) { const s = fresh(); const ok = [], no = [];
  while (s.time < 12) { const b = s.lems[0]; if (b && !b.alive) break; if (b && b.x >= 374 && b.y > 380) { const q = clone(s); if (R.give(q, q.lems[0], 'build')) {
      let done = false; const r = play({s: q, c: {back: [], b1: {forced: 1}, b2: {forced: 1}}, dt, o: {off: ['dig', 'tunnel']}, each: (z) => { if (!done && z.time >= 22.8 && z.lems[3] && walker(z.lems[3])) done = R.give(z, z.lems[3], 'build'); }});
      (r.home >= 8 ? ok : no).push({x: b.x, t: s.time, home: r.home}); } } R.step(s, dt); }
  console.log('dt 1/' + Math.round(1 / dt) + ': Build 1 taken at ' + (ok.length + no.length) + ' frames from x 374; passes at ' + ok.length + (ok.length ? ' (x ' + ok[0].x.toFixed(2) + ' to ' + ok.at(-1).x.toFixed(2) + ', ' + (ok.length * dt).toFixed(3) + ' s)' : '')); }
