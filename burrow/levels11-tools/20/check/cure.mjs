// Does a vein of ice under the bank close the cheats and leave the solution alone? usage: CHECK_MASK=<mask with the vein> node cure.mjs
import * as L from './lib.mjs';
const row = []; for (let x = 269.7; x >= 239; x -= 2) { const r = L.play(L.solution({slant: {w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x > 238.5 && b.x < x}}), {limit: 300}); row.push(x.toFixed(0) + ':' + r.home); } console.log('the solution, Slant begun at x', row.join(' '));
const root = L.carry(L.createGame(L.level, L.cells), L.scoutFirst(), {stopWhen: (s) => s.lems.some((b) => b.state === 'walk' && b.dir < 0 && b.y > 595 && b.x < 290)}).state; let best = 0, wins = 0, n = 0;
for (let tx = 270; tx >= 240; tx -= 2) for (let sx = 196; sx < 268; sx += 4) { const r = L.carry(L.clone(root), [{n: 'T', job: 'tunnel', w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x <= tx}, {n: 'S', job: 'slant', need: ['T'], w: (b) => b.dir > 0 && b.y > 540 && b.y < 603 && b.x >= sx && b.x < sx + 4}], {maxT: 220, quietFor: 1}); n++; best = Math.max(best, r.home); if (r.home >= 8) wins++; }
console.log('Guard first, Tunnel then Slant to the right: plays', n, 'wins', wins, 'most home', best);
