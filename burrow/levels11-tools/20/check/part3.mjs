// Part 3, points a to e, measured with my own version of the solution (lib.mjs, solution()).
import * as L from './lib.mjs';
const line = (t, r) => console.log(t.padEnd(74), 'home', r.home, 'lost', r.lost, 'out', r.out, r.stuck ? 'STUCK' : '', r.time + 's', r.taps.filter((x) => x[5] !== 'taken').map((x) => x[1] + ' ' + x[5]).filter((x, i, a) => a.indexOf(x) === i).join('; '));
L.show(L.play(L.solution()));
// a/b: nobody does anything
{ const r = L.play([], {limit: 60}); const first = r.ev.find((e) => e[1] === 'lost'); console.log('no taps: first lost at', first, '= seconds after the first is out:', (first[0] - 0.6).toFixed(1), '| lost', r.lost); console.log('  all lost at', r.ev.filter((e) => e[1] === 'lost').map((e) => e[0]).join(' ')); }
// the Dig by the n-th lemming, at each x of the patch
for (const by of [1, 2, 3, 4]) { const row = []; for (let x = 306; x >= 242; x -= 4) { const r = L.play(L.solution({digBy: by, digX: x})); const d = r.taps.find((t) => t[1] === 'dig'); row.push(x + ':' + (d && d[5] === 'taken' ? r.home : d ? 'ref' : '-')); } console.log('Dig by number', by + 1, row.join(' ')); }
// the Dig by the first lemming (the one that would be the scout)
for (const [t, o] of [['Dig by number 1, then the glider to number 2 (in the hollow)', {digBy: 0, scout: 1}]]) line(t, L.play(L.solution(o), {limit: 150}));
