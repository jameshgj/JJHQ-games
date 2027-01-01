// helpers for the a-to-e measurements. dir = a level folder (level.json, mask.bin, demo.js)
import fs from 'node:fs';
export const R = await import('/home/claude/work/critter/engine/rules.js');
export async function load(dir) {
  const level = JSON.parse(fs.readFileSync(dir + '/level.json'));
  const cells = new Uint8Array(fs.readFileSync(dir + '/mask.bin'));
  const script = (await import(dir + '/demo.js?' + Math.random())).default;
  return {level, cells, script, dir};
}
export const F = 1 / 30;
// opts: skip: demo keys not used; extra(s, info): called every frame; end: time limit
export function play(L, {skip = [], extra = null, end = 300, autoRelease = true, until = null} = {}) {
  const {level, cells, script} = L;
  const s = R.createGame(level, cells);
  const info = {deaths: [], turns: [], turned: new Set(), t0: null};
  s.emit = (type, d) => {
    if (type === 'lost') info.deaths.push({t: s.time, how: d.how, x: Math.round(d.x), y: Math.round(d.y)});
    if (type === 'spawn' && info.t0 === null) info.t0 = s.time;
  };
  const sent = new Set();
  while (!s.over && s.time < end) {
    if (extra) extra(s, info);
    script.forEach((a, i) => {
      if (sent.has(i) || skip.includes(a.key)) return;
      const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s));
      if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) sent.add(i);
    });
    if (autoRelease && s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    const dirs = new Map(s.lems.map((b) => [b.id, b.dir]));
    R.step(s, F);
    for (const b of s.lems) if (b.alive && dirs.get(b.id) > 0 && b.dir < 0 && !info.turned.has(b.id) && Math.abs(b.y - level.spawn.y) < 60) {
      info.turned.add(b.id);
      info.turns.push({id: b.id, t: s.time, x: b.x, y: b.y});
    }
    if (until && until(s, info)) break;
    if (s.stuck) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (!g.length) break; for (const b of g) R.release(s, b); }
  }
  return {s, info, sent};
}
// give a Guard to the k-th lemming coming back (1-based), when its x is <= gx (walking left)
export function guardNth(k, gx, rec) {
  let done = false;
  return (s, info) => {
    if (done || info.turns.length < k) return;
    const b = s.lems.find((l) => l.id === info.turns[k - 1].id);
    if (!b || !b.alive || b.state !== 'walk' || b.dir > 0) return;
    if (b.x <= gx) {
      const x = b.x, y = b.y, t = s.time;
      const ok = R.give(s, b, 'guard');
      done = true;
      if (rec) Object.assign(rec, {ok, x, y, t, why: ok ? null : s.refusal.text});
    }
  };
}
