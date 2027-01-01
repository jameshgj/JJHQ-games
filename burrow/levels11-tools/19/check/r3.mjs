import {game, word, walk, where} from './bot.mjs';
for (const [id, gx, wait] of [[1, 300, 11], [1, 336, 11], [2, 300, 11]]) { let g = null;
  const r = game({pit: false, guard: false, max: 240, extra: (s, a) => { const b = s.lems[id]; if (!b) return; if (!g && walk(b) && where(b) === 'ledge' && b.x >= gx) g = a.give(b, 'guard'); if (g && !a.rl && a.st.built && s.time > a.st.built + wait) a.rl = a.rel(b); }});
  console.log(`Guard #${id} at ${gx}, t ${r.t}: ${word(r)} | ${r.told.join(' | ')} | ${r.left.slice(0, 230)}`); }
