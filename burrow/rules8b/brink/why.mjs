// One place: a follower's life over 30 s on the finished stair, old rules and new: falls (from, to), turns, end.
import fs from 'node:fs';
const BASE = '/home/claude/work/out/rules8';
const [name, X, Y, D] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5]];
for (const which of ['game_before', 'brink/critter']) {
  const R = await import(BASE + '/' + which + '/engine/rules.js'), dir = BASE + '/game_before/levels/' + name + '/';
  const level = JSON.parse(fs.readFileSync(dir + 'level.json')); level.jobs = {...level.jobs, build: 9};
  const s = R.createGame(level, new Uint8Array(fs.readFileSync(dir + 'mask.bin')));
  s.spawned = level.total; s.passed = true; s.home = level.need; s.stuckCheck = 1e9;
  const lem = () => ({id: 0, x: X, y: Y, dir: D, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false, through: false, alive: true, lane: 0, v: 24, aim: null});
  const b = lem(); s.lems = [b]; R.give(s, b, 'build');
  for (let k = 0; k < 40 && b.state === 'build'; k++) { b.t = 1; R.step(s, 0.001); }
  const q = lem(); s.lems = [q]; const log = []; let was = 'walk';
  for (let m = 0; m < 1500 && q.alive && q.state !== 'dead' && q.state !== 'exit'; m++) {
    R.step(s, 0.02);
    if (q.state !== was) { log.push(q.state + '@' + q.x.toFixed(0) + ',' + q.y.toFixed(0) + (R.isStair(s, q.x, q.y + 0.5) ? 's' : '') + (q.state === 'walk' ? ' fell ' + q.fall.toFixed(0) : '') + (q.how ? ' ' + q.how : '')); was = q.state; }
  }
  console.log(which.padEnd(13), 'builder ended', b.x.toFixed(0) + ',' + b.y, '|', log.slice(0, 8).join('  '));
}
