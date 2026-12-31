// Plays a level through rules.js alone, with no browser, and prints one JSON line.
// Usage: node tests/sim.mjs <level> [--idle | --to-end]
//   default: the level's own demo solution, timed as the film mode times it (30 frames a second), played to its true end:
//            the level over, or, past the pass mark, nothing more able to happen (lib/run.mjs, settled)
//   --idle:  no jobs given, for 120 seconds of game time
//   --to-end: the demo again, but past the pass mark, releasing every guard when only guards are out; stops when nobody
//            is out, or the game says it is stuck, or at 400 s (or when the pass mark is out of reach)
import fs from 'node:fs';
import {createGame, step, give, release, finish} from '../engine/rules.js';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from '../engine/replay.js';
import {settled} from './lib/run.mjs';

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith('--')) || 'level1';
const idle = args.includes('--idle');
const toEnd = args.includes('--to-end');
const dir = new URL('../levels/' + name + '/', import.meta.url);
const level = JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8'));
const cells = new Uint8Array(fs.readFileSync(new URL('mask.bin', dir)));
const script = (await import(new URL('demo.js', dir).href)).default;

const state = createGame(level, cells);
state.script = {};

const FRAME = 1 / 30, LIMIT = toEnd ? 400 : 600;       // LIMIT: give up after this much game time
if (idle) {
  while (!state.over && !state.hopeless && state.time < 120) step(state, FRAME);
} else {
  let now = 0, tap = null, releasedAt = -Infinity;
  const releaseLeft = () => tap?.release || script.some((a) => a.release && !state.script[a.key]);
  // a run stops once the pass mark is out of reach, though the rules keep the level open (R5)
  while (!state.over && !state.hopeless && state.time < LIMIT && !(toEnd && state.stuck)) {
    now += FRAME * 1000;
    if (tap) {
      if (now - tap.at > TAP_AT.done) {
        if (tap.release) { release(state, tap.b); releasedAt = state.time; } else give(state, tap.b, tap.job);
        tap = null;
      }
    } else {
      const next = nextTap(state, script);
      if (next) tap = {...next, at: now};
    }
    step(state, FRAME * AUTO_SPEED * (tap ? TAP_SLOW : 1));
    if (!toEnd && !tap && settled(state, releaseLeft(), releasedAt)) finish(state);
    if (toEnd && state.guardsOnly) for (const b of state.lems) if (b.alive && b.state === 'guard') release(state, b);
  }
}
const out = state.lems.filter((b) => b.alive && b.state !== 'dead').length + level.total - state.spawned;
if (toEnd) {
  const stop = state.hopeless ? 'level lost' : state.over ? (out ? 'level lost' : 'nobody out') : state.stuck ? 'stuck' : '400 s';
  console.log(JSON.stringify({home: state.home, lost: state.lost, out, stop, time: +state.time.toFixed(3)}));
} else console.log(JSON.stringify({home: state.home, lost: state.lost, out, time: +state.time.toFixed(3), over: state.over, passed: state.passed}));
