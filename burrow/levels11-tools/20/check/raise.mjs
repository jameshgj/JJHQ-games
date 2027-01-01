// A possible cure, tried on a copy of the map in memory: the whole run (sky, roof, floor, burrow) RAISED by n units, the hollow and all below left where
// they are (the patch of snow under the run gets n units thicker). Then the fall on to the scout's first stair stays deadly (as built: 122 to 162).
// usage: node raise.mjs [n ...]
import * as L from './lib.mjs';
const W = 480, H = 1040, S = (b) => b.id === 0;
for (const n of process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [0, 40, 56, 64]) {
  const cells = new Uint8Array(W * H); for (let y = 0; y < H; y++) cells.set(L.cells.subarray((y <= 312 - n ? y + n : y <= 312 ? 312 : y) * W, (y <= 312 - n ? y + n : y <= 312 ? 312 : y) * W + W), y * W);
  const level = structuredClone(L.level); level.spawn.y -= n; level.burrow.y -= n; const top = 300 - n, run = (b) => b.y > top - 5 && b.y < top + 5;
  const game = (orders, lim = 300) => { const s = L.createGame(level, cells); let max = 0; s.emit = (t, d) => { if (t === 'landed' && !d.lem.glide) max = Math.max(max, d.drop); }; const r = L.carry(s, orders, {maxT: lim, quietFor: 3}); r.max = max; return r; };
  const shift = (o) => o.map((a) => (a.n === 'glide' ? {...a, w: (b) => S(b) && run(b) && b.x < 240} : a.n === 'guardTop' ? {...a, w: (b) => b.id === 1 && run(b) && b.x < 220} : a));
  const sol = (x, b1 = 55) => shift(L.solution({build1: {w: (b) => S(b) && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > b1 && b.x < 96}})).map((a) => (a.n === 'dig' ? {...a, w: (b) => b.id === 1 && run(b) && b.x < x} : a));
  const cheat = (b1) => [...shift(L.scoutFirst()).map((a) => (a.n === 'build1' ? {...a, w: (b) => b.glide && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > b1 && b.x < 96} : a)), {n: 'T', job: 'tunnel', need: ['guardIce'], w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x <= 264}, {n: 'S', job: 'slant', retry: true, need: ['T'], w: (b) => b.dir > 0 && b.y > 580 && b.y < 600 && b.x >= 200 && b.x < 216}];
  const a = [296, 285, 274, 263, 252].map((x) => { const r = game(sol(x)); return r.home + '(longest fall ' + r.max.toFixed(0) + ')'; }), c = [47, 55, 63, 71, 79, 87, 93].map((x) => { const r = game(cheat(x)); return r.home + ' home ' + r.lost + ' lost'; });
  const idle = game([], 40); console.log('raised', n, '| the solution, Dig at 296..252:', a.join(' '), '| Guard first, first stair begun at 47..93:', c.join(', '), '| no taps: lost', idle.lost);
}
