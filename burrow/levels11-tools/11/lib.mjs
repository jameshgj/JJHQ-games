// Small harness: play break-the-fall with taps given by conditions. Each tap is used once, in any order.
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
const d = C + 'levels/break-the-fall/';
export const level = JSON.parse(fs.readFileSync(d + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
export const demo = (await import(d + 'demo.js')).default;
export const top = (b) => b.state === 'walk' && b.y < 384;
export const SL = demo.find((a) => a.key === 'slant').when;          // leftward 250-266 or rightward 100-116
export const ALLDOWN = demo.find((a) => a.release);
// autoRelease: the guard is sent on by the demo's own rule, or when only guards are left
export function play(taps, {limit = 250, autoRelease = true, watch} = {}) {
  const s = R.createGame(level, cells);
  const deaths = [], log = [];
  s.emit = (t, e) => { if (t === 'lost') deaths.push({t: +s.time.toFixed(2), x: Math.round(e.x), y: Math.round(e.y), how: e.how}); };
  s.script = {};
  const done = new Set();
  let stuckAt = null;
  while (!s.over && s.time < limit) {
    for (const [i, a] of taps.entries()) {
      if (done.has(i)) continue;
      const b = s.lems.find((l) => l.alive && l.state !== 'dead' && a.when(l, s));
      if (!b) continue;
      const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
      log.push({i, job: a.job || 'release', t: +s.time.toFixed(2), id: b.id, x: Math.round(b.x), y: Math.round(b.y), dir: b.dir, ok, code: ok ? '' : s.refusal.code});
      done.add(i);
    }
    if (autoRelease && (s.guardsOnly || (s.counts.slant < 2 && ALLDOWN.when(null, s))))
      for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    R.step(s, 1 / 30);
    watch?.(s);
    if (s.stuck) { stuckAt ??= s.time; break; }
  }
  return {home: s.home, lost: s.lost, deaths, log, time: +s.time.toFixed(2), stuck: !!stuckAt, s};
}
export const walkerAt = (x, dir, extra) => (b) => top(b) && b.dir === dir && (dir > 0 ? b.x >= x && b.x < x + 5 : b.x <= x && b.x > x - 5) && (!extra || extra(b));
