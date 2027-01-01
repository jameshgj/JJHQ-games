// The ground as the rules see it: floors and roofs column by column, runs of equal columns joined.
import {load} from './lib.mjs';
const {level, cells} = load(); const W = 480, H = 1040;
const bit = (x, y, b) => (cells[y * W + x] >> b) & 1;
let counts = [0, 0, 0, 0]; for (const c of cells) for (let b = 0; b < 4; b++) counts[b] += (c >> b) & 1;
console.log('cells solid, hard, water, earth:', counts.join(', '), ' other bits:', [...cells].some((c) => c > 15));
const col = (x) => { const runs = []; let y = 0; while (y < H) { if (!bit(x, y, 0)) { const a = y; while (y < H && !bit(x, y, 0)) y++; runs.push([a, y]); } else y++; } return runs; };
let prev = '', from = 0;
for (let x = 0; x <= W; x++) {
  const s = x < W ? col(x).filter(([a]) => a > 0 || true).map(([a, b]) => `${a}-${b}`).join(' ') : '';
  if (s !== prev) { if (x) console.log(`x ${from}..${x - 1}: open ${prev}`); from = x; prev = s; }
}
