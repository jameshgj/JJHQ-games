// p1.mjs: (1) a Tunnel tapped everywhere from the pit's side is refused; (2) a Build at every unit of the crevasse's floor, both ways
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
const open = [
  {job: 'glide', when: (b) => at(b, T) && b.dir > 0 && b.x >= S + 10},
  {job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= 300},
  {job: 'glide', when: (b) => at(b, T) && b.dir < 0 && b.x < S},
  {job: 'guard', when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x < 200 && s.lems.some((l) => l.glide && l.x < L && l.y > T + 8)}];
const stands = (s) => !s.lems.some((l) => l.alive && l.state === 'build') && Array.from({length: 130}, (_, k) => s.grid.stair[(F - 130 + k) * 480 + L - 1]).some(Boolean);
const close = [
  {job: 'tunnel', when: (b) => at(b, B) && b.dir < 0 && b.x < 380},
  {release: true, when: (b, s) => b.x < S && stands(s)},
  {release: true, when: (b, s) => s.spawned >= 10 && s.lems.every((l) => l === b || !l.alive || l.y > T + 8)}];
// (1) the left scout given the Tunnel in the pit, no tunnel from the right
const tried = {};
for (let gx = L; gx <= 225; gx += 1) for (const dir of [1, -1]) {
  const r = play([...open, {job: 'build', when: (b) => at(b, F) && b.dir > 0 && b.x >= 44}, {job: 'tunnel', when: (b) => at(b, A) && b.dir === dir && (dir > 0 ? b.x >= gx : b.x <= gx)}], {end: 60});
  const a = r.acts[5]; const k = dir + ' ' + (a ? (a.ok ? 'TAKEN' : a.why) : 'never there'); (tried[k] ||= []).push(gx);
}
for (const k in tried) console.log('tunnel in the pit, dir', k, tried[k].length, 'places', tried[k][0] + '..' + tried[k].at(-1));
// (2) Build
for (const dir of [1, -1]) {
  const res = [];
  for (let gx = 30; gx <= 170; gx += 1) {
    const r = play([...open, {job: 'build', when: (b) => b.glide && at(b, F) && b.dir === dir && (dir > 0 ? b.x >= gx : b.x <= gx)}, ...close], {end: 200});
    const a = r.acts[4]; res.push({gx, v: a ? (a.ok ? r.home + ' home' + (r.lost ? ' ' + r.lost + ' lost' : '') + (r.stuck ? ' stuck' : '') : 'refused: ' + a.why) : 'not given'});
  }
  const m = []; for (const e of res) { const l = m.at(-1); if (l && l.v === e.v) l.x1 = e.gx; else m.push({v: e.v, x0: e.gx, x1: e.gx}); }
  console.log('build dir', dir, m.map((e) => e.x0 + '..' + e.x1 + ': ' + e.v).join(' | '));
}
