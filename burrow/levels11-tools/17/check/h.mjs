// checker's own harness (independent of the builder's tools)
import fs from 'node:fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
export {R};
export const DIR = process.env.LEVEL_DIR || '/home/claude/work/critter/levels/under-the-pond/';
export const level = JSON.parse(fs.readFileSync(DIR + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(DIR + 'mask.bin'));
export const DT = 1 / 30;
export function game(log) {
  const s = R.createGame(level, cells, () => {});
  hook(s, log); return s;
}
export function hook(s, log) {
  s.ev = s.ev || [];
  s.emit = (type, d) => {
    if (type === 'lost') s.ev.push(['lost', +s.time.toFixed(2), +d.x.toFixed(1), +d.y.toFixed(1), d.how]);
    else if (type === 'landed') s.ev.push(['landed', +s.time.toFixed(2), d.lem.id, +d.lem.x.toFixed(1), +d.lem.y.toFixed(1), +d.drop.toFixed(0)]);
    else if (type === 'digStopped') s.ev.push(['digStopped', +s.time.toFixed(2), d.lem.id, +d.lem.x.toFixed(1), +d.lem.y.toFixed(1), d.why]);
    else if (type === 'stuck' || type === 'guardsOnly' || type === 'hopeless' || type === 'passed') s.ev.push([type, +s.time.toFixed(2)]);
    if (log) log(type, d, s);
  };
}
export function clone(s) {
  const {emit, random, level: lv, ...rest} = s;
  const c = structuredClone(rest);
  c.level = lv; c.random = R.createRandom(lv.seed ?? 1);
  hook(c); return c;
}
export const out = (s) => s.lems.filter((b) => b.alive && b.state !== 'dead');
export const walkers = (s) => s.lems.filter((b) => b.alive && b.state === 'walk');
// run until cond(s) or `max` seconds of game time more; returns true if cond came
export function until(s, cond, max = 60, dt = DT) {
  const t0 = s.time;
  while (!s.over && s.time - t0 < max) { if (cond(s)) return true; R.step(s, dt); }
  return !!cond(s);
}
export const res = (s) => ({t: +s.time.toFixed(1), home: s.home, lost: s.lost, out: out(s).length, stuck: s.stuck, over: s.over, counts: Object.fromEntries(Object.entries(s.counts).filter(([, v]) => v > 0)), say: s.say});
export const pos = (s) => out(s).map((b) => `${b.id}${b.state === 'walk' ? (b.dir > 0 ? '>' : '<') : ':' + b.state + (b.dir > 0 ? '>' : '<')}${b.x.toFixed(0)},${b.y.toFixed(0)}`).join('  ');
export function solidAt(x, y) { return cells[Math.floor(y) * level.size.w + Math.floor(x)]; }
