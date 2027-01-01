// Does any Build over the shaft hold the band, so that the Guard is not needed? One Build to the first lemming going right, every 0.1 unit
// from x 372 to 429.9, 60 frames a second, no other tap. Who is alive after 90 s, and how wide is the gap the stair leaves?
import {play, R, F, level, cells} from './lib.mjs';
let n = 0, holds = [], gaps = {};
for (let x = 372; x < 430; x += 0.1) {
  let last; const r = play([{job: 'build', when: (b) => b.dir > 0 && b.x >= x && b.x < x + 0.6}], {limit: 90, dt: 1 / 60, watch: (s) => { last = s; }});
  if (!r.log.length || r.log[0].ok !== 1) continue;
  n++;
  if (r.lost < 9) holds.push(r.log[0].x + ' (' + r.lost + ' lost)');
  let end = 0; for (let i = 400; i < 480; i++) for (let y = F - 30; y < F; y++) if (R.isStair(last, i, y + 0.5)) end = Math.max(end, i + 1);
  const g = end < 430 ? 'ends before the shaft' : 470 - end < 10 ? 'under 10' : '10 or more'; gaps[g] = (gaps[g] || 0) + 1;
}
console.log('Builds toward the shaft', n, '| that hold anybody:', holds.length, holds.slice(0, 8).join(', '), '| gap left to the far wall:', JSON.stringify(gaps));
