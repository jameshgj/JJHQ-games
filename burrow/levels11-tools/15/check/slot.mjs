// How narrow is the slot that a stair over the shaft leaves at the far wall?
import {fresh, clone, drop, run, tap, walks, R} from './lib.mjs';
const dt = 1 / 60, s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 345); tap(s, 0, 'build');
run(s, (s) => s.lems.some((b) => walks(b, 330, 3) && b.dir < 0 && b.x < 110)); const id = 1, L = [];
while (s.lems[id].state === 'walk') { const c = clone(s), x = c.lems[id].x; if (tap(c, id, 'build')) { run(c, (c) => c.time > 75); const P = c.log.filter((l) => l.type === 'step' && l.top < 332 && l.len < 0), e = P[P.length - 1]; const end = Math.floor(e.x0 + e.len); let w = end; while (w > 0 && !R.isGround(c, w - 1, e.top - 4)) w--; L.push({x, n: P.length, lost: c.lost, slot: end - w}); } drop(c); R.step(s, dt); }
const d = L.filter((r) => r.lost > 0), h = {}; for (const r of d) { const k = r.slot > 12 ? 'over 12' : r.slot; h[k] = (h[k] ?? 0) + 1; } console.log(L.length, 'starts x 54 to 110;', d.length, 'kill; the slot at the far wall, in units: how many', JSON.stringify(h));
