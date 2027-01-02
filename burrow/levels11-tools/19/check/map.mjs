// runs of ground by column or row: node map.mjs col x0 x1 step | row y0 y1 step | win x0 x1 y0 y1 (ascii, one char a cell)
import {mask, W, H} from './lib.mjs';
const [, , kind, a, b, c, d] = process.argv, n = [a, b, c, d].map(Number);
const ch = (i, j) => { const m = mask[j * W + i]; return m & 4 ? '~' : !(m & 1) ? '.' : m & 2 ? '#' : 's'; };
const runs = (get, len) => { let s = '', st = 0; for (let k = 1; k <= len; k++) if (k === len || get(k) !== get(st)) { if (get(st) !== '.') s += ` ${get(st)}${st}-${k - 1}`; st = k; } return s; };
if (kind === 'col') for (let i = n[0]; i <= n[1]; i += n[2]) console.log('x' + i, runs((j) => ch(i, j), H));
if (kind === 'row') for (let j = n[0]; j <= n[1]; j += n[2]) console.log('y' + j, runs((i) => ch(i, j), W));
if (kind === 'win') for (let j = n[2]; j <= n[3]; j++) console.log(String(j).padStart(4), Array.from({length: n[1] - n[0] + 1}, (_, k) => ch(n[0] + k, j)).join(''));
