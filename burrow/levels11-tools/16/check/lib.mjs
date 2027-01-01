// Checker's own harness for Level 16. Uses only the engine and the built level.
import {readFileSync} from 'fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
export {R};
const DIR = '/home/claude/work/critter/levels/over-the-ice/';
export const level = JSON.parse(readFileSync(DIR + 'level.json', 'utf8'));
export const cells = new Uint8Array(readFileSync(DIR + 'mask.bin'));
export const DT = 1 / 60;

// one game with everything worth knowing counted
export function newGame(log = null) {
  const info = {deaths: 0, maxDrop: 0, drops: [], events: [], given: [], refused: []};
  let state;
  const emit = (type, d) => {
    if (type === 'lost') info.deaths++;
    if (type === 'landed' && d.drop > info.maxDrop) info.maxDrop = d.drop;
    if (type === 'landed' && log) log(`${t(state)} #${d.lem.id} landed at x${d.lem.x.toFixed(1)} y${d.lem.y} (drop ${d.drop.toFixed(0)})`);
    if (type === 'digStopped' && log) log(`${t(state)} #${d.lem.id} dig stopped: ${d.why} at x${d.lem.x.toFixed(1)} y${d.lem.y}`);
    if (['stuck', 'hopeless', 'passed', 'guardsOnly', 'over'].includes(type)) { info.events.push([+state.time.toFixed(1), type]); if (log) log(`${t(state)} EVENT ${type}`); }
  };
  state = R.createGame(level, cells, emit, {});
  state.info = info; state.n = 0; state.replay = [];
  return state;
}
const t = (s) => s ? 't' + s.time.toFixed(1) : '';
export const clock = t;

export function act(state, id, what) {                 // what: a job key or 'release'; recorded for the replay
  const b = state.lems[id];
  const before = b && {x: +b.x.toFixed(1), y: b.y, dir: b.dir, st: b.state};
  const ok = what === 'release' ? R.release(state, b) : R.give(state, b, what);
  const rec = {n: state.n, t: +state.time.toFixed(2), id, what, ...before, ok, why: ok ? undefined : state.refusal?.text};
  (ok ? state.info.given : state.info.refused).push(rec);
  if (ok) state.replay.push([state.n, id, what]);
  return ok;
}
export function tick(state) { R.step(state, DT); state.n++; }

// replay: [[step, id, what], ...] on a fresh game, then run on until over, or `after` seconds past the last tap without change
export function rerun(replay, {max = 400, log = null, until = null} = {}) {
  const s = newGame(log); let k = 0;
  while (!s.over && s.time < max) {
    while (k < replay.length && replay[k][0] <= s.n) { act(s, replay[k][1], replay[k][2]); k++; }
    tick(s);
    if (until && until(s)) break;
  }
  return s;
}

// taps: [{job, find(state) -> lemming or null, tries}] in order, like one finger. Logs what the game says.
export function play(taps, {max = 300, log = console.log, every = 0, stop = null} = {}) {
  const s = newGame(log); let k = 0, said = null, nextPos = every;
  while (!s.over && s.time < max) {
    if (s.say !== said) { said = s.say; if (log) log(`${t(s)} GAME SAYS: ${said}`); }
    if (k < taps.length) {
      const tap = taps[k], b = tap.find(s);
      if (b) {
        const ok = act(s, b.id, tap.job);
        if (log) log(`${t(s)} TAP ${tap.job} on #${b.id} x${b.x.toFixed(1)} y${b.y} dir${b.dir} ${b.state}: ${ok ? 'taken' : 'REFUSED: ' + s.refusal?.text}`);
        k++;
      }
    }
    tick(s);
    if (every && s.time >= nextPos) { nextPos += every; if (log) log(`${t(s)} band: ${band(s)}`); }
    if (stop && stop(s)) break;
  }
  return s;
}
export const band = (s) => `home ${s.home} lost ${s.lost} | ` + s.lems.filter((b) => b.alive).map((b) => `${b.id}:${b.x.toFixed(0)},${b.y.toFixed(0)}${b.dir > 0 ? '>' : '<'}${b.state === 'walk' ? '' : b.state[0].toUpperCase()}`).join(' ');
export const walkers = (s) => s.lems.filter((b) => b.alive && b.state === 'walk');
export const first = (s, f) => walkers(s).find(f) ?? null;
// a copy of a running game, with its own counters
export function clone(s) {
  const c = {...s}; c.grid = {}; for (const k of Object.keys(s.grid)) c.grid[k] = s.grid[k].slice();
  c.lems = s.lems.map((b) => ({...b, aim: b.aim ? {...b.aim} : null})); c.counts = {...s.counts}; c.seen = new Set(s.seen); c.replay = s.replay.slice();
  c.info = {...s.info, drops: [], events: s.info.events.slice(), given: s.info.given.slice(), refused: s.info.refused.slice()};
  c.emit = (type, d) => { if (type === 'lost') c.info.deaths++; if (type === 'landed' && d.drop > c.info.maxDrop) c.info.maxDrop = d.drop; if (['stuck', 'hopeless', 'passed', 'guardsOnly', 'over'].includes(type)) c.info.events.push([+c.time.toFixed(1), type]); };
  return c;
}
export function place(b) {                                     // where is it, in the words of the brief
  const w = b.state === 'tunnel' ? ' (digging)' : b.state === 'build' ? ' (building)' : b.state === 'guard' ? ' (guard)' : '';
  if (b.y > 470 || (b.y > 430 && b.x > 155)) return (b.x < 185 ? 'shaft foot' : 'gallery') + w;
  if (b.x >= 218 && b.x <= 357) return (b.y >= 399.5 ? 'room floor' : b.y > 377 ? 'room stair low' : 'room stair top/step') + w;
  if (b.x >= 183.5 && b.x < 218) return 'through the wall' + w;
  if (b.x < 66.5 && b.y > 409) return 'pit' + w;
  if (b.y > 389 && b.y < 409 && b.x < 157) return 'ridge' + w;
  if (b.x >= 153 && b.x < 184 && b.y > 340 && b.y < 378) return 'shelf' + w;
  return 'left cave, other (' + (b.state === 'fall' ? 'falling' : 'stair') + ')' + w;
}
