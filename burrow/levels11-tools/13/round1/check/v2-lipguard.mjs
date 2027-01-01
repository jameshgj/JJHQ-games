// The wider hole again: are the Guard's windows and the good game still there? (lip 400 and 396)
import {play} from './lib.mjs';
const near = (x, lo, hi, w = 0.6) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir < 0 && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const back = {job: 'release', pick: (s) => (s.spawned === 10 && s.lems.filter((b) => b.alive && b.state !== 'guard').length === 0 ? s.lems.find((b) => b.alive && b.state === 'guard') : null)};
for (const lip of [400, 396]) for (let n = 0; n < 4; n++) {
  const out = [];
  for (let f = Math.ceil((0.6 + 1.2 * n) * 60) + 1; f < 700; f += 6) {
    let gx = null;
    const r = play([{job: 'guard', pick: (s) => { const b = s.lems[n]; if (!b || s.time < f / 60) return null; gx = b.x; return b; }},
      {job: 'build', pick: (s) => near(Math.min(250, gx - 12), 520, 520)(s)}, {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(Math.min(250, gx - 12) - 116, 400, 490)(s)}, back], {until: 130, lip});
    if (!r.given[0]?.ok) break;
    out.push({x: r.given[0].x, t: r.given[0].t, home: r.home, lost: r.lost});
  }
  const groups = []; for (const o of out) { const g = groups.at(-1); if (g && g.home === o.home && g.lost === o.lost) { g.x1 = o.x; g.t1 = o.t; g.n++; } else groups.push({...o, x1: o.x, t1: o.t, n: 1}); }
  console.log(`lip ${lip}, Guard on lemming ${n + 1}: ` + groups.map((g) => `x ${g.x}..${g.x1} (${g.t}..${g.t1} s): home ${g.home}, lost ${g.lost}`).join(' | '));
}
