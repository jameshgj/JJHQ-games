// The same map, finely: every x1 and x2 in steps, printing only what is not ten home inside the good window
import {play, guard, first, next} from './lib.mjs';
const [G, a, b, sx, c, d] = process.argv.slice(2).map(Number);
let n = 0, bad = 0; const rows = {};
for (let x1 = a; x1 <= b; x1 += sx) for (let x2 = Math.max(c, x1 - 126); x2 <= d; x2 += sx) {
  const r = play([guard(G), first(x1), next(x2)], {limit: 160});
  if (r.log.length < 3 || r.log[2].ok !== 1) continue;
  n++; if (r.home < 10) { bad++; (rows[x1] ||= []).push(x2 + '(' + r.log[2].x + ',' + r.log[2].up + '):' + r.home); }
}
console.log('games', n, 'not ten home', bad); for (const k in rows) console.log(k, rows[k].join(' '));
