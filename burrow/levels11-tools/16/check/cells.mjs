// Part a, from the cells: what closes the room, and at which heights could a Tunnel get out of it?
import {cells, level} from './lib.mjs';
const W = level.size.w, H = level.size.h;
const S = (x, y) => (cells[y * W + x] & 1) !== 0, Hd = (x, y) => (cells[y * W + x] & 2) !== 0;
console.log('spawn', JSON.stringify(level.spawn), 'door', JSON.stringify(level.door), 'need', level.need, 'of', level.total, '| water cells', cells.filter((c) => c & 4).length);
// runs of one column: [from, to, air|soft|ICE]
const col = (x, y0, y1) => { const out = []; let k = null, from = y0; for (let y = y0; y <= y1; y++) { const c = !S(x, y) ? 'air' : Hd(x, y) ? 'ICE' : 'snow'; if (c !== k) { if (k) out.push(`${k} ${from}-${y - 1}`); k = c; from = y; } } out.push(`${k} ${from}-${y1}`); return out.join(', '); };
for (const x of [6, 11, 12, 30, 55, 56, 61, 65, 66, 80, 110, 118, 124, 130, 140, 153, 154, 155, 156, 170, 183, 184, 200, 217, 218, 222, 227, 228, 290, 340, 355, 356, 368, 379, 380, 384, 400, 467, 468]) console.log('x' + x, col(x, 255, 535));
// flood the air of the room, 4-connected
const seen = new Uint8Array(W * H), q = [[288, 390]]; let n = 0, x0 = 999, x1 = 0, y0 = 9999, y1 = 0; seen[390 * W + 288] = 1;
while (q.length) { const [x, y] = q.pop(); n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + a, j = y + b; if (i < 0 || j < 0 || i >= W || j >= H || seen[j * W + i] || S(i, j)) continue; seen[j * W + i] = 1; q.push([i, j]); } }
console.log(`room air: ${n} cells, x ${x0}-${x1}, y ${y0}-${y1}`);
// For every height of the feet: what does a tunnel's box (rows y-21..y-1) meet, going out of the room to each side, until it is in open air that is not the room?
const way = (y, dir) => { for (let x = 290; x > 2 && x < W - 2; x += dir) { let any = false, hard = false; for (let j = y - 21; j <= y - 1; j++) { if (S(x, j)) { any = true; if (Hd(x, j)) hard = true; } } if (hard) return 'ICE at x' + x; if (!any && !seen[(y - 5) * W + x] && !S(x, y - 5)) return 'OUT at x' + x; } return 'edge'; };
for (const dir of [-1, 1]) { let last = null, from = 0; const out = []; for (let y = 300; y <= 401; y++) { const w = way(y, dir); if (w !== last) { if (last) out.push(`feet y ${from}-${y - 1}: ${last}`); last = w; from = y; } } out.push(`feet y ${from}-401: ${last}`); console.log(dir < 0 ? 'LEFT ' : 'RIGHT', out.join(' | ')); }
