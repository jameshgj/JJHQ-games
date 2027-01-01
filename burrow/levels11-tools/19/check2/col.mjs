import {mask, W, H} from './lib.mjs';
for (const x of process.argv.slice(2).map(Number)) { let p = mask[x] & 3, o = [`0:${p}`]; for (let y = 1; y < H; y++) { const c = mask[y * W + x] & 3; if (c !== p) { o.push(`${y}:${c}`); p = c; } } console.log('x', x, o.filter((q) => +q.split(':')[0] > 255 && +q.split(':')[0] < 760).join(' ')); }
