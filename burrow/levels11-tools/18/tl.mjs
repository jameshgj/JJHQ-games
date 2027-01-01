import {R, level, cells, play, T, F, A, B, L, RL, S, FT} from './lib.mjs';
const demo = (await import('/home/claude/work/critter/levels/both-sides/demo.js')).default;
const r = play(demo, {log: true});
console.log('home', r.home, 'lost', r.lost, 'time', r.time);
const s = R.createGame(level, cells); const done = new Set(); let next = 0;
while (!s.over && s.time < 120) {
  for (let i = 0; i < demo.length; i++) { if (done.has(i)) continue; const a = demo[i]; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) done.add(i); }
  if (s.time >= next) { next += 2; console.log(s.time.toFixed(0), s.lems.filter((b) => b.alive).map((b) => b.id + b.state[0] + (b.glide ? 'g' : '') + ' ' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? '>' : '<')).join(' | '), 'home', s.home); }
  R.step(s, FT);
}
