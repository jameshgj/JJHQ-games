// one ingredient taken out of the tray: how many can get home at most? random play (jobs, walkers, times, guards sent walking) plus my sensible player
import {R, level, F} from './mine.mjs'; import {quick, auto, go} from './auto.mjs';
const N = +process.argv[2] || 150; let seed = +process.argv[3] || 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
for (const gone of ['glide', 'build', 'tunnel', 'guard']) { const lv = {...level, jobs: {...level.jobs, [gone]: 0}}; const tally = {}; let best = 0, bestLog;
  for (let n = 0; n < N; n++) { const s = quick(lv); const rate = 0.02 + rnd() * 0.12, helpAt = rnd() * 40, o = {gl: 100 + rnd() * 180, gx: 90 + rnd() * 190, bx: 292 + rnd() * 80, wait: rnd() * 20};
    while (!s.over && s.time < 90) { if (rnd() < rate) { const L = s.lems.filter((b) => b.alive); const b = L[Math.floor(rnd() * L.length)]; if (b) { if (b.state === 'guard') { if (rnd() < 0.5) R.release(s, b); } else R.give(s, b, ['guard', 'glide', 'build', 'tunnel'][Math.floor(rnd() * 4)]); } }
      if (s.time > helpAt) auto(s, o); R.step(s, F); if (s.hopeless && s.lems.every((b) => !b.alive)) break; }
    tally[s.home] = (tally[s.home] || 0) + 1; if (s.home > best) { best = s.home; bestLog = s.log.filter((l) => /auto/.test(l)).join(' | '); } }
  console.log('without', gone.padEnd(7), 'games', N, 'home -> games', JSON.stringify(tally), 'most', best, bestLog ? bestLog.slice(0, 260) : ''); }
