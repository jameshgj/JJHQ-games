// The rules edge met on Level 9 (a Tunnel from a stair into the snow left above an earlier tunnel is spent and removes
// nothing): can this level reach it at the tunnel wall? Spare Build to a walker going right on floor 440 at bx, then the
// spare Tunnel to a walker going right at tx (on the stair or the floor). Counts ground cells the second tunnel takes.
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
const ground = (s) => { let n = 0; const g = s.grid; for (let y = 300; y < 450; y++) for (let x = 0; x < 480; x++) { const c = y * 480 + x; if (g.solid[c] && !g.wood[c]) n++; } return n; };
let tried = 0, taken = 0; const bad = [], lossy = [];
for (let bx = 190; bx <= 280; bx += 3) for (let tx = 230; tx <= 290; tx += 4) {
  let b0 = false, t = null, n0 = 0, took = null;
  const r = play(L, {end: 250, skip: ['dig2', 'dig3'], extra: (s) => {
    if (!b0) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir > 0 && Math.abs(l.x - bx) < 1.5 && l.y > 420 && l.y < 454); if (b && R.give(s, b, 'build')) b0 = s.time; return; }
    if (!t && s.time > b0 + 11) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir > 0 && Math.abs(l.x - tx) < 2 && l.y > 370 && l.y < 454); if (b) { const n = ground(s); if (R.give(s, b, 'tunnel')) { t = b; n0 = n; took = {y: Math.round(b.y), t: s.time}; } } return; }
    if (t && took.n === undefined && s.time > took.t + 6 && t.state !== 'tunnel' && !t.aim) took.n = n0 - ground(s);
  }});
  if (b0) tried++;
  if (took) { taken++; if (took.n === 0) bad.push({bx, tx, y: took.y}); if (r.s.home < 8) lossy.push({bx, tx, home: r.s.home}); }
}
console.log('games with the Build', tried, '| second tunnel taken', taken, '| removed nothing', bad.length, JSON.stringify(bad.slice(0, 5)), '| under 8 home', lossy.length, JSON.stringify(lossy.slice(0, 8)));
