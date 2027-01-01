import {play, guard, first, next, R, F, level} from './lib.mjs';
const [G, x1, x2] = process.argv.slice(2).map(Number);
let last; const seen = [];
const r = play([guard(G), first(x1), next(x2)], {limit: 160, watch: (s) => { last = s; }});
console.log(JSON.stringify({home: r.home, end: r.end, t: r.time, log: r.log}));
// the height of whatever is stood on, from the cliff outwards: stair tops (s) above the floor
let line = '';
for (let x = 30; x < 140; x += 3) { const tops = []; for (let y = F - 130; y < F; y++) if (R.isStair(last, x, y + 0.5) && !R.isSolid(last, x, y - 0.5)) tops.push(F - y); line += x + ':' + tops.join('/') + ' '; }
console.log(line);
console.log('walkers', last.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.x.toFixed(0) + ',' + (F - b.y).toFixed(0) + (b.dir < 0 ? '<' : '>') + b.state[0]).join(' '));
