// Where may the two stairs begin? x1: first Build on the floor (walking left), x2: second Build on that stair, once it is finished.
// Guard on the first at x 300. Result letter: O ten home after the guard is let go; number: how many home; c: band drops down the crack at the rock.
import {play} from './lib.mjs';
const G = {job: 'guard', id: 0, x: 300, dir: 1};
const back = {job: 'release', pick: (s) => (s.home >= 9 ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
const near = (x, lo, hi, w = 0.45) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir < 0 && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const offs = []; for (let d = 2; d <= 126; d += 4) offs.push(d);
console.log('x1 \\ how far on the stair (x1 - x2): ' + offs.join(' '));
let games = 0; const t0 = Date.now(); const tally = {};
for (let x1 = 170; x1 <= 290; x1 += 4) {
  let row = '';
  for (const d of offs) {
    let firstDone = null;
    const r = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: (s) => {
      const b = s.lems.find((o) => o.state === 'build'); if (b) return null;
      firstDone ??= s.time; return near(x1 - d, 400, 519.5)(s);
    }}, back], {until: 150});
    games++;
    const g2 = r.given[2];
    let c;
    if (!g2) c = '-'; else if (!g2.ok) c = 'x'; else if (r.home === 10) c = 'O'; else c = r.home > 9 ? 'O' : String(r.home);
    if (r.lost) c = 'L';
    row += c.padStart(3); tally[c] = (tally[c] ?? 0) + 1;
  }
  console.log(String(x1).padStart(4) + ' ' + row);
}
console.log(games, 'games', ((Date.now() - t0) / games).toFixed(0), 'ms each', JSON.stringify(tally));
