import * as R from '/home/claude/work/critter/engine/rules.js';
export {R};
export const DT = 1 / 60;
// taps: list of {job|release, when(b, s), after?: index, max?}; each given once, retried while refused
export function play({level, cells}, taps, {limit = 300, dt = DT, log = false, stopStuck = true} = {}) {
  const ev = [], s = R.createGame(level, cells, (t, d) => { if (t === 'landed' && log) ev.push(['land', +s.time.toFixed(2), d.lem.id, +d.lem.x.toFixed(2), Math.round(d.drop)]); if (t === 'lost') ev.push(['lost', d.how, Math.round(d.x), Math.round(d.y)]); });
  const done = taps.map(() => null); let released = false;
  while (!s.over && s.time < limit) {
    for (let i = 0; i < taps.length; i++) {
      const a = taps[i];
      if (done[i] || (a.after ?? []).some((k) => !done[k])) continue;
      const b = s.lems.find((l) => l.alive && (a.release ? l.state === 'guard' : true) && a.when(l, s, done));
      if (!b) continue;
      const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
      if (ok) done[i] = {t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y)}; else a.refused = s.refusal.text;
    }
    R.step(s, dt);
    if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    if (stopStuck && s.stuck) break;
  }
  return {home: s.home, lost: s.lost, t: +s.time.toFixed(1), stuck: s.stuck, done, ev, s};
}
