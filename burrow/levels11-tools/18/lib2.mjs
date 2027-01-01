// lib2.mjs: like lib.mjs, plus copying a running game (to branch from it) and the demo's taps written as acts.
import {R, level, cells, T, F, A, B, L, RL, S, FT, walks, at} from './lib.mjs';
export * from './lib.mjs';
export function clone(s) {
  const g = s.grid;
  return {...s, grid: {...g, solid: g.solid.slice(), wood: g.wood.slice(), stair: g.stair.slice(), dug: g.dug.slice()},
    lems: s.lems.map((b) => ({...b, aim: b.aim && {...b.aim}})), counts: {...s.counts}, seen: new Set(s.seen)};
}
export const stands = (s) => {
  if (s.lems.some((l) => l.alive && l.state === 'build')) return false;
  for (let y = F - 130; y < F; y++) if (s.grid.stair[y * 480 + L - 1]) return true;
  return false;
};
export const G1 = {key: 'glide1', job: 'glide', when: (b) => at(b, T) && b.dir > 0 && b.x >= 250};
export const Gd1 = {key: 'guard1', job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= 300};
export const G2 = {key: 'glide2', job: 'glide', when: (b) => at(b, T) && b.dir < 0 && b.x < 240};
export const Gd2 = {key: 'guard2', job: 'guard', when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x < 215 && s.lems.some((l) => l.alive && l.glide && l.dir < 0 && l.x < b.x - 2 && l.x < 240)};
export const Tn = {key: 'tunnel', job: 'tunnel', when: (b) => at(b, B) && b.dir < 0 && b.x < 396};
export const Bd = {key: 'build', job: 'build', when: (b) => b.glide && walks(b) && b.dir > 0 && b.x >= 40 && b.x < 152 && b.y > T + 40 && b.y <= F};
export const Rel1 = {key: 'release1', release: true, when: (b, s) => b.x < 240 && stands(s)};
export const Rel2 = {key: 'release2', release: true, when: (b, s) => s.spawned >= 10 && s.lems.every((l) => l === b || !l.alive || l.y > T + 8)};
export const DEMO = [G1, Gd1, G2, Gd2, Tn, Bd, Rel1, Rel2];
// one frame: make the acts that are due (each once, refused or not), then step. done[i] marks them.
export function frame(s, acts, done, log) {
  for (let i = 0; i < acts.length; i++) {
    const a = acts[i];
    if (done[i] || (a.after && a.after.some((k) => !done[k]))) continue;
    const b = s.lems.find((l) => l.alive && l.state !== 'dead' && (!a.release || l.state === 'guard') && a.when(l, s, done));
    if (!b) continue;
    const from = {t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y), dir: b.dir, job: a.release ? 'release' : a.job};
    const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
    done[i] = {...from, ok, why: ok ? null : s.refusal.text};
    if (log) log.push(done[i]);
  }
  R.step(s, FT);
}
export function run(s, acts, done, {end = 240} = {}) {
  while (!s.over && s.time < end && !s.stuck) frame(s, acts, done);
  return {home: s.home, lost: s.lost, stuck: s.stuck, time: +s.time.toFixed(2)};
}
export const newGame = () => R.createGame(level, cells);
// merge a list of [x, value] into "x0..x1: value"
export function bands(list) {
  const m = [];
  for (const [x, v] of list) { const l = m.at(-1); if (l && l.v === v) l.x1 = x; else m.push({v, x0: x, x1: x}); }
  return m.map((e) => (e.x0 === e.x1 ? e.x0 : e.x0 + '..' + e.x1) + ': ' + e.v).join(' | ');
}
