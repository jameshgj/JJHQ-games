// first.mjs: "a Guard first": the first lemming is set as the right guard, so no scout can go right any more. Is there a way back?
// The next one glides down the left and builds; the one after guards the left; when the stair stands the left guard is sent
// walking (it goes right, behind the band it held), is given the second Glide, and the right guard is sent walking just before it
// gets there: it alone goes over the right edge. Every moment for the two releases is tried.
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S} from './lib.mjs';
const stands = (s) => !s.lems.some((l) => l.alive && l.state === 'build') && Array.from({length: 130}, (_, k) => s.grid.stair[(F - 130 + k) * 480 + L - 1]).some(Boolean);
const tally = {};
for (const xg of [300, 360, 400, 415]) for (const wait of [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8]) for (const near of [10, 14, 20, 30, 45, 60]) {
  let t0 = null;
  const acts = [
    {job: 'guard', when: (b) => b.id === 0 && at(b, T) && b.x >= xg},
    {job: 'glide', when: (b) => b.id !== 0 && at(b, T) && b.dir < 0 && b.x < S},
    {job: 'guard', when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x < 200 && s.lems.some((l) => l.glide && l.x < b.x - 2)},
    {job: 'build', when: (b) => b.glide && walks(b) && b.dir > 0 && b.x >= 40 && b.x < 150 && b.y > T + 40 && b.y <= F},
    {release: true, when: (b, s) => { if (b.x > S || !stands(s)) return false; t0 ??= s.time; return s.time >= t0 + wait; }},
    {job: 'glide', after: [4], when: (b, s, d) => b.id === d[2].id},
    {release: true, after: [5], when: (b, s, d) => { const k = s.lems[d[2].id]; return b.id === 0 && k.dir > 0 && b.x - k.x < near; }},
    {job: 'tunnel', after: [5], when: (b) => at(b, B) && b.dir < 0 && b.x < 380}];
  const r = play(acts, {end: 260}); const k = r.home + ' home'; (tally[k] ||= []).push(xg + '/' + wait + '/' + near);
}
for (const k of Object.keys(tally).sort()) console.log(k, tally[k].length, tally[k].slice(0, 12).join(' '));
