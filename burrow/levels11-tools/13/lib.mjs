// Shared by the scripts for Level 13: load the level, play it with a list of taps, say what came of it.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
export const ROOT = process.env.CRITTER || '/home/claude/work/critter';
export const R = await import(pathToFileURL(path.join(ROOT, 'engine/rules.js')).href);
const dir = process.env.LEVEL_DIR || path.join(ROOT, 'levels/step-by-step');
export const level = JSON.parse(fs.readFileSync(path.join(dir, 'level.json'), 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(path.join(dir, 'mask.bin')));
export const F = level.spawn.y;
export const up = (b) => F - b.y;                                   // height above the floor
// taps: [{job | release, when(b, s), after?}] each used once, in order of the list but only when those named in `after` are done
export function play(taps, {limit = 240, dt = 1 / 30, sendGuards = true, watch = null} = {}) {
  const s = R.createGame(level, cells), log = [], done = new Set(), deaths = [];
  s.emit = (type, d) => { if (type === 'lost') deaths.push({how: d.how, x: Math.round(d.x), t: +s.time.toFixed(2)}); };
  let over = null;
  while (!s.over && s.time < limit) {
    taps.forEach((a, k) => {
      if (done.has(k) || (a.after ?? (k ? [k - 1] : [])).some((j) => !done.has(j))) return;
      const b = s.lems.find((l) => l.alive && (a.release ? l.state === 'guard' : l.state === 'walk' && !l.aim) && a.when(l, s));
      if (!b) return;
      const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
      log.push({k, job: a.job || 'release', id: b.id, x: +b.x.toFixed(1), up: +up(b).toFixed(1), dir: b.dir, t: +s.time.toFixed(2), ok: ok ? 1 : s.refusal.text});
      done.add(k);
    });
    if (sendGuards && s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    R.step(s, dt);
    if (watch) watch(s);
    // stuck: the page's card says "No way on from here." A guard is NOT sent walking then: it would only open the drop
    if (s.stuck) { over = 'stuck'; break; }
  }
  return {home: s.home, lost: s.lost, time: +s.time.toFixed(1), end: s.over ? 'over' : over || 'time', log, deaths, left: {...s.counts}};
}
// the taps of the plan: a Guard on lemming g when it is at gx, a Build on the first one going left at or past x1, and so on
export const guard = (gx, id = 0) => ({job: 'guard', when: (b) => b.id === id && b.dir > 0 && b.x >= gx});
export const first = (x1) => ({job: 'build', when: (b) => b.dir < 0 && b.x <= x1 && b.x > x1 - 2.5 && up(b) < 2});
export const next = (x2, min = 3) => ({job: 'build', when: (b, s) => b.dir < 0 && b.x <= x2 && b.x > x2 - 2.5 && up(b) >= min && !s.lems.some((l) => l.state === 'build')});
