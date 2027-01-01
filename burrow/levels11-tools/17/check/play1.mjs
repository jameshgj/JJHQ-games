import {R, game, until, res, pos, out, walkers} from './h.mjs';
// game 1: Build on the first one near the lip; refused -> try again closer; then on the next ones; then nothing more
const s = game();
for (const x of [300, 318, 328]) {
  until(s, (s) => s.lems[0]?.x >= x);
  const b = s.lems[0]; const ok = R.give(s, b, 'build');
  console.log('t', s.time.toFixed(1), 'Build on #0 at', b.x.toFixed(0), b.y, ok ? 'taken' : 'refused: ' + s.refusal.text);
}
for (const id of [1, 2]) {
  until(s, (s) => s.lems[id]?.x >= 322 || !s.lems[id]?.alive);
  const ok = R.give(s, s.lems[id], 'build');
  console.log('t', s.time.toFixed(1), 'Build on #' + id, s.lems[id].x.toFixed(0), ok ? 'taken' : 'refused: ' + s.refusal.text, '| lost so far', s.lost);
}
until(s, () => false, 60);
console.log(JSON.stringify(res(s)), s.endReason);
console.log(JSON.stringify(s.ev.slice(0, 12)));
