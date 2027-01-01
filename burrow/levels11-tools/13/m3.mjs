// item 3: the fine.mjs windows at other frame rates, and with the Guard elsewhere
import {play, guard, first, next} from './lib.mjs';
function run(G, dt) {
  let n = 0, no = 0; const bad = [];
  for (let x1 = 219; x1 <= 302; x1 += 3) { if (x1 >= G) continue;
    for (let x2 = Math.max(90, x1 - 126); x2 <= 195; x2 += 3) {
      const r = play([guard(G), first(x1), next(x2)], {limit: 160, dt});
      if (r.log.length < 3 || r.log[2].ok !== 1) { no++; continue; }
      n++; if (r.home < 10) bad.push(`(${x1},${x2}; given x ${r.log[2].x} up ${r.log[2].up}): home ${r.home} lost ${r.lost} ${r.end}`);
    } }
  console.log(`G ${G} fps ${Math.round(1 / dt)}: games ${n}, second never given ${no}, not ten home ${bad.length}`);
  for (const b of bad) console.log('  ' + b);
}
for (const f of [20, 30, 60]) run(370, 1 / f);
for (const G of [252, 275, 330, 425]) run(G, 1 / 30);
