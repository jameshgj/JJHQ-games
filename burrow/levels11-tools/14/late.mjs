// each tap of the solution held back by D seconds; and the guard sent walking too early
import {R, F, clone, fresh, auto, verdict, onRun, below, lip} from './lib.mjs';
const bx = 352, LIM = 300;
// like lib's play(), but on past "hopeless", so that home and lost are the real final counts
function play(s, o = {}, limit = LIM) {
  while (!s.over && s.time < limit) {
    auto(s, o); o.each?.(s); R.step(s, F);
    if (s.stuck && !o.patient?.(s)) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (!g.length || s.did.freed > 2) break; s.did.freed = (s.did.freed || 0) + 1; for (const b of g) R.release(s, b); }
  }
  return s;
}
const when = {
  glide: (b) => b.state === 'walk' && !b.glide && b.y > 386 && b.y < 404 && b.x > 150 && b.x < lip,
  guard: (b) => onRun(b) && b.dir > 0 && b.x >= lip - 40 && !b.glide,
  build: (b) => b.state === 'walk' && below(b) && b.dir < 0 && b.x <= bx && b.x > bx - 40,
  tunnel: (b) => b.state === 'walk' && !b.aim && below(b) && b.y > 540 && b.dir < 0 && b.x < 250 && b.x > 154
};
// baseline times
const base = fresh(), at = {};
while (!base.over && base.time < LIM) {
  auto(base);
  for (const j of ['glide', 'guard', 'build', 'tunnel']) if (base.did[j] && at[j] === undefined) { at[j] = base.time; at[j + 'Who'] = base.lems.findIndex((l) => j === 'glide' ? l.glide : j === 'guard' ? l.state === 'guard' : j === 'build' ? l.state === 'build' : l.state === 'tunnel' || l.aim); }
  if (base.did.built && at.release === undefined && base.time > base.did.built + 0.5) at.release = base.time;
  R.step(base, F);
}
console.log('base', verdict(base), 't', base.time.toFixed(1), JSON.stringify(at, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v));
for (const job of ['glide', 'guard', 'build', 'tunnel', 'release']) {
  const out = [];
  for (const D of [1, 2, 5, 10, 20, 40, 60]) {
    const s = fresh(), due = at[job] + D; let got = null;
    const o = job === 'glide' ? {g: null} : job === 'guard' ? {k: null} : job === 'build' ? {bx: null} : job === 'tunnel' ? {tn: false} : {hold: true};
    // auto() only tunnels and releases after its own build: keep that true when the build is ours
    o.each = (q) => {
      if (got !== null || q.time < due - 1e-6) return;
      if (job === 'release') { if (!q.did.built) return; for (const b of q.lems) if (b.alive && b.state === 'guard' && R.release(q, b)) got = {id: b.id, x: Math.round(b.x), t: +q.time.toFixed(1)}; return; }
      for (const b of q.lems) if (b.alive && when[job](b)) { const x = Math.round(b.x); if (R.give(q, b, job)) { q.did[job] = true; got = {id: b.id, x, t: +q.time.toFixed(1)}; break; } }
    };
    o.patient = () => got === null && s.time < due + 60;
    play(s, o, LIM);
    out.push(`+${D}s: ${got ? '#' + got.id + ' x ' + got.x + ' t ' + got.t : 'never given'} -> ${verdict(s)}, end t ${s.time.toFixed(0)}`);
  }
  console.log(job + '\n  ' + out.join('\n  '));
}
// early release
const s = fresh(), rows = []; let next = null;
while (!s.over && !s.did?.built && s.time < LIM) {
  auto(s, {hold: true});
  if (s.did.guard) {
    next ??= s.time;
    if (s.time >= next - 1e-6 && !s.did.built) {
      const c = clone(s); const g = c.lems.find((b) => b.alive && b.state === 'guard');
      if (g && R.release(c, g)) { play(c, {hold: true}, LIM); rows.push({d: Math.round(next - at.guard), t: +s.time.toFixed(1), lost: c.lost, home: c.home, v: verdict(c)}); }
      next += 1;
    }
  }
  R.step(s, F);
}
console.log('early release (s after tap: lost/home)\n ', rows.map((r) => `${r.d}:${r.lost}/${r.home}${r.v.includes('stuck') ? 's' : ''}`).join(' '));
console.log('  stair finished at t', s.did.built?.toFixed(1), 'guard tap at', at.guard.toFixed(1));
