// Can anybody come down from the run's lip alive? A Guard holds the band in the run, the scout lays its first stair from every place where it can, the Guard is sent walking.
// Also with both Builds spent in that room, where the second is taken at all. Prints the shallowest fall from the lip and who lived. usage: node lipfall.mjs [spacing] [steps a second]
import * as L from './lib2.mjs';
const gap = +(process.argv[2] || 0.5), dt = 1 / +(process.argv[3] || 30); let least = 1e9, at = null, lived = 0, fell = 0, games = 0;
const base = L.orders({dig: null, build1: null, tunnel1: null, build2: null, guard1: null, tunnel2: null, slant: null, guard2: null, extra: [{n: 'top', job: 'guard', w: (b) => b.id === 1 && b.x < 140 && b.y < 331}]});
const root = L.carry(L.mk(), base, {dt, stopWhen: (s) => L.room(s.lems[0]) === 'rocks 1' && s.lems[0].dir > 0 && s.lems[0].state === 'walk' && s.spawned >= 10}).s;
console.log('root', root.time.toFixed(1), 's: scout at', root.lems[0].x.toFixed(1), 'the band held:', root.lems.filter((b) => b.y < 331 && L.live(b)).length);
for (let x = 47; x < 95; x += gap) for (const second of [false, true]) {
  const r = L.carry(L.clone(root), [{n: 'b1', job: 'build', w: (b) => b.id === 0 && b.dir > 0 && L.room(b) === 'rocks 1' && b.x >= x}, ...(second ? [{n: 'b2', job: 'build', w: (b) => b.id === 0 && L.isStair(root, 0, 0) === false && b.y < 500 && b.x > 47 && b.state === 'walk', need: ['b1']}] : [])], {dt, maxT: 90, stopWhen: (s) => 'x' in s.lems[0] && s.counts.build < (second ? 1 : 2) && s.lems[0].state === 'walk' && s.lems[0].x > 117});
  if (second && r.counts.build > 0) continue; const s = r.s; games++; L.release(s, s.lems[1]); const t0 = s.time, max = {};
  while (s.time < t0 + 60 && !s.over) { L.step(s, dt); for (const b of s.lems) if (b.id > 0 && b.state === 'fall' && b.alive) max[b.id] = Math.max(max[b.id] || 0, b.fall); for (const b of s.lems) if (b.id > 0 && b.state === 'dead' && !b.seen) { b.seen = 1; fell++; if (b.fall < least) { least = b.fall; at = [x, second, b.x.toFixed(2), b.y]; } } }
  lived += s.lems.filter((b) => b.id > 0 && L.live(b) && b.y > 400).length;
}
console.log('games', games, '| fell to their death from the lip', fell, '| came down alive', lived, '| shallowest fall', least.toFixed(1), 'first stair begun at, second Build there too, landed at:', JSON.stringify(at));
