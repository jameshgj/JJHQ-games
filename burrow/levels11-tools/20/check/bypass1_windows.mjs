// How wide is the cheat of bypass1.mjs? The Tunnel given on the bank at each x, then the Slant to the one walking right at each x in the tunnel.
// Prints the home count of each pair; '-' where the job is refused there.
import * as L from './lib.mjs';
const root = L.carry(L.createGame(L.level, L.cells), L.scoutFirst(), {stopWhen: (s) => s.lems.some((b) => b.state === 'walk' && b.dir < 0 && b.y > 595 && b.x < 290)}).state;
console.log('root at', root.time.toFixed(1), 's');
const TX = [272, 270, 268, 266, 264, 262, 260, 258, 256, 254, 252, 250, 246, 242], SX = [200, 203, 206, 209, 212, 215, 218, 221, 224, 227, 230, 235, 240, 250, 260];
console.log('tunnel at | taken at   slant at ' + SX.map((x) => String(x).padStart(3)).join(' '));
let wins = 0, n = 0;
for (const tx of TX) {
  let row = '', at = '';
  // the state just after the tunnel has been given
  const A = L.carry(L.clone(root), [{n: 'T', job: 'tunnel', w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x <= tx}], {stopWhen: (s) => s.counts.tunnel === 0, maxT: 120});
  at = A.taps.map((t) => t[3] + (t[5] === 'taken' ? '' : '(' + t[5] + ')')).join(' ');
  for (const sx of SX) {
    if (!A.names.T) { row += '  - '; continue; }
    const r = L.carry(L.clone(A.state), [{n: 'S', job: 'slant', w: (b) => b.dir > 0 && b.y > 540 && b.y < 601 && b.x < 272 && b.x >= sx && b.x < sx + 4}, {n: 'go', release: true, need: ['S'], w: (b, s) => s.home >= 8 || (s.home >= 7 && s.lems.filter(L.live).length <= 1)}], {maxT: 260, quietFor: 1});
    n++; if (r.home >= 8) wins++;
    row += String(r.names.S ? r.home : '-').padStart(3) + ' ';
  }
  console.log(String(tx).padStart(6) + '    | ' + at.padEnd(22) + '        ' + row);
}
console.log('wins', wins, 'of', n);
