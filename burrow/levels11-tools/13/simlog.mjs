// what tests/sim.mjs does with this level's demo, tap by tap
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const C = process.env.CRITTER || '/home/claude/work/critter', D = process.env.LEVEL_DIR || C + '/levels/step-by-step';
const {createGame, step, give, release} = await import(pathToFileURL(C + '/engine/rules.js').href);
const {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} = await import(pathToFileURL(C + '/engine/replay.js').href);
const level = JSON.parse(fs.readFileSync(D + '/level.json')), cells = new Uint8Array(fs.readFileSync(D + '/mask.bin'));
const script = (await import(pathToFileURL(D + '/demo.js').href)).default, s = createGame(level, cells); s.script = {};
let now = 0, tap = null; const F = level.spawn.y;
const say = (w, b) => console.log(w, 't', s.time.toFixed(2), 'id', b.id, 'x', b.x.toFixed(1), 'up', (F - b.y).toFixed(0), 'dir', b.dir, b.state);
while (!s.over && s.time < 120) {
  now += 1000 / 30;
  if (tap) { if (now - tap.at > TAP_AT.done) { const ok = tap.release ? release(s, tap.b) : give(s, tap.b, tap.job); say((tap.job || 'release') + (ok ? ' given' : ' REFUSED ' + s.refusal.text), tap.b); tap = null; } }
  else { const n = nextTap(s, script); if (n) { tap = {...n, at: now}; say((n.job || 'release') + ' due', n.b); } }
  step(s, (1 / 30) * AUTO_SPEED * (tap ? TAP_SLOW : 1));
}
console.log('home', s.home, 'lost', s.lost, 'time', s.time.toFixed(1), 'AUTO', AUTO_SPEED, 'SLOW', TAP_SLOW, JSON.stringify(TAP_AT));
