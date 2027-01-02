// first_w.mjs (from first.mjs): the windows of the two releases. "a Guard first": the first lemming is set as the right guard, so no scout can go right any more. Is there a way back?
// The next one glides down the left and builds; the one after guards the left; when the stair stands the left guard is sent
// walking (it goes right, behind the band it held), is given the second Glide, and the right guard is sent walking just before it
// gets there: it alone goes over the right edge. Every moment for the two releases is tried.
import {R, level, cells, play,  at, walks, T, F, A, B, L, RL, S} from './lib.mjs';
const stands = (s) => !s.lems.some((l) => l.alive && l.state === 'build') && Array.from({length: 40}, (_, k) => s.grid.stair[(F - 40 + k) * 480 + L - 1]).some(Boolean);
import {bands} from './lib2.mjs';
function game(xg, wait, near) {
  let t0 = null, tb = null, t2 = null;
  const acts = [
    {job: 'guard', when: (b) => b.id === 0 && at(b, T) && b.x >= xg},
    {job: 'glide', when: (b) => b.id !== 0 && at(b, T) && b.dir < 0 && b.x < S},
    {job: 'guard', when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x < 200 && s.lems.some((l) => l.glide && l.x < b.x - 2)},
    {job: 'build', when: (b) => b.glide && at(b, F) && b.dir > 0 && b.x >= 44},
    {release: true, when: (b, s) => { if (b.x > S || !stands(s)) return false; t0 ??= s.time; return s.time >= t0 + wait; }},
    {job: 'glide', after: [4], when: (b, s, d) => b.id === d[2].id},
    {release: true, after: [5], when: (b, s, d) => { const k = s.lems[d[2].id]; return b.id === 0 && k.dir > 0 && b.x - k.x < near; }},
    {job: 'tunnel', after: [5], when: (b) => at(b, B) && b.dir < 0 && b.x < 380}];
  const r = play(acts, {end: 260}); return {r, t: r.acts.map((a) => a && a.t)};
}
for (const xg of [262, 300, 360, 415]) {
  const base = game(xg, 1, 20);
  console.log('xg', xg, 'demo-like (wait 1, near 20):', base.r.home, 'home; taps at', base.t.join(' '));
  const w = []; for (let wait = 0; wait <= 12; wait += 0.25) { const g = game(xg, wait, 20); w.push([wait, g.r.home + ' home']); }
  console.log('  release of the left guard, seconds after the stair stands:', bands(w));
  const n = []; for (let near = 8; near <= 100; near += 2) { const g = game(xg, 1, near); n.push([near, g.r.home + ' home']); }
  console.log('  release of the right guard when the left one is this near it (units; 24 a second):', bands(n));
}
