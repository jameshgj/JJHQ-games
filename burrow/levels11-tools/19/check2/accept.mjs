// every standable place on the new ground x both ways x every job: taken or refused, and why. node accept.mjs x0 x1 y0 y1 [job,..]
import {level, mask, createGame, step, give, W} from './lib.mjs';
const [x0, x1, y0, y1] = process.argv.slice(2, 6).map(Number), only = process.argv[6]?.split(',');
const solid = (x, y) => mask[Math.floor(y) * W + Math.floor(x)] & 1, rows = {};
const s0 = createGame(level, mask); while (!s0.lems.length) step(s0, 1 / 30);
for (const job of only ?? ['guard', 'dig', 'tunnel', 'slant', 'build']) for (const dir of [1, -1]) { let cur = null; const out = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x += 1) { if (!solid(x, y) || solid(x, y - 1)) continue; let room = true; for (let k = 1; k <= 17; k++) if (solid(x, y - k)) room = false; if (!room) continue;
    const s = createGame(level, mask); step(s, 1 / 30); while (!s.lems.length) step(s, 1 / 30); const b = s.lems[0]; Object.assign(b, {x: x + 0.5, y, dir, state: 'walk', turn: 0, land: 0, glide: false, aim: null});
    const ok = give(s, b, job); out.push([x, y, ok ? (b.aim ? 'walks to ' + b.aim.x.toFixed(0) : 'TAKEN') : 'no: ' + s.refusal.text.slice(0, 46)]); }
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const st = []; for (const [x, y, v] of out) { const l = st.findLast((l) => l.v === v && x - l.b <= 1 && Math.abs(y - l.y) <= 9); if (l) { l.b = x; l.y = y; } else st.push({a: x, b: x, y0: y, y, v}); }
  console.log(job, dir > 0 ? '>' : '<', st.map((l) => `${l.a}..${l.b} (y ${l.y0}${l.y !== l.y0 ? '..' + l.y : ''}) ${l.v}`).join(' | ')); }
