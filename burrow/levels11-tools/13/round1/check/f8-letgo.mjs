// The only Guard is let go at T in the good game (Guard #1 x 300, first Build x 250). Can what is left in the tray still bring eight home?
// The Builds left go to random walkers at random moments in the next 25 s; half of the games give the first of them as soon as it can be given near the stair's top.
import {load, createGame, createRandom, step, give, release} from './lib.mjs';
const {level, cells} = load();
for (const T of [6, 9, 12, 16, 20, 24]) {
  const N = 2500, hist = new Array(11).fill(0); let best = 0, bestTaps = null;
  for (let n = 0; n < N; n++) {
    const rnd = createRandom(77000 + T * 10007 + n), s = createGame(level, cells), taps = []; let g = null, b1 = false, rel = false, quick = rnd() < 0.5; const plan = [];
    while (!s.over && s.time < 110) {
      step(s, 1 / 60); const a = s.lems[0];
      if (!g && a && a.x >= 300) { give(s, a, 'guard'); g = a; }
      if (g && !b1) { const b = s.lems.find((o) => o.alive && o.state === 'walk' && o.dir < 0 && Math.abs(o.x - 250) < 0.6); if (b) b1 = give(s, b, 'build'); }
      if (!rel && s.time >= T) { release(s, g); rel = true; let t = T; for (let k = 0; k < s.counts.build; k++) { t += rnd() * 12; plan.push(t); } }
      if (rel && quick && s.counts.build === 2 && !s.lems.some((o) => o.state === 'build')) { const b = s.lems.find((o) => o.alive && o.state === 'walk' && o.dir < 0 && o.y <= 499 && o.x > 124 && o.x < 190); if (b && give(s, b, 'build')) { taps.push(`${s.time.toFixed(1)}s #${b.id + 1} x ${b.x.toFixed(0)}`); plan.shift(); } }
      while (rel && plan.length && s.time >= plan[0]) { const c = s.lems.filter((o) => o.alive && o.state === 'walk'); if (!c.length) break; const b = c[Math.floor(rnd() * c.length)]; if (give(s, b, 'build')) { taps.push(`${s.time.toFixed(1)}s #${b.id + 1} x ${b.x.toFixed(0)} ${b.dir > 0 ? 'R' : 'L'}`); plan.shift(); } else { plan[0] = s.time + 0.3; break; } }
      if (s.stuck && !plan.length) break;
    }
    hist[s.home]++; if (s.home > best) { best = s.home; bestTaps = taps; }
  }
  console.log(`let go at ${T} s: ${N} games, home 0..10: ${hist.join(' ')} | best ${best} (${bestTaps?.join(', ')})`);
}
