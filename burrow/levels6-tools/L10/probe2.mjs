// after a Build to a left walker on a lower floor at x: every Dig/Tunnel position (step 2), 3 s later. node probe.mjs <level> <y0> <y1> <x>
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const y0 = +process.argv[3], y1 = +process.argv[4], x = +process.argv[5];
const taken = {}, seen = new Set(); let win = null;
for (const job of ['dig', 'tunnel']) for (const dir of [-1, 1]) for (let gx = 100; gx <= 300; gx += 2) {
  let t0 = null, done = false, at;
  const r = play(L, {end: 250, extra: (s) => {
    if (t0 === null) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - x) < 2 && l.y >= y0 && l.y <= y1); if (b && R.give(s, b, 'build')) t0 = s.time; return; }
    if (done || s.time < t0 + 14) return;
    const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir === dir && Math.abs(l.x - gx) < 1 && l.y > y0 - 50 && l.y <= y1);
    if (b) { seen.add(job + Math.round(b.x)); if (R.give(s, b, job)) { done = true; at = Math.round(b.x) + ',' + Math.round(b.y); } }
  }});
  if (done) { taken[job + ' ' + dir + ' ' + at] = r.s.home; if (r.s.home >= 8) win = job + ' ' + dir + ' ' + at + ' -> ' + r.s.home; }
}
console.log('taken:', JSON.stringify(taken).split(',"').filter((k)=>/^"?dig/.test(k)).join(' '), '| win:', win);
