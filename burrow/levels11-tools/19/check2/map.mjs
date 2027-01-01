// node map.mjs x0 x1 y0 y1 dx dy : ground from the mask itself. '#' snow/soil (soft), 'X' hard, '~' water, '.' air, '+' mixed cell
import {mask, W, H} from './lib.mjs';
const [x0, x1, y0, y1, dx, dy] = process.argv.slice(2).map(Number);
let head = '      '; for (let x = x0; x < x1; x += dx) head += (Math.round((x - x0) / dx) % 10 === 0) ? String(x).padEnd(10).slice(0, 10) : ''; console.log(head);
for (let y = y0; y < y1; y += dy) { let r = '';
  for (let x = x0; x < x1; x += dx) { let s = 0, h = 0, w = 0, n = 0;
    for (let j = y; j < Math.min(H, y + dy); j++) for (let i = x; i < Math.min(W, x + dx); i++) { const c = mask[j * W + i]; n++; s += c & 1; h += (c >> 1) & 1; w += (c >> 2) & 1; }
    r += w > n / 2 ? '~' : s === 0 ? '.' : s < n ? (h ? 'x' : '+') : (h > n / 2 ? 'X' : '#'); }
  console.log(String(y).padStart(5) + ' ' + r); }
