// A1: every frame of #1's life up to the lip as the Guard's moment x every moment of the glider. node A.mjs fps glideStep
import {level, mask, createGame, step, give} from './lib.mjs'; import {zone} from './w.mjs';
const fps = +process.argv[2], gs = +(process.argv[3] ?? 1), dt = 1 / fps;
export function one(tg, tG, until = 31) { const s = createGame(level, mask); let g = null, gl = null, n = 0;
  while (s.time < until && !s.over) { const a = s.lems[0], b = s.lems[1];
    if (gl === null && n >= tg && a?.alive && a.state !== 'dead') { if (give(s, a, 'glide')) gl = s.time; }
    if (g === null && n >= tG) { if (!b || !b.alive) return null; g = give(s, b, 'guard') ? {t: s.time, x: b.x, y: b.y, z: zone(b), ahead: a.y > b.y + 1 || a.x > b.x, az: zone(a), ax: a.x} : {no: 1, z: zone(b), st: b.state}; if (g.no) return g; }
    step(s, dt); n++; }
  const top = s.lems.filter((b) => b.alive && ['cave', 'run', 'pit', 'chute', 'under', 'ledge'].includes(zone(b))).length, a = s.lems[0];
  return {...g, gl, lost: s.lost, top, scout: a.alive ? zone(a) : 'DEAD'}; }
if (process.argv[2]) {
  const R = {}, bad = []; let n = 0, refused = {}; const f0 = Math.round(2.05 * fps), f1 = Math.round(14.2 * fps);
  const glides = [0.6, 3, 6, 9, 11].map((t) => Math.round(t * fps)); for (let f = Math.round(11.5 * fps); f <= 15 * fps; f += gs) glides.push(f);
  for (const tg of glides) for (let tG = f0; tG <= f1; tG++) {
    if (tg > 11.2 * fps && tG < 11.4 * fps && tG % (fps / 2)) continue;       // far back on the run the glider's late moment is no matter: two a second
    const r = one(tg, tG); if (!r) continue; n++;
    if (r.no) { refused[r.z + '/' + r.st] = (refused[r.z + '/' + r.st] ?? 0) + 1; continue; }
    if (r.gl === null || r.scout === 'DEAD' && r.lost === 1) { const k = 'glider given too late: the scout himself is dead'; R[k] = (R[k] ?? 0) + 1; if (r.lost === 1) continue; }
    const ok = r.ahead && r.lost === 0 && r.top === 9 && ['slope', 'shelf'].includes(r.scout);
    const k = `${r.z}: ${ok ? 'good' : 'BAD'}`; R[k] = (R[k] ?? 0) + 1;
    if (!ok) bad.push(`glide ${(tg / fps).toFixed(2)} guard f${tG} ${r.t.toFixed(2)}s x ${r.x.toFixed(2)},${r.y} ahead ${r.ahead} (${r.az} ${r.ax.toFixed(1)}) lost ${r.lost} top ${r.top} scout ${r.scout}`); }
  console.log(`fps ${fps}: ${n} games`, JSON.stringify(R), 'refused', JSON.stringify(refused)); console.log('BAD', bad.length);
  const u = {}; for (const b of bad) { const k = b.replace(/glide \S+ /, '').replace(/\(.*?\) /, ''); u[k] = (u[k] ?? 0) + 1; } for (const k in u) console.log('  ', u[k], 'x', k); }
