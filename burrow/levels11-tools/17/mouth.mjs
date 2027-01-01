// A Build tapped in the slope's mouth lays twigs across it. For slopes begun at several places, at two moments (the slope just dug; the
// tunnel at work), for every walker in the mouth: what is left if the player only goes on, and with the spare Slant, given to a
// walker on the floor that faces left.
import {R, fresh, clone, carryOn, F, Y0, S} from './lib17.mjs';
const tot = {}, lostOnes = []; 
for (const x0 of [106, 116, 126, 136, 144, 151]) for (const when of ['slope dug', 'tunnel begun']) {
  const s = fresh(); let ok = false;
  while (!ok && s.time < 60) {
    if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
    const b = s.lems.find((b) => b.alive && b.id > 0 && b.state === 'walk' && b.dir < 0 && Math.abs(b.y - Y0) < 3 && b.x <= x0 && b.x > x0 - 1);
    if (b) ok = R.give(s, b, 'slant'); R.step(s, F);
  }
  while (s.lems.some((b) => b.state === 'slant')) R.step(s, F);
  if (when === 'tunnel begun') carryOn(s, {end: s.time + 30, onStep: (q) => { if (q.counts.tunnel < 2 && q.lems.some((b) => b.state === 'tunnel' && b.t > 2)) q.over = true; }}), s.over = false;
  const seen = new Set();
  for (let k = 0; k < 30 * 30; k++) {
    for (const b of s.lems) if (b.alive && b.state === 'walk' && !b.aim && b.y > Y0 && b.y < Y0 + 24 && Math.abs(b.x - x0) < 40) {
      const key = b.dir + ',' + Math.floor(b.x); if (seen.has(key)) continue;
      const c = clone(s), q = c.lems.find((o) => o.id === b.id); if (!R.give(c, q, 'build')) continue; seen.add(key);
      const plain = clone(c); carryOn(plain);
      let best = plain.home;
      if (best < 8) {                                       // the spare Slant, tried at each place a walker facing left comes to
        const d = clone(c), tried = new Set(); d.counts.tunnel = Math.max(d.counts.tunnel, 0);
        for (let n = 0; n < 30 * 40 && best < 8 && !d.over; n++) {
          if (n % 10 === 0) for (const w of d.lems) if (w.alive && w.state === 'walk' && !w.aim && w.dir < 0 && w.y < Y0 + 20 && w.x > 100 && w.x < 153 && !tried.has(Math.floor(w.x / 4))) {
            tried.add(Math.floor(w.x / 4)); const g = clone(d), v = g.lems.find((l) => l.id === w.id); if (!R.give(g, v, 'slant')) continue; carryOn(g); if (g.home > best) best = g.home; if (best >= 8) break;
          }
          R.step(d, F);
        }
        if (best < 8) lostOnes.push([x0, when, b.dir > 0 ? '>' : '<', b.x.toFixed(1), b.y, 'by going on ' + plain.home, 'best ' + best]);
      }
      const e = tot[when] ||= {taps: 0, 'won by going on': 0, 'won with the spare Slant': 0, 'lost': 0}; e.taps++; plain.home >= 8 ? e['won by going on']++ : best >= 8 ? e['won with the spare Slant']++ : e.lost++;
    }
    R.step(s, F);
  }
}
for (const [k, v] of Object.entries(tot)) console.log(k + ':', JSON.stringify(v));
for (const r of lostOnes) console.log('   lost:', r.join(' '));
