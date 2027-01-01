// Claim 2 by topology: every cell that is not hard and not water counts as open (any digging, any climbing). Is the door still cut off from
// the burrow when (a) the gateway left of the stone under the burrow is closed and (b) the air over the pond is closed?
import {cells, level} from './h.mjs';
const GY = +(process.env.GY || 485), W = 480, H = 1040, free = (i, j) => !(cells[j * W + i] & 6);
function flood(block) { const seen = new Uint8Array(W * H), q = [[146, 438]]; seen[438 * W + 146] = 1; while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && a < W && b >= 0 && b < H && !seen[b * W + a] && free(a, b) && !block(a, b)) { seen[b * W + a] = 1; q.push([a, b]); } } return seen; }
const row = (x) => { let y0 = 436; while (!(cells[y0 * W + x] & 1) && y0 > 0) y0--; return y0; };
console.log('roof row (last solid) over x:', [95, 120, 150, 155, 200, 300, 333, 345, 364, 390, 400, 420, 450].map((x) => x + ':' + row(x) + (cells[row(x) * W + x] & 2 ? 'H' : 's')).join(' '));
let wl = {}; for (const x of [336, 364, 392]) { let y = 425; while (!(cells[y * W + x] & 4) && y < 520) y++; wl[x] = y; } console.log('first water row', JSON.stringify(wl));
let end = 200; while ((cells[GY * W + end] & 2)) end--; console.log('stone under the burrow at row', GY, 'begins at x', end + 1);
const door = (s) => !!s[512 * W + 442];
const gate = (i, j) => j === GY && i <= end, pond = (i, j) => i === 364 && j > 400 && j < 480;
console.log('door reachable: nothing closed', door(flood(() => false)), '| gateway closed', door(flood(gate)), '| pond air closed', door(flood(pond)), '| both closed', door(flood((i, j) => gate(i, j) || pond(i, j))));
// headroom over the pond: a piece whose top is T needs row T-18 open along its whole length, and a follower needs 17 open rows
let lo = 0; for (let x = 330; x < 398; x++) lo = Math.max(lo, row(x)); console.log('over the pond the lowest roof row is', lo, '-> a piece needs top >=', lo + 19, '; from floor 440 the first piece has top 437, and each next one is 3 higher');
