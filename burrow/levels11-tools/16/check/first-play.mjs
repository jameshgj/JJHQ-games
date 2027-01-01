// My first play, exactly the plan written down in REPORT.md part 1.
import {play, first, band, level} from './lib.mjs';
console.log('tray', JSON.stringify(level.jobs), '| start text:', level.text.start);
const s = play([
  {job: 'build', find: (s) => first(s, (b) => b.dir < 0 && b.x > 345 && b.turn <= 0)},                // just turned at the right ice wall
  {job: 'tunnel', find: (s) => first(s, (b) => b.dir < 0 && b.y <= 366 && b.x < 236)},               // first one at the top of the stair
  {job: 'guard', find: (s) => first(s, (b) => b.dir < 0 && b.y > 400 && b.y < 412 && b.x < 135)},     // first one that landed on the shelf
  {job: 'release', find: (s) => s.home >= 9 ? s.lems.find((b) => b.state === 'guard') : null},
], {every: 15, max: 300});
console.log('END', s.endReason, 'home', s.home, 'lost', s.lost, 'time', s.time.toFixed(0), 'longest drop', s.info.maxDrop.toFixed(0));
