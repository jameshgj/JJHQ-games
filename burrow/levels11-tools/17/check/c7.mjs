// Claim 7: the balcony. From the moment the tunnel opens: time to the first loss, how late the Build may come, and what if the wrong one gets it
import {R, game, clone, until, res, play, policy} from './pol.mjs';
const NB = {bx: 1e9};
for (const [gx, sx, low, name] of [[250, 140, 516, 'slant 140'], [310, 120, 516, 'slant 120'], [310, 108, 516, 'slant 108'], [214, 144, 525, 'slant 144, deep tunnel']]) {
  const s = game(), P = policy({gx, sx, low, ...NB}); while (!s.cave && s.time < 120) { P(s); R.step(s, 1 / 30); } const t0 = s.time;
  { const c = clone(s); const P2 = policy(NB); const ls = []; while (!c.over && c.time - t0 < 40) { P2(c); R.step(c, 1 / 30); } for (const e of c.ev) if (e[0] === 'lost') ls.push((e[1] - t0).toFixed(1)); console.log(`${name}: opens at ${t0.toFixed(1)} s; no Build: falls in the lake at +${ls.join(' +')}`); }
  // Build on whoever is FRONT (furthest right, walking right, on the balcony at x>=300) at t seconds after the opening
  const late = []; for (let d = 3; d <= 16; d += 0.5) { const c = clone(s), P2 = policy(NB); let ok = null; while (!c.over && c.time - t0 < 200) { if (c.time - t0 >= d && !c.built) { const f = c.lems.filter((b) => b.alive && b.state === 'walk' && b.y > 535 && b.x >= 300 && b.x < 372 && b.dir > 0).sort((a, b) => b.x - a.x)[0]; if (f) { ok = R.give(c, f, 'build'); if (ok) c.built = true; } } P2(c); R.step(c, 1 / 30); } late.push(d + ':' + c.home); }
  console.log('  Build on the front one from +t on -> home  ' + late.join(' '));
  // Build on the k-th to come out, when it is at x
  for (let k = 0; k < 4; k++) { const by = {}; for (let x = 296; x <= 371; x += 3) { const c = clone(s), P2 = policy(NB), order = []; let ok = false; while (!c.over && c.time - t0 < 200) { for (const b of c.lems) if (b.alive && b.y > 535 && b.x > 206 && b.dir > 0 && !order.includes(b.id)) order.push(b.id); const b = c.lems.find((b) => b.id === order[k]); if (!c.built && b?.alive && b.state === 'walk' && b.dir > 0 && b.x >= x && b.y > 535) { ok = R.give(c, b, 'build'); c.built = true; } P2(c); R.step(c, 1 / 30); } (by[ok ? c.home + ' home' : 'refused'] ||= []).push(x); } console.log('  Build on #' + (k + 1) + ' out:', Object.entries(by).map(([h, v]) => h + ' x ' + v[0] + '..' + v.at(-1) + ' (' + v.length + ')').join(' | ')); }
}
