// build2.mjs: the left scout's Build at every 0.5 of the crevasse and the pit, both ways; then what the band does. FPS=.. for other frame rates
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
export const stands = (s) => !s.lems.some((l) => l.alive && l.state === 'build') && Array.from({length: 130}, (_, k) => s.grid.stair[(F - 130 + k) * 480 + L - 1]).some(Boolean);
const scout = (b) => b.glide && walks(b) && b.x < 235 && b.y > T + 20;
export const open = [
  {job: 'glide', when: (b) => at(b, T) && b.dir > 0 && b.x >= S + 10},
  {job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= 300},
  {job: 'glide', when: (b) => at(b, T) && b.dir < 0 && b.x < S},
  {job: 'guard', when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x < 215 && s.lems.some((l) => l.glide && l.dir < 0 && l.x < b.x - 2 && l.x < 240)}];
export const close = [
  {job: 'tunnel', when: (b) => at(b, B) && b.dir < 0 && b.x < 400},
  {release: true, when: (b, s) => b.x < S && stands(s)},
  {release: true, when: (b, s) => s.spawned >= 10 && s.lems.every((l) => l === b || !l.alive || l.y > T + 8)}];
if (process.argv[1].endsWith('build2.mjs')) {
  let worst = 0;
  for (const [name, y0, y1] of [['crevasse', T + 20, F + 1], ['pit step', F + 30, F + 60], ['pit floor', A - 12, A + 1]]) for (const dir of [1, -1]) {
    const res = [];
    for (let gx = 30; gx <= 210; gx += 0.5) {
      const r = play([...open, {job: 'build', when: (b) => scout(b) && b.y > y0 && b.y <= y1 && b.dir === dir && (dir > 0 ? b.x >= gx && b.x < gx + 1.5 : b.x <= gx && b.x > gx - 1.5)}, ...close], {end: 200});
      const a = r.acts[4]; if (!a) continue;
      res.push({gx, v: a.ok ? r.home + ' home' + (r.lost ? ' ' + r.lost + ' lost' : '') + (r.stuck ? ' stuck' : '') : 'refused: ' + a.why});
    }
    const m = []; for (const e of res) { const l = m.at(-1); if (l && l.v === e.v) l.x1 = e.gx; else m.push({v: e.v, x0: e.gx, x1: e.gx}); }
    console.log(name, dir > 0 ? 'right' : 'left ', m.map((e) => e.x0 + '..' + e.x1 + ': ' + e.v).join(' | ') || 'never there');
  }
}
