// How wide are the good places? Guard on lemming 0 at gx; first Build at x1; second on the first stair at x2.
import {play, guard, first, next} from './lib.mjs';
const G = Number(process.argv[2] ?? 370);
console.log('guard at', G, '| rows: first Build x1; columns: second Build x2; cell: home count (s = stuck), . = never given');
const X2 = []; for (let x = 80; x <= 250; x += 10) X2.push(x);
console.log('x1\\x2 ' + X2.map((x) => String(x).padStart(4)).join(''));
for (let x1 = 170; x1 <= 320; x1 += 10) {
  let row = String(x1).padStart(5) + ' ';
  for (const x2 of X2) {
    if (x2 >= x1 - 3) { row += '   -'; continue; }
    const r = play([guard(G), first(x1), next(x2)], {limit: 160});
    const gave = r.log.length === 3 && r.log[2].ok === 1;
    row += (gave ? r.home + (r.end === 'stuck' ? 's' : r.end === 'time' ? 't' : '') : r.log[1]?.ok !== 1 ? 'no' : '.').padStart(4);
  }
  console.log(row);
}
