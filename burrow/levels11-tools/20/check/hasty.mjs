// Point d again: many plays in which only the slope's place and the second Guard's moment (0 to 0.6 s after the first one down has landed) are random.
import * as L from './lib.mjs';
const N = +(process.argv[2] || 300), rnd = L.createRandom(+(process.argv[3] || 5)), hist = {}, low = [];
// one game up to the moment the hollow is open, then branches
const root = L.carry(L.createGame(L.level, L.cells), L.solution({slant: null, guard2: null, release1: null, release2: null}), {stopWhen: (s) => s.counts.tunnel === 0 && s.lems.every((b) => b.state !== 'tunnel')}).state;
for (let i = 0; i < N; i++) {
  const sl = 240.5 + rnd() * 28.5, late = rnd() * 0.6; let first = null, t0 = 0;
  const r = L.carry(L.clone(root), [{n: 'slant', job: 'slant', retry: true, w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x > 238.5 && b.x < sl},
    {n: 'guard2', job: 'guard', need: ['slant'], w: (b, s, t) => { if (b.y < 779 || b.y > 783) return false; if (!first) { first = b; t0 = t; } return b === first && t >= t0 + late; }},
    {n: 'r1', release: true, need: ['guard2'], w: (b, s) => b.y < 762 && s.lems.every((l) => !L.live(l) || l === b || l.y > 762)},
    {n: 'r2', release: true, need: ['guard2'], w: (b, s) => b.y > 762 && s.lems.every((l) => !L.live(l) || l === b || l.state === 'exit' || (l.y > 800 && l.x < 52))}], {maxT: 300});
  hist[r.home] = (hist[r.home] || 0) + 1; if (r.home < 8) low.push([r.home, 'slope from', r.taps.filter((t) => t[1] === 'slant' && t[5] === 'taken')[0]?.[3], 'guard at', r.taps.find((t) => t[1] === 'guard2')?.[3], late.toFixed(2) + 's after landing'].join(' '));
}
console.log('plays', N, 'home', JSON.stringify(hist)); for (const l of low.slice(0, 15)) console.log('  ', l);
