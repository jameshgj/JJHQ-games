// Plays a level through rules.js alone, with no browser, and prints one JSON line.
// Usage: node tests/sim.mjs <level> [--idle]
//   default: the level's own demo solution, timed as the film mode times it (30 frames a second)
//   --idle:  no jobs given, for 120 seconds of game time
import fs from 'node:fs';
import {createGame, step, give} from '../engine/rules.js';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from '../engine/replay.js';

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith('--')) || 'level1';
const idle = args.includes('--idle');
const dir = new URL('../levels/' + name + '/', import.meta.url);
const level = JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8'));
const cells = new Uint8Array(fs.readFileSync(new URL('mask.bin', dir)));
const script = (await import(new URL('demo.js', dir).href)).default;

const state = createGame(level, cells);
state.script = {};

const FRAME = 1 / 30, LIMIT = 600;       // LIMIT: give up after this much game time
if (idle) {
  while (!state.over && state.time < 120) step(state, FRAME);
} else {
  let now = 0, tap = null;
  while (!state.over && state.time < LIMIT) {
    now += FRAME * 1000;
    if (tap) {
      if (now - tap.at > TAP_AT.done) { give(state, tap.b, tap.job); tap = null; }
    } else {
      const next = nextTap(state, script);
      if (next) tap = {...next, at: now};
    }
    step(state, FRAME * AUTO_SPEED * (tap ? TAP_SLOW : 1));
  }
}
console.log(JSON.stringify({home: state.home, lost: state.lost, time: +state.time.toFixed(3), over: state.over}));
