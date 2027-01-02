// What tests/sim.mjs does (the film mode's pacing), with every tap told. usage: node simlog.mjs
import {R, level, cells, demo} from './lib.mjs';
const {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} = await import('/home/claude/work/critter/engine/replay.js');
const s = R.createGame(level, cells); s.script = {};
let now = 0, tap = null; const FRAME = 1 / 30;
s.emit = (t, d) => { if (t === 'lost') console.log(s.time.toFixed(2), 'lost', d.how, Math.round(d.x), Math.round(d.y)); };
while (!s.over && !s.hopeless && s.time < 300) {
  now += FRAME * 1000;
  if (tap) {
    if (now - tap.at > TAP_AT.done) {
      const b = tap.b, ok = tap.release ? R.release(s, b) : R.give(s, b, tap.job);
      console.log(s.time.toFixed(2), tap.job ?? 'release', '#' + b.id, b.x.toFixed(1), b.y.toFixed(1), b.dir > 0 ? 'R' : 'L', ok ? '' : 'REFUSED ' + s.refusal.text);
      tap = null;
    }
  } else { const n = nextTap(s, demo); if (n) tap = {...n, at: now}; }
  R.step(s, FRAME * AUTO_SPEED * (tap ? TAP_SLOW : 1));
}
console.log('home', s.home, 'lost', s.lost, 'time', s.time.toFixed(2));
