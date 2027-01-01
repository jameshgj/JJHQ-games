// Item 1: my own written tries, played.
import {play, brief, showTaps} from './lib.mjs';
const show = (title, taps, o = {}) => {
  const r = play(taps, {log: true, ...o});
  console.log('\n## ' + title + '\n    ' + showTaps(r) + '\n  => ' + brief(r) + (r.endReason ? ' | ' + r.endReason : ''));
  const ev = r.events.filter((e) => e.type !== 'say' && e.type !== 'landed').slice(0, 14).map((e) => `${e.t}:${e.type}${e.x !== undefined ? '@' + e.x + ',' + e.y : ''}`);
  console.log('  events: ' + ev.join('  '));
  console.log('  left standing: ' + r.state.lems.filter((b) => b.alive).map((b) => `#${b.id + 1} ${b.state}@${b.x.toFixed(0)},${b.y.toFixed(0)}`).join(' '));
  console.log('  counts left: guard ' + r.state.counts.guard + ', build ' + r.state.counts.build);
  return r;
};
const firstLeft = (x) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && b.dir < 0 && b.x <= x && b.x > x - 6) ?? null;
// TRY 1
show('TRY 1: Guard on the first at x 300, Build on the first that walks left at x 190', [{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: firstLeft(190)}]);
// TRY 1 with the guard let go at once / never: what the band does
// TRY 2: then a Build to one that stands at the top by the rock
const topOf = (s) => s.lems.filter((b) => b.alive && b.state === 'walk' && b.y < 490 && b.x < 90)[0] ?? null;
show('TRY 2: the same, then Build to one at the top of the stair by the rock (x < 90)', [{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: firstLeft(190)}, {job: 'build', pick: topOf}]);
// TRY 3
const at = (x, ymax, dir = -1) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && b.dir === dir && b.y < ymax && Math.abs(b.x - x) < 4) ?? null;
show('TRY 3: first stair from x 250, second Build at the top of it (x 134)', [{job: 'guard', id: 0, x: 300, dir: 1}, {job: 'build', pick: firstLeft(250)}, {job: 'build', pick: at(134, 490)}]);
