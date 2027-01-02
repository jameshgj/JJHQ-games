// My own acceptance scan: a lemming is set down on every standable cell (quarter and three-quarter points), both ways, every job.
// Prints the stretches where the rules take it on the untouched level, with the place it would start.
import {level, mask, W, H, createGame, give} from './lib.mjs';
import {isGround, isSolid} from '/home/claude/work/critter/engine/rules.js';
const s = createGame(level, mask); let n = 0; const res = {};
const room = (x, y) => { for (let k = 1; k <= 17; k++) if (isGround(s, x, y - k)) return false; return true; };
for (let y = 200; y < 760; y++) for (let x = 3.25; x < W - 3; x += 0.5) {
  if (!isGround(s, x, y + 0.5) || isSolid(s, x, y - 0.5) || !room(x, y)) continue; n++;
  for (const dir of [1, -1]) for (const job of ['dig', 'tunnel', 'slant', 'build']) {
    const b = {id: 0, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, fall: 0, alive: true, v: 24, aim: null};
    s.lems = [b]; s.over = false; for (const k in s.counts) s.counts[k] = 5;
    if (!give(s, b, job)) continue;
    const key = job + (dir > 0 ? ' >' : ' <'), L = res[key] ??= [], c = L.find((o) => x - o.x1 <= 0.6 && Math.abs(y - o.y1) <= 9);
    if (c) { c.x1 = x; c.y1 = y; c.n++; } else L.push({x0: x, x1: x, y0: y, y1: y, n: 1});
  }
}
console.log('standable places', n);
for (const k of Object.keys(res).sort()) console.log(k.padEnd(9), res[k].map((o) => `x ${o.x0}-${o.x1} y ${o.y0}${o.y1 !== o.y0 ? '-' + o.y1 : ''}`).join(' | '));
