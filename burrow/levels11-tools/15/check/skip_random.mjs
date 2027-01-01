// Claim 1 by chance: random and aimed plays with NO Dig on the patch. Any with 8 home?   node skip_random.mjs games seed
import {fresh, clone, drop, run, tap, walks, R, sum, where, P, NEW} from './lib.mjs';
import {lead} from './grid_c.mjs';
import {zone} from './onewrong.mjs';
const games = +(process.argv[2] ?? 1000), rnd = R.createRandom(+(process.argv[3] ?? 1)); const pick = (a) => a[Math.floor(rnd() * a.length)], U = (a, b) => a + rnd() * (b - a);
const onPatch = (b) => b.y < 345 && b.x > 88 && b.x < 144;              // no dig here: that is the pit
const hist = {}, top = []; let over8 = 0;
for (let g = 0; g < games; g++) {
  const dt = pick([1 / 60, 1 / 60, 1 / 60, 1 / 30, 1 / 20]), kind = rnd() < 0.5 ? 'A' : rnd() < 0.5 ? 'B' : 'C';
  const s = fresh(); const plan = []; let w = null, x1 = null, xb = null, hold = null;
  if (kind !== 'C') { w = rnd() < 0.75 ? 0 : rnd() < 0.7 ? 1 : 2; x1 = rnd() < 0.4 ? U(P.water - 12, NEW ? P.water - 0.2 : 380.8) : U(318, NEW ? P.water - 0.2 : 380.8); }      // the last unit (382 to 383) is known to pass: left out
  if (kind === 'A') xb = NEW ? U(312, 342) : U(274, 342);
  const k = kind === 'C' ? 4 + Math.floor(rnd() * 8) : Math.floor(rnd() * 5);
  for (let i = 0; i < k; i++) plan.push({t: U(kind === 'C' ? 1 : 6, 45), job: kind === 'A' ? pick(['dig', 'tunnel', 'dig']) : pick(['build', 'build', 'build', 'dig', 'tunnel'])});
  if (rnd() < 0.3) hold = {id: Math.floor(rnd() * 5), a: U(8, 20), b: 0}; if (hold) hold.b = hold.a + U(0.5, 8);      // Dig tapped again and again on one of them
  plan.sort((a, b) => a.t - b.t); let b1 = false, i = 0;
  R.step(s, dt * rnd());
  while (!s.over && s.time < 130) {
    R.step(s, dt);
    if (s.lost > 2 || (s.stuck && s.time > 60)) break;
    if (!b1 && w !== null) { const b = s.lems[w]; if (b && walks(b, 400, 4) && b.dir > 0 && b.x >= x1) b1 = tap(s, w, 'build'); }
    if (b1 && xb !== null && s.counts.build > 0) { const q = lead(s, xb); if (q) tap(s, q.id, 'build'); }
    while (i < plan.length && s.time >= plan[i].t) { const c = s.lems.filter((b) => b.alive && !(plan[i].job === 'dig' && onPatch(b))); if (c.length) { const b = pick(c); if (!(b1 === false && kind === 'A' && plan[i].job === 'build')) tap(s, b.id, plan[i].job); } i++; }
    if (hold && s.time > hold.a && s.time < hold.b && s.counts.dig > 0) { const b = s.lems[hold.id]; if (b?.alive && b.state === 'walk' && !b.aim && !onPatch(b)) tap(s, b.id, 'dig'); }
  }
  const key = `${kind} ${s.home}`; hist[key] = (hist[key] ?? 0) + 1;
  if (s.home >= 8) { over8++; if (top.length < 12) top.push({kind, dt: +dt.toFixed(4), home: s.home, lost: s.lost, taps: s.taps.filter((t) => t.ok)}); }
  drop(s);
}
console.log(`${games} games, seed ${process.argv[3] ?? 1}: with 8 or more home ${over8}`); console.log(JSON.stringify(hist)); for (const t of top) console.log(JSON.stringify(t));
