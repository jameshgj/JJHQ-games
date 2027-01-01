// One stair only, begun on the ground anywhere: does anybody get home? And two stairs both begun on the ground?
import {play, guard, first, R, up} from './lib.mjs';
const G = 370; let worst = 0; const wins = [];
for (let x1 = 84; x1 <= 312; x1 += 0.5) { const r = play([guard(G), {job: 'build', when: (b) => b.dir < 0 && b.x <= x1 && b.x > x1 - 1.2 && up(b) < 2}], {limit: 120}); if (r.home) wins.push(x1 + ':' + r.home); }
console.log('one stair: starts that bring anybody home:', wins.length, wins.slice(0, 20).join(' '));
