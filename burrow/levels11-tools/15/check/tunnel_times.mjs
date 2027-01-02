// The Tunnel at every possible moment: each Dig place on the patch (first back digs), each frame from the Dig on for 14 s, each lemming that can take it.
// node tunnel_times.mjs [x1=345] [xstep=2] [framestep=2]
import {fresh, clone, drop, run, tap, walks, R, sum, where, P} from './lib.mjs';
import {finish, lead} from './grid_c.mjs';
const X1 = +(process.argv[2] ?? 345), xs = +(process.argv[3] ?? 2), fs_ = +(process.argv[4] ?? 2), K = +(process.argv[5] ?? 1), dt = 1 / 60;      // K: which one back digs
const s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= X1); tap(s, 0, 'build');
const isBack = (b) => walks(b, 330, 3) && b.dir < 0 && b.x <= 136 && b.x >= 96;
const passed = new Set(); run(s, (s) => { for (const b of s.lems) if (isBack(b)) passed.add(b.id); if (s.counts.build > 0) { const g = lead(s, P.xb); if (g) tap(s, g.id, 'build'); } return passed.size >= K; });
const who = [...passed][K - 1]; let next = 136;
const all = {};
while (s.lems[who].state === 'walk' && s.lems[who].x >= 96) {
  if (s.lems[who].x <= next) {
    next -= xs; const a = clone(s), x2 = a.lems[who].x; tap(a, who, 'dig'); const t0 = a.time; let end = null, f = 0; const rows = [];
    while (a.time < t0 + 14) {
      R.step(a, dt); f++;
      if (a.counts.build > 0) { const g = lead(a, P.xb); if (g) tap(a, g.id, 'build'); }
      if (end === null && a.log.some((l) => l.type === 'digStopped')) end = a.time;
      if (f % fs_ && !(end !== null && a.time - end < 0.1)) continue;
      const depth = Math.round(a.lems[who].y - 330);
      for (const b of a.lems) {
        if (b.state !== 'walk' || b.x < 60 || b.x > 150 || b.y > 400) continue;
        const c = clone(a); const ok = tap(c, b.id, 'tunnel');
        if (!ok) { rows.push({t: a.time - t0, id: b.id, dir: b.dir, y: b.y, res: 'refused ' + c.refusal.code}); drop(c); continue; }
        finish(c, {tmax: 200}); rows.push({t: a.time - t0, e: end === null ? null : a.time - end, id: b.id, dir: b.dir, x: b.x, y: b.y, depth, res: c.home, back: c.counts.tunnel, at: where(c)}); drop(c);
      }
    }
    // summary per dig place
    const S = {}; for (const r of rows) { const ph = r.e === null || r.e === undefined ? (r.e === null ? 'while digging' : 'refused') : 'after'; const k = typeof r.res === 'string' ? `${r.dir > 0 ? '>' : '<'} ${r.res}` : `${ph} ${r.dir > 0 ? '>' : '<'} home ${r.res}${r.back ? ' (given back)' : ''}`; (S[k] ??= []).push(r); }
    console.log(`dig tap at x ${x2.toFixed(1)}: done after ${(end - t0).toFixed(2)} s, pit floor ${a.lems[who].y}`);
    for (const k of Object.keys(S).sort()) { const L = S[k]; console.log('    ', k.padEnd(34), String(L.length).padStart(4), ` t ${Math.min(...L.map((r) => r.t)).toFixed(2)}..${Math.max(...L.map((r) => r.t)).toFixed(2)} s after the Dig; y ${Math.min(...L.map((r) => r.y)).toFixed(0)}..${Math.max(...L.map((r) => r.y)).toFixed(0)}`, k.includes('home') && !k.includes('home 10') ? ' e.g. ' + L[0].at : ''); }
    drop(a);
  }
  if (s.counts.build > 0) { const g = lead(s, P.xb); if (g) tap(s, g.id, 'build'); }
  R.step(s, dt);
}
