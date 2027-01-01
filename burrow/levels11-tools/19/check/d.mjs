// claim d: Guard at the top first. #k is made Guard at place x (gallery, ledge), sent walking `after` the stair stands; the bot does the rest.
import {game, word, walk, where} from './bot.mjs';
const c = {}, odd = [];
for (const id of [1, 2]) for (const gx of [72, 86, 100, 140, 185, 205, 228, 250, 262, 266, 290, 320, 330, 336]) for (const wait of [11, 25]) { let g = null;
  const r = game({pit: false, guard: false, max: 240, extra: (s, a) => { const b = s.lems[id]; if (!b) return; if (!g && walk(b) && (gx < 264 ? where(b) === 'gallery' || where(b) === 'cave' : where(b) === 'ledge') && b.x >= gx) g = a.give(b, 'guard'); if (g && !a.rl && a.st.built && s.time > a.st.built + wait) a.rl = a.rel(b); }});
  const v = `Guard #${id}${g ? '' : ' not taken'}: ${word(r)}${r.left.includes('hollow') ? ', in the hollow' : ''}`; (c[v] ??= []).push(gx); }
for (const k in c) console.log(k, [...new Set(c[k])].join(' '));
