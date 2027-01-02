// Round 2 kit: my own driver on the new heights. F trough 510, rim 494, step 556, pit 618, hall 610, ledge 538.
import {R, level, fresh, clone} from './lib.mjs';
export {R, level, fresh, clone}; export {cells} from './lib.mjs';
export const top = (b) => b.y === 330 && b.state === 'walk', W = (b) => b.state === 'walk';
export const alive = (s) => s.lems.filter((b) => b.alive && b.state !== 'dead'), onTop = (s) => alive(s).filter((b) => b.y <= 331);
export const slope = (b) => b.glide && W(b) && b.y > 420 && b.y <= 510 && b.x < 158;
export const built = (s) => s.counts.build === 0 && !s.lems.some((b) => b.state === 'build');
export const edge = (d) => Math.floor(d.x) === 156 && d.y > 500 && d.y <= 510 ? 'L' : Math.floor(d.x) === 422 && d.y > 518 && d.y <= 538 ? 'R' : 'ODD';
// taps: [{job|release, when(b,s), at, k, again}] each once; `again`: keep trying until taken. on(type,d,s)
export function run(taps, {dt = 1 / 60, until = 220, on = null, hook = null, s = null, stop = null} = {}) {
  const died = [], T = []; let st; const emit = (t, d) => { if (t === 'lost') died.push({t: +st.time.toFixed(1), x: d.x, y: d.y, w: edge(d)}); on?.(t, d, st); };
  st = s ? clone(s, emit) : fresh(emit); const used = new Set();
  while (!st.over && st.time < until && !(stop && stop(st))) {
    for (const e of taps) { if (used.has(e) || (e.at !== undefined && st.time < e.at) || (e.after && !used.has(e.after))) continue;
      const b = st.lems.find((x) => x.alive && x.state !== 'dead' && (!e.release || x.state === 'guard') && e.when(x, st)); if (!b) continue;
      const w = {k: e.k ?? e.job ?? 'release', id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y), t: +st.time.toFixed(1), dir: b.dir};
      w.ok = e.release ? R.release(st, b) : R.give(st, b, e.job); if (!w.ok) w.why = st.refusal.code; if (w.ok || !e.again) used.add(e); if (w.ok || T.at(-1)?.why !== w.why) T.push(w); }
    hook?.(st); R.step(st, dt); }
  return {s: st, home: st.home, lost: st.lost, out: alive(st).length, died, T, t: +st.time.toFixed(0), sum: `${st.home}h/${st.lost}L/${alive(st).length}out`};
}
// the plan as single taps, each of which a test may replace
export const plan = () => { const p = {
  g1: {k: 'glideR', job: 'glide', when: (b) => b.id === 0 && top(b) && b.x > 300}, gR: {k: 'guardR', job: 'guard', when: (b) => b.id === 1 && top(b) && b.x > 400},
  g2: {k: 'glideL', job: 'glide', when: (b) => b.id === 2 && top(b) && b.dir < 0 && b.x < 230}, gL: {k: 'guardL', job: 'guard', when: (b) => b.id === 3 && top(b) && b.dir < 0 && b.x < 190},
  tun: {k: 'tunnel', job: 'tunnel', when: (b) => b.glide && W(b) && b.y === 610 && b.dir < 0 && b.x < 400 && b.x > 244}, bld: {k: 'build', job: 'build', when: (b) => slope(b) && b.y < 508 && b.dir > 0 && b.x > 100},
  r1: {k: 'sendL', release: true, when: (b, s) => b.x < 240 && built(s)}, r2: {k: 'sendR', release: true, when: (b, s) => b.x > 240 && s.spawned === 10 && built(s) && onTop(s).every((l) => l.state === 'guard')}}; return p; };
export const go = (ch = {}, o) => run(Object.values({...plan(), ...ch}).flat().filter(Boolean), o);
export const show = (r) => r.T.map((w) => `${w.k}#${w.id}@${w.x}${w.y !== 330 ? ',' + w.y : ''} ${w.t}s${w.ok ? '' : ' REFUSED ' + w.why}`).join(' | ');
