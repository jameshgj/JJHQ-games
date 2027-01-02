// Can the ground be changed so that a side is skipped? Every Build and every Tunnel from every standing place, by region.
import {R, level, fresh, clone} from './lib.mjs';
const W = level.size.w, base = fresh(); R.step(base, 0.6); base.nextSpawn = 1e9;           // one lemming out, no more
const proto = base.lems[0];
const put = (s, x, y, dir, glide = true) => { s.lems = [{...proto, x, y, dir, glide, state: 'walk', aim: null, turn: 0, land: 0}]; s.counts = {...s.counts, build: 1, tunnel: 1}; return s.lems[0]; };
// every place a walker can stand at column x: tops of ground or stair with 17 free above
function stands(s, x, y0, y1) { const out = []; for (let y = y0; y <= y1; y++) { const fl = R.isGround(s, x, y + 0.5) || (R.isStair(s, x, y + 0.5) && !R.isSolid(s, x, y - 0.5)); if (!fl || R.isGround(s, x, y - 0.5)) continue; let room = true; for (let k = 1; k <= 17; k++) if (R.isGround(s, x, y - k)) room = false; if (room) out.push(y); } return out; }
const t0 = Date.now();
// 1. the gallery
let n = 0, bad = []; for (let x = 157; x < 422; x += 0.1) for (const dir of [1, -1]) for (const job of ['build', 'tunnel']) { const b = put(base, x, 330, dir); n++; if (R.give(base, b, job)) bad.push([job, x.toFixed(1), dir]); }
console.log('1. gallery: tried', n, 'Builds and Tunnels; taken:', bad.length, JSON.stringify(bad.slice(0, 5)));
// run a Build begun here to its end, calling see(state) after each piece
function builds(x, y, dir, see) { const s = clone(base); const b = put(s, x, y, dir); if (!R.give(s, b, 'build')) return false; let q = 0; for (let t = 0; t < 14 && b.state === 'build'; t += 0.02) { R.step(s, 0.02); if (b.q !== q) { q = b.q; see(s, q); } } return true; }
// try the Tunnel from every standing place in the box of columns; returns those taken
function tunnels(s, x0, x1, y0, y1, dx) { const keep = s.lems, out = []; for (let x = x0; x < x1; x += dx) for (const y of stands(s, x, y0, y1)) for (const dir of [1, -1]) { const b = put(s, x, y, dir); s.counts.tunnel = 1; const snap = null; if (R.give(s, b, 'tunnel')) { out.push([+x.toFixed(2), y, dir, b.state]); } } s.lems = keep; return out; }
// 2. both gliders left: Tunnel on the bare ground, then after every piece of every Build
const bare = clone(base); console.log('2. left side, bare ground, Tunnel taken from:', JSON.stringify(tunnels(bare, 30, 210, 340, 619, 0.25)));
let nb = 0, taken = [], lowTop = {pit: 999, step: 999, slope: 999, rim: 999}, hi = 999;
for (let x = 30; x < 210; x += 0.5) for (const y of stands(bare, x, 340, 619)) for (const dir of [1, -1]) {
  const reg = y > 610 ? 'pit' : y > 540 ? 'step' : y === 494 ? 'rim' : 'slope';
  const ok = builds(x, y, dir, (s, q) => { const b = s.lems[0]; lowTop[reg] = Math.min(lowTop[reg], b.y); const c = clone(s); c.lems = []; const near = tunnels(c, Math.max(30, x - 20), Math.min(210, x + 150), 340, 619, 1); if (near.length) taken.push([x, y, dir, q, near[0]]); });
  if (ok) nb++;
}
console.log('   Builds taken on the left side:', nb, '; highest builder by region', JSON.stringify(lowTop), '; Tunnels taken after any piece:', taken.length, JSON.stringify(taken.slice(0, 4)));
// 3. both gliders right: open the plug, then every Build in the hall, on the ledge, in the tunnel and in the pit
const hall = clone(base); { const b = put(hall, 300, 610, -1); console.log('3. hall Tunnel:', R.give(hall, b, 'tunnel')); for (let t = 0; t < 30 && hall.counts.tunnel + (b.y < 616 ? 1 : 0) > 0; t += 0.02) { R.step(hall, 0.02); if (b.y > 616) break; } console.log('   the tunneller stands at', b.x.toFixed(1), b.y, b.state); }
let nr = 0, best422 = 999, best156 = 999;
for (const src of [clone(base), hall]) for (let x = 150; x < 460; x += 0.5) for (const y of stands(src, x, 500, 619)) { if (x < 240 && src !== hall) continue; if (x < 182) continue; for (const dir of [1, -1]) {
  const s = clone(src); const b = put(s, x, y, dir); if (!R.give(s, b, 'build')) continue; nr++; for (let t = 0; t < 14 && b.state === 'build'; t += 0.02) R.step(s, 0.02);
  for (let j = 331; j < 619; j++) { if (s.grid.stair[j * W + 422]) { best422 = Math.min(best422, j); break; } } for (let j = 331; j < 619; j++) if (s.grid.stair[j * W + 156]) { best156 = Math.min(best156, j); break; } } }
console.log('   Builds taken on the right side:', nr, '; highest twig under the right edge y', best422, '(drop', best422 - 330, '), under the left edge y', best156);
console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s');
