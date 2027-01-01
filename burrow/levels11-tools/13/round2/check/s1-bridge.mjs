// Item 2b, sly way 1: no Guard. The first lemming gets a Build at every frame of its way to the hole (walking right).
// How many live, and how wide is the crack between the bridge and the wall behind the hole (x 470)?
import {play} from './lib.mjs';
const rows = [];
const t0 = Date.now();
for (let f = 40; f < 520; f++) {
  const t = f / 60;
  let far = 0;
  const r = play([{job: 'build', id: 0, t}], {until: 60, stopStuck: false});
  const g = r.given[0];
  if (!g || !g.ok) { rows.push({t, x: g?.x, no: g?.why ?? 'gone'}); continue; }
  // the crack: first column from 469 backwards that has a stair piece above the hole
  const {stair} = r.state.grid; let c = null;
  for (let i = 469; i >= 430 && c === null; i--) for (let j = 485; j < 520; j++) if (stair[j * 480 + i]) { c = 469 - i; break; }
  rows.push({t: +t.toFixed(3), x: g.x, lost: r.lost, out: r.out, crack: c, first: r.firstDeath});
}
console.log('games', rows.length, 'ms each', ((Date.now() - t0) / rows.length).toFixed(1));
// join equal results
let from = null, prev = null;
const key = (r) => r.no ? 'refused ' + r.no : `lost ${r.lost} crack ${r.crack}`;
for (const r of [...rows, null]) { const k = r && key(r); if (k !== prev) { if (prev) console.log(`x ${from.x}..${last.x}: ${prev}`); from = r; prev = k; } var last = r; }
