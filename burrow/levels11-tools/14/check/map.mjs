import {cells, W, H} from './mine.mjs';
// coarse picture: '#' hard, '+' snow/soil, '.' open, '~' water, '%' mixed
for (let y = 320; y < 660; y += 12) { let r = '';
  for (let x = 0; x < W; x += 6) { let s = 0, h = 0, w = 0; for (let j = y; j < y + 12; j++) for (let i = x; i < x + 6; i++) { const c = cells[j * W + i]; if (c & 1) { s++; if (c & 2) h++; } if (c & 4) w++; }
    r += w ? '~' : s === 0 ? '.' : s < 36 ? "'" : h > s / 2 ? '#' : '+'; }
  console.log(String(y).padStart(4) + ' ' + r); }
const top = (x, y0) => { let y = y0; while (y < H && !(cells[y * W + x] & 1)) y++; return y; };
console.log('floor of the run (from y 380):', [90, 100, 104, 110, 150, 200, 250, 280, 284, 285, 286, 287].map((x) => x + ':' + top(x, 385)).join(' '));
console.log('first ground below y 420:', [280, 282, 284, 285, 286, 287, 288, 290, 292, 294, 296, 300, 310, 330, 350, 370, 376, 378, 380].map((x) => x + ':' + top(x, 470)).join(' '));
let hard = [], soft = []; for (const x of [283, 284, 285, 286, 287, 288, 289, 290, 292, 295, 300, 320, 350, 377]) { const y = top(x, 470); (cells[y * W + x] & 2 ? hard : soft).push(x); }
console.log('ramp columns hard:', hard.join(' '), '| soft:', soft.join(' '));
const col = (x, y0, y1) => { let out = [], p = null; for (let y = y0; y < y1; y++) { const c = cells[y * W + x] & 7, k = c & 1 ? (c & 2 ? 'hard' : 'soft') : c & 4 ? 'water' : 'open'; if (k !== p) { out.push(k + '@' + y); p = k; } } return out.join(' '); };
for (const x of [20, 30, 60, 100, 112, 120, 140, 151, 155, 200, 240, 246, 260, 281, 283, 285, 286, 290, 330]) console.log('x', x, col(x, 300, 760));
let sides = []; for (let x = 0; x < W; x++) if (!(cells[300 * W + x] & 1)) sides.push(x); console.log('open columns at y 300:', sides[0], '..', sides[sides.length - 1]);
console.log('any water cells:', cells.some((c) => c & 4));
