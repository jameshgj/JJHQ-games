// Item 5 and 3e by random play: Guard on the first in time and never let go, three Builds to anybody, anywhere, either way.
//  caught : a walker that for 35 s keeps within 24 units of ground, or one on the rock that does not get home
//  inside : a walker or builder with ground inside its body
//  leaked : somebody dies though the guard stands: was it the builder itself, or one who walked?
import {load, createGame, createRandom, step, give, isStair, isGround} from './lib.mjs';
const N = +process.argv[2], seed0 = +(process.argv[3] ?? 1);
const {level, cells} = load(); const t0 = Date.now();
let caught = [], inside = [], builderLost = 0, builderNear = 0, walkerLost = [], games = 0, home8 = 0, overDoor = [];
for (let n = 0; n < N; n++) {
  const rnd = createRandom(seed0 * 1000003 + n), s = createGame(level, cells); games++;
  const gt = 0.65 + rnd() * 7.8, plan = []; let t = gt + 0.3 + rnd() * 12; for (let k = 0; k < 3; k++) { plan.push(t); t += rnd() * 14; }
  const taps = []; let guard = null; const builders = new Map(); const rng = new Map(); let bad = false, dead = 0;
  while (s.time < 82 && !s.over) {
    step(s, 1 / 60);
    if (!guard && s.time >= gt && s.lems[0]) { const g = s.lems[0]; if (g.state === 'walk' && give(s, g, 'guard')) { guard = g; taps.push(`${s.time.toFixed(2)}s guard #1 x ${g.x.toFixed(1)}`); } else guard = {x: 999}; }
    while (plan.length && s.time >= plan[0]) {
      const c = s.lems.filter((b) => b.alive && b.state === 'walk'); if (!c.length) break;
      const b = c[Math.floor(rnd() * c.length)], st = isStair(s, b.x, b.y + 0.5), x = b.x, d = b.dir, y = b.y;
      if (give(s, b, 'build')) { taps.push(`${s.time.toFixed(2)}s build #${b.id + 1} x ${x.toFixed(1)} y ${y} ${d > 0 ? 'R' : 'L'}${st ? ' stair' : ''}`); builders.set(b.id, {x, d, t: s.time}); plan.shift(); } else { plan[0] = s.time + 0.4; break; }
    }
    if (s.lost > dead) { dead = s.lost; for (const b of s.lems) if (b.state === 'dead' && !b.seen) { b.seen = true;
      if (builders.get(b.id)?.d > 0) builderLost++; else walkerLost.push({n, who: b.id + 1, t: s.time.toFixed(1), g: guard?.x?.toFixed(1), taps: [...taps]}); } }
    for (const b of s.lems) {
      if (!b.alive) continue;
      if ((b.state === 'walk' || b.state === 'build') && !bad) { for (let k = 10; k <= 16; k++) if (isGround(s, b.x, b.y - k)) { bad = true; inside.push({n, who: b.id + 1, x: b.x.toFixed(1), y: b.y, st: b.state, t: s.time.toFixed(1), taps: [...taps]}); break; } }
      if (s.time > 46 && (b.state === 'walk' || b.state === 'fall')) { const r = rng.get(b.id) ?? {a: b.x, b: b.x, y0: b.y, y1: b.y, t: s.time}; r.a = Math.min(r.a, b.x); r.b = Math.max(r.b, b.x); r.y0 = Math.min(r.y0, b.y); r.y1 = Math.max(r.y1, b.y); rng.set(b.id, r); }
    }
    if (s.home >= 9) break;
  }
  if (s.home >= 8) home8++;
  if (s.time >= 81) for (const [id, r] of rng) { const b = s.lems[id]; if (b.alive && b.state === 'walk' && s.time - r.t > 34 && (r.b - r.a < 100 || r.b < 200)) caught.push({n, who: id + 1, x: [r.a.toFixed(0), r.b.toFixed(0)], y: [r.y0, r.y1], g: guard?.x?.toFixed(1), taps}); }
}
console.log(`${games} games (seed0 ${seed0}) in ${((Date.now() - t0) / 1000).toFixed(0)} s; eight or more home without letting the guard go: ${home8}`);
console.log(`caught: ${caught.length}`); for (const c of caught.slice(0, 4)) console.log('  ', JSON.stringify(c));
console.log(`inside ground: ${inside.length}`); for (const c of inside.slice(0, 3)) console.log('  ', JSON.stringify(c));
console.log(`died behind a standing guard: builders facing right ${builderLost}, others ${walkerLost.length}`); for (const c of walkerLost.slice(0, 0)) console.log('  ', JSON.stringify(c));
{ const g = new Map(); for (const w of walkerLost) { const o = g.get(w.n) ?? {n: w.n, lost: 0, g: +w.g, taps: w.taps}; o.lost++; g.set(w.n, o); } const a = [...g.values()], big = a.filter((o) => o.lost >= 3);
  console.log(`games in which the band went past a standing guard: ${a.length}, of these three or more lost: ${big.length}; guard places ${big.length ? Math.min(...big.map((o) => o.g)) + '..' + Math.max(...big.map((o) => o.g)) : '-'}`);
  for (const o of big.slice(0, 3)) console.log('  ', o.lost, JSON.stringify(o.taps).slice(0, 260)); }
