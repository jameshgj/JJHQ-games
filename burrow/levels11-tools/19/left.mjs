// film pacing again; where is whoever is left at 200 s, and its path
import {R, level, cells, demo} from './lib.mjs';
const {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} = await import('/home/claude/work/critter/engine/replay.js');
const s = R.createGame(level, cells); s.script = {};
let now = 0, tap = null, next = 0; const FRAME = 1 / 30;
while (!s.over && s.time < 200) {
  now += FRAME * 1000;
  if (tap) { if (now - tap.at > TAP_AT.done) { tap.release ? R.release(s, tap.b) : R.give(s, tap.b, tap.job); tap = null; } }
  else { const n = nextTap(s, demo); if (n) tap = {...n, at: now}; }
  R.step(s, FRAME * AUTO_SPEED * (tap ? TAP_SLOW : 1));
  if (s.time > 56 && s.time >= next) { next = Math.ceil(s.time) + 6; console.log(s.time.toFixed(1), s.lems.filter((b) => b.alive).map((b) => b.id + b.state[0] + (b.dir > 0 ? '>' : '<') + Math.round(b.x) + ',' + Math.round(b.y)).join(' ')); }
}
