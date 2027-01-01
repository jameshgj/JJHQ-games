// Small helpers for measuring Level 19. LEVEL_DIR may name another level folder.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
export const ROOT = process.env.GAME || '/home/claude/work/critter';
export const R = await import(pathToFileURL(ROOT + '/engine/rules.js').href);
export const DIR = process.env.LEVEL_DIR || ROOT + '/levels/long-winter';
export const level = JSON.parse(fs.readFileSync(DIR + '/level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(DIR + '/mask.bin'));
export const demo = (await import(pathToFileURL(DIR + '/demo.js').href)).default;
export const F = 1 / 30;
// Plays the demo with some taps left out (skip), others put in by `extra(s, info)` (called before every frame). Guards are
// released when only guards are left. `patient`: the game's "stuck" is noted, and play goes on. Ends when over, hopeless (unless toEnd), stuck for good, or at `end` seconds.
export function play({skip = [], extra = null, end = 400, script = demo, toEnd = false, patient = false, dt = F, log = null, lv = level, keep = false} = {}) {
  const s = R.createGame(lv, cells);
  const info = {deaths: [], given: [], refused: [], sent: new Set(), stuckAt: null, t0: null, maxFall: 0};
  s.emit = (type, d) => {
    if (type === 'lost') { info.deaths.push({t: +s.time.toFixed(2), how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); log?.('lost', d.how, Math.round(d.x), Math.round(d.y)); }
    if (type === 'spawn' && info.t0 === null) info.t0 = s.time;
    if (type === 'landed') info.maxFall = Math.max(info.maxFall, d.drop);
  };
  const tell = (k, b, ok) => log?.(k, '#' + b.id, b.x.toFixed(1), b.y.toFixed(1), b.dir > 0 ? 'R' : 'L', ok ? '' : 'REFUSED ' + s.refusal?.text);
  info.tell = tell;
  while (!s.over && s.time < end && (toEnd || !s.hopeless)) {
    if (extra) extra(s, info);
    script.forEach((a, i) => {
      if (info.sent.has(a.key) || skip.includes(a.key)) return;
      const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s));
      if (!b) return;
      const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
      if (ok) { info.sent.add(a.key); info.given.push({key: a.key, id: b.id, x: +b.x.toFixed(1), y: +b.y.toFixed(1), t: +s.time.toFixed(2)}); tell(a.key, b, true); }
      else info.refused.push(a.key);
    });
    if (s.guardsOnly && !keep) for (const b of s.lems) if (b.alive && b.state === 'guard') { R.release(s, b); tell('release (only guards)', b, true); }
    R.step(s, dt);
    if (s.stuck && patient) info.stuckAt ??= +s.time.toFixed(1);
    else if (s.stuck) {
      const g = s.lems.filter((b) => b.alive && b.state === 'guard');
      info.stuckAt ??= +s.time.toFixed(1);
      if (!g.length || keep) break;
      for (const b of g) { R.release(s, b); tell('release (stuck)', b, true); }
    }
  }
  return {s, info, home: s.home, lost: s.lost, time: +s.time.toFixed(2)};
}
// Gives `job` once, to the first lemming for which cond(b, s) holds. rec gets {ok, x, y, t, id, why}.
export function once(job, cond, rec = {}, log = null) {
  return (s) => {
    if (rec.t !== undefined) return;
    const b = s.lems.find((l) => l.alive && cond(l, s));
    if (!b) return;
    Object.assign(rec, {x: +b.x.toFixed(1), y: +b.y.toFixed(1), t: +s.time.toFixed(2), id: b.id, dir: b.dir});
    rec.ok = job === 'release' ? R.release(s, b) : R.give(s, b, job);
    rec.why = rec.ok ? null : s.refusal.text;
    log?.(job, '#' + b.id, rec.x, rec.y, b.dir > 0 ? 'R' : 'L', rec.ok ? '' : 'REFUSED ' + rec.why);
  };
}
export const all = (...fs_) => (s, info) => fs_.forEach((f) => f(s, info));
// equal neighbours put together: rows of {x, v, t}
export function merge(rows, gap = 3) {
  const out = [];
  for (const r of rows) {
    const l = out[out.length - 1];
    if (l && l.v === r.v && Math.abs(r.x - l.x1) <= gap) { l.x1 = r.x; l.t1 = r.t; l.n++; } else out.push({v: r.v, x0: r.x, x1: r.x, t0: r.t, t1: r.t, n: 1});
  }
  return out.map((o) => `x ${o.x0}..${o.x1} (t ${o.t0}..${o.t1}, ${o.n}): ${o.v}`);
}
