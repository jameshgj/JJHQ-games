// shared by the step-3 tests: the built level, and play() with the same meaning as proto/lib.mjs but returning every Tunnel begun
import fs from 'node:fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
export {R};
const d = '/home/claude/work/critter/levels/over-the-ice/';
export const L = {level: JSON.parse(fs.readFileSync(d + 'level.json')), cells: new Uint8Array(fs.readFileSync(d + 'mask.bin'))};
export let maxFall = 0, deaths = 0;
export function play(taps, {limit = 240, wins = null} = {}) {
  const s = R.createGame(L.level, L.cells, (t, x) => { if (t === 'landed') maxFall = Math.max(maxFall, x.drop); if (t === 'lost') deaths++; });
  const done = taps.map(() => null); let last = 0;
  while (!s.over && !s.hopeless && s.time < limit) {
    for (let i = 0; i < taps.length; i++) {
      const a = taps[i];
      if (done[i] || (a.after ?? []).some((k) => !done[k])) continue;
      const b = s.lems.find((l) => l.alive && (a.release ? l.state === 'guard' : true) && a.when(l, s, done));
      if (!b) continue;
      if (a.release ? R.release(s, b) : R.give(s, b, a.job)) { done[i] = {t: s.time, id: b.id, x: b.x, y: b.y}; last = s.time; }
    }
    R.step(s, 1 / 60);
    if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    if (s.stuck && s.time - last > 40) break;
  }
  return {home: s.home, done, s};
}
// ---- the pieces of a way home
export const walk = (b) => b.state === 'walk' && !b.aim;
export const noB = (s) => !s.lems.some((l) => l.alive && l.state === 'build');
export const inRoom = (b) => b.y > 296 && b.y <= 400.5 && b.x > 217 && b.x < 356;
export const onRidge = (b) => walk(b) && Math.abs(b.y - 407) < 2 && b.x < 156 && b.x > 66;
export const inPit = (b) => walk(b) && b.y > 453 && b.y <= 467.5 && b.x < 66;
export const B1 = (x = 340, dir = -1, after = []) => ({job: 'build', after, when: (b, s) => noB(s) && walk(b) && b.dir === dir && inRoom(b) && (dir < 0 ? b.x <= x && b.x > x - 1 : b.x >= x && b.x < x + 1)});
export const T1 = (after) => ({job: 'tunnel', after, when: (b, s) => walk(b) && b.dir < 0 && b.y < 398 && b.x < 352 && b.x > 184 && noB(s)});
export const G = (after, x = 115, k = 1) => { const seen = new Set(); return {job: 'guard', after, when: (b, s) => { for (const l of s.lems) if (onRidge(l) && l.dir < 0 && l.x <= x) seen.add(l.id); return onRidge(b) && b.dir < 0 && b.x <= x && [...seen][k - 1] === b.id; }}; };
// everybody still out (but a guard) is down in the pit or beyond; then a stair from its left part and a tunnel from it
const gathered = (s) => s.spawned >= 10 && s.lems.every((l) => !l.alive || l.state === 'guard' || (l.y > 453 && l.x < 66) || l.y > 500);
export const rescue = (after, n = after.length) => [
  {job: 'build', after, when: (b, s) => inPit(b) && b.dir > 0 && b.x < 34 && noB(s) && gathered(s)},
  {job: 'tunnel', after: [n], when: (b, s) => inPit(b) && b.dir > 0 && noB(s)}];
export const rel = (g, delay) => ({release: true, after: [g], when: (b, s, d) => s.time > d[g].t + delay});
