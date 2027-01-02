// The solution, with one wrong tap on a lemming that has stepped into the hole while it is still being dug (the 2nd one digs, no Guard anywhere): what is taken, for how long, and how does it end?
// usage: node holewrong.mjs [spacing] [number of the digger, 1 = second out]
import * as L from './lib2.mjs';
const gap = +(process.argv[2] || 1), by = +(process.argv[3] || 1), out = {}; let digs = 0, open = 0; const secsIn = {};
for (let x = 297; x > 248; x -= gap) {
  const list = L.orders({dig: {w: (b) => b.id === by && L.room(b) === 'run patch' && b.dir < 0 && b.x < x}});
  const r = L.carry(L.mk(), list, {stopWhen: (s) => s.counts.dig === 0}); const s = r.s, names = r.names; digs++; const t0 = s.time; let any = 0;
  while (s.time < t0 + 4) { for (const b of s.lems) if (L.walking(b) && b.y > 330.5 && b.y < 350 && b.x > 245 && b.x < 300) { any++; for (const j of ['tunnel', 'slant', 'build']) { const c = L.clone(s); if (!L.give(c, c.lems[b.id], j)) continue; const q = L.carry(c, list, {names, maxT: 300, quietFor: 2, stopWhen: (z) => z.lost > 6}); const k = `${j} ${b.dir > 0 ? 'R' : 'L'} to #${b.id} => home ${q.home} lost ${q.lost}${q.stuck ? ' stuck' : ''}`; (out[k] ||= []).push([x, +(s.time - t0).toFixed(2), b.x.toFixed(0) + ',' + b.y.toFixed(0), q.left.slice(0, 2).join(' ')]); } } 
    const g = list.find((o) => o.n === 'glide'); if (!('glide' in names)) { const b = s.lems.find((b) => L.walking(b) && g.w(b, s)); if (b && L.give(s, b, 'glide')) names.glide = s.time; } L.step(s, 1 / 30); }
  secsIn[x] = any / 30; if (any) open++;
}
console.log('digs', digs, 'in', open, 'of them somebody walks in the hole before it is through; seconds:', JSON.stringify(Object.values(secsIn).map((a) => +a.toFixed(2)))); for (const [k, v] of Object.entries(out)) console.log('  ', k, v.length + 'x', 'dig at', Math.min(...v.map((a) => a[0])) + '..' + Math.max(...v.map((a) => a[0])), 's after the Dig', Math.min(...v.map((a) => a[1])) + '..' + Math.max(...v.map((a) => a[1])), 'e.g.', v[0].join(' '));
