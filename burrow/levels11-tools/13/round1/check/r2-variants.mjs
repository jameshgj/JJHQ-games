// Item 2: random play. node r1-random.mjs <mode> <games> <seed0>
//  noguard : up to 3 Builds (never a Guard) to random walkers at random moments
//  nostair : Guard and Builds at random, but a Build only ever to one that does not stand on a stair (feet on no stair piece)
//  any     : Guard and Builds at random, anyone; counts how the winners did it
//  a '+' behind the mode helps the random player, so that more of its games get somewhere: noguard+ gives the first Build to the one
//  furthest right when it is near the hole (x 395 to 430); nostair+ and any+ put the Guard on the first or second in time
import {load, createGame, createRandom, step, give, release, isStair} from './lib.mjs';
const plus = process.argv[2].endsWith('+');
const [mode, N, seed0] = [process.argv[2].replace('+', ''), +process.argv[3], +(process.argv[4] ?? 1)];
const base = load(), B4 = +(process.env.BUILDS ?? 3), G2 = +(process.env.GUARDS ?? 1), LIP = +(process.env.LIP ?? 430), LUMP = +(process.env.LUMP ?? 0);
const level = {...base.level, jobs: {...base.level.jobs, build: B4, guard: G2}}, cells = base.cells.slice();
if (LIP < 430) for (let y = 520; y < 810; y++) for (let x = LIP; x < 430; x++) cells[y * 480 + x] = 0;      // a wider hole, in memory only
if (LUMP) for (let y = 485; y < LUMP; y++) for (let x = 456; x < 470; x++) cells[y * 480 + x] |= 1;      // snow hanging from the roof over the far side of the hole, in memory only
const dt = 1 / 60, hist = new Array(11).fill(0), winners = []; let wins = 0, noGuardWin = 0, noStairWin = 0, loseSome = 0, best = [];
const t0 = Date.now();
for (let n = 0; n < N; n++) {
  const rnd = createRandom(seed0 * 1000003 + n), s = createGame(level, cells);
  // the plan: moments and kinds
  const plan = [];
  const nb = plus ? B4 : 1 + Math.floor(rnd() * B4);
  let t = mode === 'noguard' ? (plus ? 7.3 + rnd() * 6 : 0.6 + rnd() * 9) : plus ? 2 + rnd() * 20 : 0.6 + rnd() * 14;
  const early = mode === 'noguard';
  if (mode !== 'noguard' && plus) plan.push({t: 1 + rnd() * 7, job: 'guard', id: rnd() < 0.8 ? 0 : 1});
  else if (mode !== 'noguard' && (mode === 'nostair' || rnd() < 0.9)) plan.push({t: 1 + rnd() * 10.5, job: 'guard'});
  for (let k = 0; k < nb; k++) { plan.push({t, job: 'build', hole: plus && mode === 'noguard' && k === 0}); t += rnd() * (rnd() < 0.5 ? 8 : 30); }
  plan.sort((a, b) => a.t - b.t);
  const relAt = rnd() < 0.4 ? 15 + rnd() * 60 : Infinity;
  const taps = []; let usedGuard = false, onStair = false, released = false;
  while (!s.over && s.time < 170) {
    step(s, dt);
    while (plan.length && s.time >= plan[0].t) {
      const p = plan.shift();
      let c = s.lems.filter((b) => b.alive && b.state === 'walk');
      if (mode === 'nostair' && p.job === 'build') c = c.filter((b) => !isStair(s, b.x, b.y + 0.5));
      if (p.id !== undefined) c = c.filter((b) => b.id === p.id);
      if (p.hole) c = c.filter((b) => b.dir > 0 && b.x > LIP - 35 && b.x < LIP).sort((a, b) => b.x - a.x).slice(0, 1);
      if (!c.length) { if (s.time < 60) { p.t = s.time + 0.5 + rnd(); plan.unshift(p); } break; }
      const b = c[Math.floor(rnd() * c.length)], st = isStair(s, b.x, b.y + 0.5), x = b.x, dir = b.dir;
      if (give(s, b, p.job)) {
        taps.push(`${s.time.toFixed(2)}s ${p.job} #${b.id + 1} x ${x.toFixed(1)} y ${b.y} ${dir > 0 ? 'R' : 'L'}${st ? ' (on a stair)' : ''}`);
        if (p.job === 'guard') usedGuard = true; else if (st) onStair = true;
      } else if (s.time < 60) { p.t = s.time + 0.3 + rnd(); plan.unshift(p); break; }
    }
    const g = s.lems.find((b) => b.alive && b.state === 'guard');
    if (g && !released && (s.time >= relAt || s.guardsOnly || (s.home >= 7 && s.home + s.lost >= 9))) { release(s, g); released = true; taps.push(`${s.time.toFixed(2)}s release #${g.id + 1} x ${g.x.toFixed(1)}`); }
    if (s.hopeless) break;
    if (s.stuck && !plan.length) { if (g && s.home > 0 && !released) { release(s, g); released = true; taps.push(`${s.time.toFixed(2)}s release #${g.id + 1}`); } else break; }
  }
  hist[s.home]++; if (s.lost) loseSome++;
  if (s.home >= level.need) {
    wins++; if (!usedGuard) noGuardWin++; if (!onStair) noStairWin++;
    if (winners.length < 12 || !usedGuard || !onStair) winners.push({n, home: s.home, t: s.time.toFixed(1), usedGuard, onStair, taps});
  }
}
console.log(`mode ${mode}${plus ? '+' : ''}${B4 !== 3 || LIP !== 430 || G2 !== 1 || LUMP ? ` [Builds ${B4}, Guards ${G2}, lip ${LIP}, lump to ${LUMP}]` : ''}: ${N} games, seed0 ${seed0}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  eight or more home: ${wins} (${(100 * wins / N).toFixed(2)}%); of these with no Guard ${noGuardWin}, with no Build begun on a stair ${noStairWin}; games with a loss ${loseSome}`);
console.log('  home 0..10: ' + hist.join(' '));
for (const w of winners.filter((w) => mode !== 'any' || !w.usedGuard || !w.onStair).slice(0, 40)) console.log(`  game ${w.n}: ${w.home} home at ${w.t} s, ${w.usedGuard ? 'Guard' : 'NO GUARD'}, ${w.onStair ? 'stair on stair' : 'NO STAIR ON STAIR'} | ${w.taps.join(' | ')}`);
