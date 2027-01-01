// The one fuzz finding (seed 1700084): a Slant given to a walker on twigs that lie across the slope's mouth can cut twigs and no
// ground. How often, and is the job lost? For slopes begun at several places and every Build in the mouth, a Slant to every walker on the twigs.
import {R, fresh, clone, carryOn, F, Y0} from './lib17.mjs';
const n = {taken: 0, ground: 0, 'twigs only, given back': 0, 'twigs only, SPENT': 0, 'nothing, given back': 0, refused: 0}; let after = {won: 0, lost: 0};
const ground = (s) => { let k = 0; for (let j = 400; j < 560; j++) for (let i = 2; i < 300; i++) { const c = j * 480 + i; if (s.grid.solid[c] && !s.grid.stair[c]) k++; } return k; };
const twig = (s) => { let k = 0; for (let j = 430; j < 560; j++) for (let i = 2; i < 300; i++) k += s.grid.stair[j * 480 + i]; return k; };
for (const x0 of [106, 116, 126, 136, 144, 151]) {
  const s = fresh(); let ok = false;
  while (!ok && s.time < 60) { if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
    const b = s.lems.find((b) => b.alive && b.id > 0 && b.state === 'walk' && b.dir < 0 && Math.abs(b.y - Y0) < 3 && b.x <= x0 && b.x > x0 - 1); if (b) ok = R.give(s, b, 'slant'); R.step(s, F); }
  while (s.lems.some((b) => b.state === 'slant')) R.step(s, F);
  const seen = new Set();
  for (let k = 0; k < 30 * 24; k++) {
    for (const b of s.lems) if (b.alive && b.state === 'walk' && !b.aim && b.y > Y0 && b.y < Y0 + 20 && Math.abs(b.x - x0) < 34) {
      const key = b.dir + ',' + Math.floor(b.x / 2); if (seen.has(key)) continue;
      const c = clone(s), q = c.lems.find((o) => o.id === b.id); if (!R.give(c, q, 'build')) continue; seen.add(key);
      while (c.lems.some((o) => o.state === 'build')) R.step(c, F);
      const seen2 = new Set();
      for (let m = 0; m < 30 * 12; m++) {
        for (const w of c.lems) if (w.alive && w.state === 'walk' && !w.aim && w.y < Y0 + 24 && c.grid.stair[Math.floor(w.y + .5) * 480 + Math.floor(w.x)]) {
          const k2 = w.dir + ',' + Math.floor(w.x / 2); if (seen2.has(k2)) continue; seen2.add(k2);
          const d = clone(c), v = d.lems.find((o) => o.id === w.id), had = d.counts.slant, g0 = ground(d), t0 = twig(d);
          if (!R.give(d, v, 'slant')) { n.refused++; continue; }
          n.taken++; while (v.state === 'slant' && d.time < 200) R.step(d, F);
          const g = g0 - ground(d), t = t0 - twig(d), back = d.counts.slant === had;
          if (g > 0) { n.ground++; if (g < 60) { n['of these, a sliver (under 60 cells) and spent'] = (n['of these, a sliver (under 60 cells) and spent'] || 0) + (back ? 0 : 1); } } else if (t > 0) { n[back ? 'twigs only, given back' : 'twigs only, SPENT']++; const e = clone(d); carryOn(e); e.home >= 8 ? after.won++ : after.lost++; } else n['nothing, given back']++;
        }
        R.step(c, F);
      }
    }
    R.step(s, F);
  }
}
console.log(JSON.stringify(n)); console.log('careful play after a "twigs only": ', JSON.stringify(after));
