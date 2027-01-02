// pace3.mjs: the left scout is given nothing: does it pace in the crevasse for good? And a Build at every 0.5 of each pass: what does the band do?
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
import {open, close} from './build2.mjs';
const r0 = play(open, {end: 150, stopStuck: false}); const b = r0.s.lems.find((l) => l.glide && l.x < 235);
console.log('given nothing for 150 s: the left scout is at', b.x.toFixed(0), b.y, b.state, '; lost', r0.lost);
for (const pass of (process.env.PASS || "1,2,4").split(",").map(Number)) for (const dir of [1, -1]) {
  const res = [];
  for (let gx = 30; gx <= 158; gx += (pass > 1 ? 2 : 0.5)) {
    let n = 0, was = null;
    const r = play([...open, {job: 'build', when: (b) => { if (!(b.glide && walks(b) && b.x < 170 && b.y > T + 40 && b.y <= F)) return false; if (b.dir !== was) { if (b.dir === dir) n++; was = b.dir; } return n === pass && b.dir === dir && (dir > 0 ? b.x >= gx && b.x < gx + 1.5 : b.x <= gx && b.x > gx - 1.5); }}, ...close], {end: 260, stopStuck: false});
    const a = r.acts[4]; if (!a) continue;
    res.push({gx, v: a.ok ? r.home + ' home' + (r.lost ? ' ' + r.lost + ' lost' : '') : 'refused: ' + a.why, top: Math.max(0, ...r.deaths.map((d) => d.y))});
  }
  const m = []; for (const e of res) { const l = m.at(-1); if (l && l.v === e.v) l.x1 = e.gx; else m.push({v: e.v, x0: e.gx, x1: e.gx}); }
  console.log('pass', pass, dir > 0 ? 'down the slope' : 'up the slope', m.map((e) => e.x0 + '..' + e.x1 + ': ' + e.v).join(' | '));
}
