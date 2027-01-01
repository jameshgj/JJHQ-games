// lib.mjs: helpers for measuring Level 18. Reads the live level (or LEVEL_DIR). FT: seconds a frame (1/30, or FPS=...).
import fs from 'node:fs';
export const R = await import('/home/claude/work/critter/engine/rules.js');
export const DIR = process.env.LEVEL_DIR || '/home/claude/work/critter/levels/both-sides';
export const level = JSON.parse(fs.readFileSync(DIR + '/level.json'));
export const cells = new Uint8Array(fs.readFileSync(DIR + '/mask.bin'));
export const FT = 1 / (+process.env.FPS || 30);
export const T = level.spawn.y, F = T + 177, B = level.door.y, A = B + 8, L = 157, RL = 422, S = level.spawn.x;
export const walks = (b) => b.alive && b.state === 'walk' && !b.aim;
export const at = (b, y) => walks(b) && Math.abs(b.y - y) < 8;
// play(acts, {end, log}): acts: [{job|release: true, when(b, s, n)}...], each used once, in any order, as soon as it can be;
// an act may have `after: [indexes]`. Returns {s, home, lost, deaths, acts: [{t, id, x, y, dir, ok, why}]}
export function play(acts, {end = 240, log = false, stopStuck = true} = {}) {
  const s = R.createGame(level, cells), deaths = [], done = acts.map(() => null);
  s.emit = (type, d) => { if (type === 'lost') deaths.push({t: +s.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); };
  while (!s.over && s.time < end) {
    acts.forEach((a, i) => {
      if (done[i] || (a.after || []).some((k) => !done[k])) return;
      const b = s.lems.find((l) => l.alive && l.state !== 'dead' && (!a.release || l.state === 'guard') && a.when(l, s, done));
      if (!b) return;
      const from = {t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y), dir: b.dir, job: a.release ? 'release' : a.job};
      const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
      if (ok || !a.retry) done[i] = {...from, ok, why: ok ? null : s.refusal.text};
      if (log && done[i]) console.log('  ' + JSON.stringify(done[i]));
    });
    R.step(s, FT);
    if (stopStuck && s.stuck) break;
  }
  const out = s.lems.filter((b) => b.alive && b.state !== 'dead').length + level.total - s.spawned;
  return {s, home: s.home, lost: s.lost, out, deaths, acts: done, stuck: s.stuck, time: +s.time.toFixed(2)};
}
