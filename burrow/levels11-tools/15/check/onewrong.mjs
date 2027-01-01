// One extra tap put into the sensible play at every 0.1 s, on every lemming, every job; then the sensible play goes on with what is left.
// node onewrong.mjs X1 [tstep]
import {fresh, clone, drop, run, tap, walks, R, sum, where, place} from './lib.mjs';
import {lead, inPit} from './grid_c.mjs';
const X1 = +(process.argv[2] ?? 345), ts = +(process.argv[3] ?? 0.1), dt = 1 / 60;
// the sensible player, as a set of rules looked at on every step
export function player(s, m, X1, X2 = 116) {
  if (!m.b1 && s.counts.build > 0) { const b = s.lems.find((b) => walks(b, 400, 4) && b.dir > 0 && b.x >= X1 && b.x < 383); if (b) m.b1 = tap(s, b.id, 'build'); }
  if (!m.d && s.counts.dig > 0) { const b = s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x <= X2 && b.x > 97); if (b) m.d = tap(s, b.id, 'dig'); }
  if (!m.b2 && s.counts.build > 0 && m.b1) { const g = lead(s, 310); if (g) m.b2 = tap(s, g.id, 'build'); }
  if (!m.tu && s.counts.tunnel > 0 && m.d && s.home > 0) { const p = s.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0); if (p) m.tu = tap(s, p.id, 'tunnel'); }
}
export const zone = (s, b) => {
  const st = b.state === 'walk' ? '' : ' (' + b.state + ')', on = R.isStair(s, b.x, b.y + 0.5) ? ' on a stair' : '';
  const z = b.y > 592 && b.x > 231 && b.x < 271 ? 'gap' : b.y > 480 && b.x < 60 ? 'deadly shaft' : b.y > 500 && b.x > 343 ? 'chute 2' : b.y > 500 && b.x > 270 ? 'cellar right' : b.y > 500 ? 'cellar left or over the gap' :
    b.x > 444 && b.y > 300 && b.y < 500 && b.y > 401 ? 'hole' : b.y > 339 && b.x < 142 ? 'pit' : b.y > 339 && b.x < 214 ? 'tunnel' : b.y > 400 && b.x < 318 ? 'hollow' : b.x >= 318 ? 'shore, water, island' : b.x > 221 ? 'chute 1' : b.x > 198 ? 'hill right of burrow' : 'hill left of burrow';
  return z + on + (b.dir > 0 ? ' >' : ' <') + st;
};
if (process.argv[1].endsWith('onewrong.mjs')) {
  const s = fresh(), m = {}; const res = {}; let n = 0, next = 0;
  while (!s.over && s.time < 75) {
    R.step(s, dt);
    if (s.time >= next) {
      next += ts;
      for (const b of s.lems) {
        if (!b.alive) continue;
        for (const job of ['build', 'dig', 'tunnel']) {
          const c = clone(s), mm = {...m}; const z = zone(c, c.lems[b.id]);
          if (!tap(c, b.id, job)) { drop(c); continue; }
          // a tap that is itself the sensible one counts as that
          if (job === 'dig') mm.d = true; if (job === 'tunnel') mm.tu = true; if (job === 'build') { if (!m.b1 && z === 'shore, water, island >') mm.b1 = true; else if (/^cellar right/.test(z) && m.b1) mm.b2 = true; }
          while (!c.over && c.time < 200) { R.step(c, dt); player(c, mm, X1); if (c.stuck && c.time > 110) break; }
          n++; const k = `${job} | ${z}`; const r = (res[k] ??= {n: 0, homes: {}, x: [], eg: {}}); r.n++; r.homes[c.home] = (r.homes[c.home] ?? 0) + 1; r.x.push(+b.x.toFixed(0)); r.eg[c.home] ??= `t ${s.time.toFixed(1)} #${b.id} at ${b.x.toFixed(0)},${b.y.toFixed(0)} -> lost ${c.lost}; ${where(c)}`;
          drop(c);
        }
      }
    }
    player(s, m, X1);
  }
  console.log(`first stair at ${X1}: the play without a wrong tap: ${JSON.stringify(sum(s))}; wrong taps taken: ${n}`);
  for (const k of Object.keys(res).sort()) { const r = res[k]; console.log(k.padEnd(62), `n ${r.n}  x ${Math.min(...r.x)}..${Math.max(...r.x)}  home ${JSON.stringify(r.homes)}`); }
  console.log('--- examples'); for (const k of Object.keys(res).sort()) for (const h of Object.keys(res[k].eg)) if (+h < 10) console.log(k, '| home', h, '|', res[k].eg[h]);
}
