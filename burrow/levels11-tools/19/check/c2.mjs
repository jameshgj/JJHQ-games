import {game, word, stretches, walk, where} from './bot.mjs';
// (1) fine look at the right end of the patch for #1..#3, three frame rates
for (const fps of [20, 30, 60]) for (const id of [1, 2, 3]) {
  const rows = []; let eg = '';
  for (let x = 222; x <= 230; x += 0.5) {
    let got = null, at;
    const r = game({fps, pit: false, extra: (s, a) => { if (got) return; const b = s.lems[id]; if (b && walk(b) && where(b) === 'gallery' && b.dir > 0 && b.x >= x) { at = b.x.toFixed(1) + '@' + s.time.toFixed(2); got = a.give(b, 'dig') ? 'taken' : 'refused'; if (got === 'taken') a.st.pitDug = true; } }});
    rows.push([x, got === 'refused' ? 'refused and kept' : word(r)]); if (got === 'taken') eg = `${at} deaths ${r.deaths.map((d) => d.t).join(',')}`;
  }
  console.log(`fps ${fps} Dig to #${id} (last taken: ${eg})\n` + stretches(rows));
}
// (2) the Guard in the landing frames: who is the guard: the glider scout, or (scout let run into the hollow) the first of the band
for (const fps of [30, 60]) {
  const rows = [];
  for (let x = 212; x <= 214.2; x += 0.1) { const r = game({fps, guardX: x}); rows.push([+x.toFixed(1), (r.st.guardAt ? word(r) : 'not given') + ' (guard at ' + (r.s.lems[0].state === 'guard' ? r.s.lems[0].x.toFixed(2) : r.told.find((t) => t.startsWith('guard'))?.match(/\((.*?),/)[1]) + ')']); }
  console.log(`fps ${fps} scout as Guard, first frame at x >=\n` + stretches(rows));
}
