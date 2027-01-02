// While the Dig is under way, and just after it: the others come to the hole, step into it, fall. Which jobs are taken there, by whom, and what comes of it?
// usage: node holejobs.mjs [spacing of the Dig's place]
import * as L from './lib2.mjs';
const gap = +(process.argv[2] || 2), out = {}; let digs = 0, offers = 0, taken = 0; const t00 = Date.now();
for (const [gid, gx] of [[null, 0], [1, 236], [1, 180], [1, 120], [2, 236], [2, 120]]) for (const dir of gid === null ? [-1] : [-1, 1]) for (let x = 249; x < 298; x += gap) {
  const s = L.mk(); let g = null, dug = null, t0 = 0;
  while (s.time < 45 && !(dug && s.time > t0 + 5)) {
    const a = s.lems[0]; if (a && !a.glide && a.x < 300) L.give(s, a, 'glide');
    if (gid !== null && !g) { const b = s.lems[gid]; if (b && L.walking(b) && b.x <= gx) { L.give(s, b, 'guard'); g = b; } }
    if (!dug) { const b = s.lems.find((b) => L.walking(b) && !b.glide && L.room(b) === 'run patch' && b.dir === dir && (b.x - x) * dir > 0 && Math.abs(b.x - x) < 3 && (gid === null || g)); if (b && L.give(s, b, 'dig')) { dug = b; t0 = s.time; digs++; } }
    if (dug) for (const b of s.lems) if (L.walking(b) && b.y > 325 && b.y < 367 && b.x > 225) for (const j of ['tunnel', 'slant', 'build']) { offers++; const c = L.clone(s, true); if (!L.give(c, c.lems[b.id], j)) continue; taken++; const where = b.y > 330.5 && b.y < 350 ? 'in the hole' : L.room(b); const key = `${j} ${b.dir > 0 ? 'R' : 'L'} ${where}${s.lems[dug.id].state === 'dig' ? ', the digger at work' : ''}`; const o = (out[key] ||= {n: 0, e: [], y: [1e9, -1e9], x: [1e9, -1e9]}); o.n++; o.y = [Math.min(o.y[0], b.y), Math.max(o.y[1], b.y)]; o.x = [Math.min(o.x[0], b.x), Math.max(o.x[1], b.x)]; if (o.e.length < 400) o.e.push([gid, gx, dir, x, +s.time.toFixed(3), b.id]); }
    L.step(s, 1 / 30);
  }
}
console.log('digs', digs, 'offers', offers, 'taken', taken, ((Date.now() - t00) / 1000).toFixed(0) + ' s'); for (const [k, v] of Object.entries(out)) console.log('  ', k.padEnd(44), v.n + 'x', 'y', v.y.map((a) => a.toFixed(0)).join('..'), 'x', v.x.map((a) => a.toFixed(0)).join('..'), 'e.g.', JSON.stringify(v.e[0]));
