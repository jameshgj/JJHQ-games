// The second way the solver found: no Guard, the spare Build on the ridge. How wide is it? Every whole x, the 1st to 10th left walker there.
import fs from 'node:fs';
import {play, B1, T1, onRidge} from './h.mjs';
const out = []; let plays = 0, wins = 0;
for (let k = 1; k <= 10; k++) {
  const ok = [];
  for (let x = 67; x <= 155; x++) {
    const seen = new Set();
    const B = {job: 'build', after: [1], when: (b, s) => { for (const l of s.lems) if (onRidge(l) && l.dir < 0 && l.x <= x) seen.add(l.id); return onRidge(b) && b.dir < 0 && b.x <= x && [...seen][k - 1] === b.id; }};
    const q = play([B1(), T1([0]), B]); if (!q.done[2]) continue; plays++; if (q.home >= 8) { wins++; ok.push(x + ':' + q.home); }
  }
  out.push(`walker ${k}: ${ok.length} x win ${ok.join(' ')}`);
}
out.unshift(`Build on the ridge, no Guard: ${wins} of ${plays} plays reach 8`);
fs.writeFileSync('ridgebuild.txt', out.join('\n') + '\n'); console.log(out.map((l) => l.slice(0, 200)).join('\n'));
