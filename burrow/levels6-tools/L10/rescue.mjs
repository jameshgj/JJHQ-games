// For every "Build to a left walker" on a lower floor that ends stuck or lost: can a second job still win (8 or more)?
// node rescue.mjs <level> <floor y0> <floor y1> <x...>
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const y0 = +process.argv[3], y1 = +process.argv[4];
for (const x of process.argv.slice(5).map(Number)) {
  const first = (st) => (s) => {
    if (st.done) return;
    const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - x) < 2 && l.y >= y0 && l.y <= y1);
    if (b && R.give(s, b, 'build')) st.done = s.time;
  };
  let base; { const st = {}; base = play(L, {end: 300, extra: first(st)}); }
  let found = null, tries = 0;
  // the second job: given to the first walker to reach each 8-unit bin (and direction) from 1 s to 60 s after the bad Build
  for (const job of ['tunnel', 'dig', 'build']) {
    for (const wait of [1, 8, 20]) {
      for (const dir of [-1, 1]) for (let gx = 44; gx <= 460 && !found; gx += 8) {
        const st = {}; const f = first(st); let done = false, at = null;
        const r = play(L, {end: 300, extra: (s) => {
          f(s);
          if (!st.done || done || s.time < st.done + wait) return;
          const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir === dir && Math.abs(l.x - gx) < 4);
          if (b && R.give(s, b, job)) { done = true; at = [Math.round(b.x), Math.round(b.y), +s.time.toFixed(1)]; }
        }});
        tries++;
        if (done && r.s.home >= 8) found = {job, dir, at, home: r.s.home};
      }
      if (found) break;
    }
    if (found) break;
  }
  console.log('x', x, 'floor', y0, 'after the Build alone: home', base.s.home, 'lost', base.s.lost, '| rescue:', found ? `${found.job} at ${found.at} (${found.dir > 0 ? 'right' : 'left'} walker) -> ${found.home} home` : 'NONE found', `(${tries} tries)`);
}
