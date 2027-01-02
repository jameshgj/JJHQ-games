// claim e (and h): Build on the slope, Slant and Dig in the gallery below (walking left and right), every half unit
import {game, word, stretches, walk, where} from './bot.mjs';
const fpss = (process.argv[2] ?? '30').split(',').map(Number), st = +(process.argv[3] ?? 1), only = process.argv[4];
const one = (fps, job, fits, reached, opt) => { let got = null, where0 = ''; const r = game({fps, ...opt, extra: (s, a) => { if (got) return; const b = s.lems[0]; if (!b?.alive || !walk(b)) return; if (fits(b)) { got = a.give(b, job) ? 'taken' : 'refused'; if (got === 'taken') reached(a, s); where0 = b.x.toFixed(1); } }}); return [got, r, where0]; };
for (const fps of fpss) {
  for (const dir of [-1, 1]) if (!only || only === 'build') { const rows = [];
    for (let x = dir < 0 ? 430 : 337; dir < 0 ? x >= 336 : x <= 430; x += dir * st) {
      const [got, r] = one(fps, 'build', (b) => where(b) === 'slope' && b.y > 520 && b.dir === dir && (x - b.x) * dir <= 0, (a, s) => { a.st.built = s.time; }, {noBuild: true});
      rows.push([x, got === null ? 'nobody there' : got === 'refused' ? 'refused and kept' : word(r)]); }
    console.log(`fps ${fps} Build on the slope walking ${dir > 0 ? 'right (up)' : 'left (down)'}\n` + stretches(rows)); }
  for (const job of ['slant', 'dig']) for (const dir of [-1, 1]) if (!only || only === job) { const rows = [];
    for (let x = dir < 0 ? 176 : 92; dir < 0 ? x >= 92 : x <= 176; x += dir * st) {
      const [got, r] = one(fps, job, (b) => where(b) === 'shelf' && Math.abs(b.y - 570) < 2 && b.dir === dir && (x - b.x) * dir <= 0 && b.x < 200, (a, s) => { a.st.floor = s.time; }, {noFloor: true});
      rows.push([x, got === null ? 'nobody there' : got === 'refused' ? 'refused and kept' : word(r)]); }
    console.log(`fps ${fps} ${job} in the gallery walking ${dir > 0 ? 'right' : 'left'}\n` + stretches(rows)); }
}
