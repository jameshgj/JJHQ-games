// Two slips at the patch, and the way back from each (with the spare Dig and the spare Tunnel).
//  1  the FIRST lemming digs: all ten are penned and nobody is ahead. One tunnels and gets the glider; while it bores, one behind it
//     digs again in the tunnel's floor, and that pit pens the rest. The one ahead is the scout; the second Tunnel lets the rest out.
//  2  Dig is tapped twice on the patch: two pits. Each gets its Tunnel.
// usage: node rescue.mjs
import {R, play, once, merge, demo, level} from './lib.mjs';
const walk = (b) => b.state === 'walk' && !b.aim, pit = (b) => walk(b) && b.y > 300 && b.y < 406 && b.x < 263;
const late = (s) => s.counts.guard === 0;
const tally = (title, rows) => { const n = {}; for (const r of rows) n[r.v] = (n[r.v] ?? 0) + 1; console.log(title + ': ' + Object.entries(n).map(([k, v]) => v + ' x ' + k).join('; ')); };
const word = (r) => r.home + ' home' + (r.lost ? ', ' + r.lost + ' lost' : '') + (r.info.stuckAt ? ' (stuck said)' : '');
// 1
for (const deep of [2, 4, 6, 8, 10, 12]) {
  const rows = [];
  for (let x = 181; x <= 229; x += 2) {
    const d = {}, t1 = {}, g = {}, d2 = {}, t2 = {};
    const r = play({skip: ['glide', 'dig', 'tunnel'], end: 300, extra: (s, i) => {
      once('dig', (b) => b.id === 0 && walk(b) && b.x >= x, d)(s, i);
      if (s.time > 26) once('tunnel', (b) => pit(b) && b.dir > 0 && b.turn > 0, t1)(s, i);
      if (t1.ok) { const b = s.lems[t1.id]; if (!b.glide) R.give(s, b, 'glide');
        const wall = d.x + 6.5;                       // the first pit's far wall, about
        const first = s.lems.filter((l) => l !== b && pit(l) && l.x <= b.x - 8 && l.x >= wall + deep).sort((p, q) => q.x - p.x)[0];
        if (!d2.ok && first && first.x < 257) { if (R.give(s, first, 'dig')) Object.assign(d2, {ok: true, x: first.x, t: s.time}); } }
      if (d2.ok && late(s)) for (const b of s.lems) if (!t2.ok && pit(b) && b.dir > 0 && b.state === 'walk') t2.ok = R.give(s, b, 'tunnel');
    }});
    rows.push({x, v: word(r)});
  }
  tally(`1  the first digs; the second pit begun ${deep} or more beyond the first one's wall, ${rows.length} places`, rows);
  if (deep === 6) for (const l of merge(rows)) console.log('      ' + l);
}
// 2
for (const order of ['right pit first', 'left pit first']) {
  const rows = [];
  for (let x1 = 181; x1 <= 229; x1 += 4) for (let x2 = 181; x2 <= 229; x2 += 4) {
    const d1 = {}, d2 = {}; let n = 0, next = 0;
    const r = play({skip: ['dig', 'tunnel'], end: 300, extra: (s, i) => {
      once('dig', (b) => b.id === 1 && walk(b) && b.x >= x1 && b.y < 296, d1)(s, i);
      if (d1.ok) once('dig', (b) => b.id === 2 && walk(b) && b.x >= x2 && b.y < 296, d2)(s, i);
      if (late(s) && s.time > next && n < 2) {
        const c = s.lems.filter((b) => pit(b) && b.dir > 0).sort((p, q) => order[0] === 'r' ? q.x - p.x : p.x - q.x);
        for (const b of c) if (R.give(s, b, 'tunnel')) { n++; next = s.time + 12; break; }
      }
    }});
    if (d2.ok) rows.push({x: x1, v: word(r)});
  }
  tally('2  two pits, ' + order + ', ' + rows.length + ' pairs', rows);
}
