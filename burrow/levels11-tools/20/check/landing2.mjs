// Point d: the second Guard given to the first one down, n seconds after it has landed in the last room, for slopes begun at different places of the bank.
import * as L from './lib.mjs';
const lates = [0, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5];
console.log('slope begun at | ' + lates.map((l) => (l + 's').padStart(5)).join(' ') + ' | first lands at x');
let bad = 0, n = 0;
for (const sl of [267, 264, 261, 258, 255, 252, 249, 246, 243, 241]) { const row = []; let at = '', where = '';
  for (const late of lates) { let first = null, t0 = 0; const r = L.play(L.solution({slant: {w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x > 238.5 && b.x < sl}, guard2: {w: (b, s, t) => { if (b.y < 779 || b.y > 783) return false; if (!first) { first = b; t0 = t; } return b === first && t >= t0 + late - 1e-9; }}}), {limit: 300});
    at = r.taps.filter((t) => t[1] === 'slant').pop()?.[3]; if (late === 0) where = r.taps.find((t) => t[1] === 'guard2')?.[3]; row.push(String(r.home).padStart(5)); n++; if (r.home < 8) bad++; }
  console.log(String(at).padEnd(14), '|', row.join(' '), '|', where); }
console.log('below eight home:', bad, 'of', n);
