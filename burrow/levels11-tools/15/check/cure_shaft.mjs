// A lower roof over the shaft's lip (x 14 to 96, down to y R), in memory: what becomes of a stair built towards the shaft, and does the rest still go?
import {fresh, clone, drop, run, tap, walks, R, cells, W, setGround} from './lib.mjs';
const RR = +(process.argv[2] ?? 298), c = cells.slice(); for (let y = 232; y < RR; y++) for (let x = 14; x < 96; x++) c[y * W + x] = 3; setGround(c);
const dt = 1 / 60, s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 345); tap(s, 0, 'build'); run(s, (s) => s.lems.some((b) => walks(b, 330, 3) && b.dir < 0 && b.x < 198)); const h = {};
while (s.lems[1].state === 'walk') { const a = clone(s), x = a.lems[1].x; let k = 'refused'; if (tap(a, 1, 'build')) { run(a, (a) => a.time > 75); const P = a.log.filter((l) => l.type === 'step' && l.len < 0), e = P[P.length - 1]; k = a.lost === 0 ? 'holds all' : `${a.lost} die, slot ${Math.floor(e.x0 + e.len) - 14 > 12 ? 'wide (over 12)' : Math.floor(e.x0 + e.len) < 54 ? 'narrow' : 'not over the shaft'}`; } const z = x < 96 ? 'bare stone' : 'right of it'; h[`${z}: ${k}`] = (h[`${z}: ${k}`] ?? 0) + 1; drop(a); R.step(s, dt); }
console.log('roof down to', RR, JSON.stringify(h));
