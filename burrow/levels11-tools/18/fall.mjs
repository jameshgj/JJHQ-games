// fall.mjs: the longest fall survived without a glider: in the solution's game, and over a Build at every 0.5 from x 30 to 151.
import {R, level, cells, at, walks, T, F, DEMO, frame, newGame} from './lib2.mjs';
function game(acts) {
  const s = newGame(), done = []; let most = null, dead = 0;
  s.emit = (t, d) => { if (t === 'landed' && !d.lem.glide && (!most || d.drop > most.drop)) most = {drop: +d.drop.toFixed(1), x: Math.round(d.lem.x), y: Math.round(d.lem.y)}; };
  while (!s.over && !s.stuck && s.time < 220) frame(s, acts, done);
  return {most, home: s.home, lost: s.lost, b: done[5]};
}
console.log('solution:', JSON.stringify(game(DEMO)));
let worst = null, n = 0; const tally = {};
for (let gx = 30; gx <= 151; gx += 0.5) {
  const acts = [...DEMO]; acts[5] = {job: 'build', when: (b) => b.glide && walks(b) && b.dir > 0 && b.x >= gx && b.x < gx + 1.5 && b.y > T + 40 && b.y <= F};
  const r = game(acts); if (!r.b) continue; n++;
  const k = r.b.ok ? r.home + ' home, ' + r.lost + ' lost' : 'refused: ' + r.b.why; tally[k] = (tally[k] || 0) + 1;
  if (r.b.ok && r.most && (!worst || r.most.drop > worst.drop)) worst = {...r.most, buildAt: gx};
}
console.log(n, 'Builds:', JSON.stringify(tally), '\nlongest fall survived over them:', JSON.stringify(worst));
