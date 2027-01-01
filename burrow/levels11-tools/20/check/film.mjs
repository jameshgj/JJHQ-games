// The demo as the film mode and tests/sim.mjs play it (same loop, same constants, read from engine/replay.js and tests/lib/run.mjs), with every tap and the end told.
// usage: node film.mjs [frames a second, default 30]
import * as L from './lib.mjs';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from '/home/claude/work/critter/engine/replay.js';
import {settled} from '/home/claude/work/critter/tests/lib/run.mjs';
const script = (await import('/home/claude/work/critter/levels/last-light/demo.js')).default, FRAME = 1 / +(process.argv[2] || 30);
const s = L.createGame(L.level, L.cells); s.script = {}; let now = 0, tap = null, releasedAt = -Infinity, ended = '';
const left = () => tap?.release || script.some((a) => a.release && !s.script[a.key]);
while (!s.over && !s.hopeless && s.time < 600) { now += FRAME * 1000;
  if (tap) { if (now - tap.at > TAP_AT.done) { const b = tap.b, ok = tap.release ? L.release(s, b) : L.give(s, b, tap.job); if (tap.release) releasedAt = s.time; console.log(s.time.toFixed(1) + ' s', tap.release ? 'release' : tap.job, '#' + b.id, 'at', b.x.toFixed(0) + ',' + b.y.toFixed(0), b.dir > 0 ? 'R' : 'L', ok ? 'taken' : 'REFUSED ' + s.refusal.code); tap = null; } }
  else { const n = nextTap(s, script); if (n) tap = {...n, at: now}; }
  L.step(s, FRAME * AUTO_SPEED * (tap ? TAP_SLOW : 1));
  if (!tap && settled(s, left(), releasedAt)) { ended = s.guardsOnly ? 'only guards left and no release left in the script' : s.stuck ? 'stuck' : 'quiet too long'; console.log('at the end still out:', s.lems.filter(L.live).map((b) => '#' + b.id + ' ' + b.state + ' ' + b.x.toFixed(0) + ',' + b.y.toFixed(0) + (b.dir > 0 ? 'R' : 'L')).join('; ')); L.finish(s); } }
console.log('home', s.home, 'lost', s.lost, 'time', s.time.toFixed(1), 'ended because:', ended || s.endReason);
