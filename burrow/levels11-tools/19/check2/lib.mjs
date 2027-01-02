// The checker's own harness. play(taps, opts) plays a list of taps on the real rules and logs what happens.
// A tap: {t: seconds (not before), id, job | release:true, x: [lo,hi], y: [lo,hi], dir: 1|-1, state, when: (b, s) => bool}
//   given at the first step at or after t when lemming `id` (or, without id, the first that fits) fits all that is asked.
import fs from 'node:fs';
import {createGame, step, give, release, REFUSAL} from '/home/claude/work/critter/engine/rules.js';
export {createGame, step, give, release};
const DIR = process.env.LEVELDIR || '/home/claude/work/critter/levels/long-winter/';
export const level = JSON.parse(fs.readFileSync(DIR + 'level.json'));
export const mask = new Uint8Array(fs.readFileSync(DIR + 'mask.bin'));
export const W = level.size.w, H = level.size.h;
export const fits = (b, s, p) => b.alive && b.state !== 'dead' && (p.id === undefined || b.id === p.id) && (!p.x || (b.x >= p.x[0] && b.x <= p.x[1])) &&
  (!p.y || (b.y >= p.y[0] && b.y <= p.y[1])) && (!p.dir || b.dir === p.dir) && (!p.state || b.state === p.state) && (!p.when || p.when(b, s));
export function play(taps, {fps = 30, max = 240, log = false, jobs, watch, every = 0, onStep} = {}) {
  const lv = jobs ? {...level, jobs: {...level.jobs, ...jobs}} : level, ev = [];
  const out = (m) => { ev.push(m); if (log) console.log(m); };
  let s;
  const T = () => s.time.toFixed(2).padStart(6);
  s = createGame(lv, mask, (type, d) => {
    if (type === 'landed' && d.drop > 30) out(`${T()} #${d.lem.id} lands at ${d.lem.x.toFixed(1)},${d.lem.y} after ${d.drop.toFixed(0)}${d.lem.glide ? ' (glide)' : ''}`);
    if (type === 'lost') out(`${T()} LOST at ${d.x.toFixed(1)},${d.y.toFixed(0)} ${d.how}`);
    if (type === 'digStopped') out(`${T()} #${d.lem.id} dig stopped (${d.why}) at ${d.lem.x.toFixed(1)},${d.lem.y}`);
    if (['stuck', 'passed', 'guardsOnly', 'hopeless', 'over'].includes(type)) out(`${T()} ${type.toUpperCase()} home ${s.home} lost ${s.lost}`);
  });
  const todo = taps.map((p) => ({...p})), dt = 1 / fps;
  let lastHome = 0, next = 0, stuckAt = null;
  while (!s.over && s.time < max) {
    for (const p of todo) {
      if (p.done || s.time < (p.t ?? 0) || (p.after !== undefined && !todo[p.after].done)) continue;
      const b = s.lems.find((q) => fits(q, s, p));
      if (!b) { if (p.until && s.time > p.until) { p.done = 'never'; out(`${T()} tap ${p.job} never fitted`); } continue; }
      const ok = p.release ? release(s, b) : give(s, b, p.job);
      if (ok || !p.retry) { p.done = ok ? 'ok' : 'no'; p.at = s.time;
        out(`${T()} TAP ${p.release ? 'RELEASE' : p.job} #${b.id} at ${b.x.toFixed(1)},${b.y.toFixed(1)} ${b.dir > 0 ? '>' : '<'} ${ok ? (b.aim ? 'taken, walks to ' + b.aim.x.toFixed(1) : 'taken') : 'REFUSED: ' + s.refusal.text}`); }
    }
    step(s, dt);
    if (s.home !== lastHome) { out(`${T()} home ${s.home}`); lastHome = s.home; }
    if (s.stuck && stuckAt === null) stuckAt = s.time;
    if (every && s.time >= next) { next += every; console.log(T(), s.lems.filter((b) => b.alive).map((b) => `${b.id}${b.state[0]}${b.dir > 0 ? '>' : '<'}${b.x.toFixed(0)},${b.y.toFixed(0)}`).join(' ')); }
    if (onStep) onStep(s);
    if (s.stuck && s.time - stuckAt > 2 && !todo.some((p) => !p.done)) break;
  }
  const end = {home: s.home, lost: s.lost, out: s.lems.filter((b) => b.alive).length, time: +s.time.toFixed(1), over: s.over, stuck: s.stuck,
    left: s.lems.filter((b) => b.alive).map((b) => `${b.id}${b.state[0]}@${b.x.toFixed(0)},${b.y.toFixed(0)}`).join(' '), taps: todo, ev, s};
  if (log) console.log(`END t ${end.time} home ${end.home} lost ${end.lost} still out ${end.out}${end.stuck ? ' STUCK' : ''} ${end.left}`);
  return end;
}
