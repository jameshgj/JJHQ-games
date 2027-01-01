// checker's own player: a policy called every frame. Not the builder's demo.
import {R, game, clone, until, res, pos, out, level, DT} from './h.mjs';
export * from './h.mjs';
const CAVE = (b) => b.y > 535 && b.y < 549 && b.x >= 204;
export function policy(p = {}) {
  const q = {gx: 250, gmax: 333, sx: 140, sw: 30, sy: 1e9, low: 516, tx: 190, tw: 400, bx: 302, rel: true, ...p};
  return (s) => {
    const L = s.lems.filter((b) => b.alive && b.state === 'walk' && !b.aim && b.turn <= 0);
    for (const b of L) { if (b.y > q.low && b.x < 204) s.deep = true; if (CAVE(b)) s.cave = true; }
    if (s.counts.guard > 0 && !q.noguard) {
      const c = L.filter((b) => b.dir > 0 && b.y < 446 && b.x >= q.gx && b.x <= q.gmax).sort((a, b) => b.x - a.x)[q.gk ?? 0];
      if (c && R.give(s, c, 'guard')) s.tg = s.time;
    }
    const busy = s.lems.some((b) => b.alive && (b.state === 'slant' || b.state === 'tunnel'));
    if (!s.deep && !busy && s.counts.slant > 0) {
      const c = L.filter((b) => b.dir < 0 && b.x <= q.sx && b.x > q.sx - q.sw && b.y < q.sy).sort((a, b) => b.x - a.x)[0];
      if (c) R.give(s, c, 'slant');
    }
    if (s.deep && !s.cave && !busy && s.counts.tunnel > 0) {
      const c = L.filter((b) => b.dir > 0 && b.y > q.low && b.x <= q.tx && b.x > q.tx - q.tw)[0];
      if (c) R.give(s, c, 'tunnel');
    }
    if (s.cave && s.counts.build > 0 && !s.built) {
      const F = L.filter((b) => b.dir > 0 && CAVE(b)).sort((a, b) => b.x - a.x)[0];
      if (F && F.x >= q.bx && R.give(s, F, 'build')) { s.built = true; s.tb = s.time; }
    }
    if (q.rel && (s.home > 0 || s.lems.some((b) => b.state === 'exit'))) for (const g of s.lems) if (g.alive && g.state === 'guard') R.release(s, g);
  };
}
export function play(s, pol, max = 170, dt = DT) {
  const t0 = s.time;
  while (!s.over && s.time - t0 < max) { pol(s); R.step(s, dt); if (s.stuck && s.time - t0 > 60 && !s.cave) break; if (s.hopeless) break; }
  return s.home;
}
// can this state still be won (eight or more)? tries a family of sensible rescues; returns {home, n, how}
const FAM = [];
for (const bx of [302, 350]) for (const sx of [140, 125, 112, 100, 134]) for (const [tx, tw] of [[190, 400], [60, 60], [100, 60]]) FAM.push({sx, sw: 14, tx, tw, bx});
export function rescue(s, need = 8, fam = FAM, extra = {}) {
  let best = {home: -1};
  for (let n = 0; n < fam.length; n++) {
    const c = clone(s); const h = play(c, policy({...fam[n], ...extra}));
    if (h > best.home) best = {home: h, n: n + 1, how: fam[n]};
    if (h >= need) break;
  }
  return best;
}
