// claims c, e (and h: give fps). node C.mjs dig|guard|build|floor fps step
import {game, word, stretches, where} from './bot.mjs'; import {give} from './lib.mjs';
const [what, fps, st] = [process.argv[2], +process.argv[3], +process.argv[4]];
const why = (r) => r.home >= 10 ? '10' : `${r.home}${r.lost ? ' lost ' + r.lost : ''}${r.out ? ' left ' + r.out : ''}`;
if (what === 'dig') for (const id of [1, 2, 3]) { const rows = []; for (let x = 180; x <= 230; x += st) { const r = game({fps, digId: id, digX: x, once: true}); const d = r.told.find((q) => q.startsWith('dig')); rows.push([x, d ? why(r) : 'refused']); } console.log(`Dig to #${id}, ${fps} fps\n` + stretches(rows)); }
if (what === 'guard') { const rows = []; for (let x = 216; x <= 341; x += st) { const r = game({fps, guardX: x}); const d = r.told.find((q) => q.startsWith('guard')); rows.push([x, d ? why(r) : 'never/refused']); } console.log(`Guard to the scout in the last passage, ${fps} fps\n` + stretches(rows)); }
if (what === 'build') for (const dir of [-1, 1]) { const rows = []; let maxDrop = 0;
  for (let x = 340; x <= 432; x += st) { let tried = null; const r = game({fps, noBuild: dir < 0, extra: (s, api) => { const b = s.lems[0]; if (tried === null && b?.alive && b.state === 'walk' && !b.aim && where(b) === 'slope' && b.dir === dir && (dir < 0 ? b.x <= x : b.x >= x)) { tried = give(s, b, 'build'); if (tried) api.st.built = s.time; else { api.c.noBuild = false; } }
      for (const q of s.lems) if (q.state === 'fall' && !q.glide && q.x > 338 && q.x < 360) maxDrop = Math.max(maxDrop, q.fall); }});
    rows.push([x, tried === null ? 'not there' : tried ? 'taken: ' + why(r) : 'refused, kept; game: ' + why(r)]); }
  console.log(`Build on the slope walking ${dir < 0 ? 'left' : 'right (up)'}, ${fps} fps; longest fall on to it ${maxDrop.toFixed(0)}\n` + stretches(rows)); }
if (what === 'floor') for (const job of ['slant', 'dig']) for (const dir of [-1, 1]) { const rows = [];
  for (let x = 96; x <= 184; x += st) { let tried = null; const r = game({fps, noFloor: true, extra: (s, api) => { const b = s.lems[0]; if (tried === null && b?.alive && b.state === 'walk' && !b.aim && where(b) === 'shelf' && Math.abs(b.y - 570) < 2 && b.x < 200 && b.dir === dir && (dir < 0 ? b.x <= x : b.x >= x)) { tried = give(s, b, job); if (tried) api.st.floor = s.time; else api.c.noFloor = false; } }});
    rows.push([x, tried === null ? 'not there' : tried ? 'taken: ' + why(r) : 'refused, kept; game: ' + why(r)]); }
  console.log(`${job} in the gallery walking ${dir < 0 ? 'left' : 'right'}, ${fps} fps\n` + stretches(rows)); }
