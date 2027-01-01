// On a finished slope (to the left, begun at each of several places): a Tunnel to every walker at every place and height. Which
// are refused, which pass under the stone at the first go, which are spent too high, and does careful play still win after them?
import {R, fresh, clone, carryOn, F, Y0, S, XC} from './lib17.mjs';
for (const x0 of [102, 110, 120, 130, 140, 152]) {
  const s = fresh(); let ok = false;
  while (!ok && s.time < 60) {
    if (s.counts.guard > 0) { const b = s.lems.find((b) => b.alive && b.dir > 0 && b.x > 214); if (b) R.give(s, b, 'guard'); }
    const b = s.lems.find((b) => b.alive && b.id > 0 && b.state === 'walk' && b.dir < 0 && Math.abs(b.y - Y0) < 3 && b.x <= x0 && b.x > x0 - 1);
    if (b) ok = R.give(s, b, 'slant'); R.step(s, F);
  }
  while (s.lems.some((b) => b.state === 'slant')) R.step(s, F);
  const foot = s.lems.reduce((m, b) => b.y > m.y ? b : m, {y: 0}), seen = new Map();
  for (let k = 0; k < 30 * 45; k++) {
    for (const b of s.lems) if (b.alive && b.state === 'walk' && !b.aim && b.x < 210) {
      const key = b.dir + ',' + Math.floor(b.x / 2) + ',' + Math.floor(b.y / 3); if (seen.has(key)) continue;
      const c = clone(s), q = c.lems.find((o) => o.id === b.id);
      if (!R.give(c, q, 'tunnel')) { seen.set(key, {d: b.dir, x: b.x, y: b.y, r: c.refusal.code}); continue; }
      carryOn(c); seen.set(key, {d: b.dir, x: b.x, y: b.y, r: c.home >= 8 ? (c.counts.tunnel === 1 ? 'first go' : 'spare') : 'fail', home: c.home});
    }
    R.step(s, F);
  }
  const v = [...seen.values()], out = {};
  for (const o of v) { const k = (o.d > 0 ? 'right ' : 'left ') + o.r; const e = out[k] ||= {n: 0, lo: 999, hi: 0}; e.n++; e.lo = Math.min(e.lo, o.y); e.hi = Math.max(e.hi, o.y); }
  console.log('slope from', x0, '(foot at ' + Math.round(foot.x) + ',' + foot.y + '):', Object.entries(out).map(([k, e]) => `${k} ${e.n} (y ${e.lo}..${e.hi})`).join('; '));
}
