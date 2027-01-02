// claim c (and h): the Dig window by lemming and place, and the Guard window, at 20, 30 and 60 frames a second
import {game, word, stretches, walk, where} from './bot.mjs';
const fpss = (process.argv[2] ?? '30').split(',').map(Number), st = +(process.argv[3] ?? 1);
for (const fps of fpss) {
  for (const id of [1, 2, 3, 4]) {
    const rows = [];
    for (let x = 174; x <= 236; x += st) {
      let got = null;
      const r = game({fps, pit: false, extra: (s, a) => { if (got) return; const b = s.lems[id]; if (b && walk(b) && where(b) === 'gallery' && b.dir > 0 && b.x >= x) { got = a.give(b, 'dig') ? 'taken' : 'refused'; if (got === 'taken') a.st.pitDug = true; } }});
      rows.push([x, got === 'refused' ? 'refused and kept' : word(r)]);
    }
    console.log(`fps ${fps} Dig to #${id}\n` + stretches(rows));
  }
  const rows = [];
  for (let x = 212; x <= 337; x += st * 2) { const r = game({fps, guardX: x, extra: (s, a) => { if (a.st.guardAt && !a.p) { a.p = 1; } }}); rows.push([x, r.st.guardAt ? word(r) : 'not given']); }
  console.log(`fps ${fps} Guard to the scout in the last passage, walking right\n` + stretches(rows));
}
