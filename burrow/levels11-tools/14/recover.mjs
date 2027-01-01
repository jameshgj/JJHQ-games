// the extra guard went to the glider #0 on the run (x >= XE): can the other guard and releases still bring 8 home?
import {R, F, clone, fresh, auto, onRun} from './lib.mjs';
for (const XE of [165, 200, 245]) {
  const base = fresh();
  while (base.time < 20) { auto(base, {hold: true, k: null}); const a = base.lems[0]; if (a && a.glide && a.x >= XE && a.state === 'walk') break; R.step(base, F); }
  const start = clone(base); if (!R.give(start, start.lems[0], 'guard')) { console.log(XE, 'refused'); continue; }
  const rnd = R.createRandom(5 + XE); let best = 0, wins = 0, ex = null;
  for (let n = 0; n < 4000; n++) {
    const s = clone(start); const log = [];
    const g = {t: s.time + rnd() * 40, x: 200 + rnd() * 80, dir: rnd() < 0.8 ? 1 : -1}, rel = [s.time + rnd() * 45];
    let own = false, ownRel = null, freed = 0;
    while (!s.over && s.time < 240) {
      auto(s, {hold: true, g: null, k: null});
      if (!own && s.time >= g.t) { const b = s.lems.find((l) => l.alive && !l.glide && onRun(l) && l.dir === g.dir && (g.dir > 0 ? l.x >= g.x : l.x <= g.x)); if (b && R.give(s, b, 'guard')) { own = b; ownRel = rnd() < 0.5 ? s.time + rnd() * 50 : null; log.push(['guard', b.id, Math.round(b.x), +s.time.toFixed(2)]); } }
      for (const l of s.lems) {
        const due = l.id === 0 ? rel[0] : own && l.id === own.id ? (ownRel ?? (s.did.built ? s.did.built + 1 : 1e9)) : 1e9;
        if (l.alive && l.state === 'guard' && s.time >= due && R.release(s, l)) log.push(['release', l.id, +s.time.toFixed(2)]);
      }
      R.step(s, F);
      if (s.stuck) { const gs = s.lems.filter((b) => b.alive && b.state === 'guard'); if (!gs.length || freed++ > 2) break; for (const b of gs) if (R.release(s, b)) log.push(['release', b.id, +s.time.toFixed(2)]); }
      if (s.hopeless && s.home + s.lems.filter((b) => b.alive).length + s.level.total - s.spawned <= best) break;
    }
    if (s.home > best) { best = s.home; ex = log; }
    if (s.home >= 8) wins++;
  }
  console.log('extra guard on #0 at x', XE, 't', base.time.toFixed(1), ': best', best, 'plays with 8+:', wins, JSON.stringify(ex));
}
