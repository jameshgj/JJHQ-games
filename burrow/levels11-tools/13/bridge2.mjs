// the bridge alone (no Guard, one Build to a right-going walker): at which starts does nobody fall? and then the two more Builds
import {play, up, level, cells, R} from './lib.mjs';
const alone = [];
for (let x = 380; x <= 430; x += 0.5) {
  const r = play([{job: 'build', when: (b) => b.dir > 0 && b.x >= x && b.x < x + 1.25 && up(b) < 2}], {limit: 60});
  if (r.log[0]?.ok === 1 && r.lost === 0) alone.push(`${x}(given x ${r.log[0].x})`);
}
console.log('bridge alone, nobody lost in 60 s:', alone.length, alone.join(' '));
const good = alone.map((a) => parseFloat(a));
for (const x of good) {
  let n = 0, ten = 0, eight = 0;
  for (let x1 = 219; x1 <= 302; x1 += 3) for (let x2 = Math.max(90, x1 - 126); x2 <= 195; x2 += 3) {
    const r = play([{job: 'build', when: (b) => b.dir > 0 && b.x >= x && b.x < x + 1.25 && up(b) < 2},
      {job: 'build', when: (b) => b.dir < 0 && b.x <= x1 && b.x > x1 - 2.5 && up(b) < 2},
      {job: 'build', when: (b, s) => b.dir < 0 && b.x <= x2 && b.x > x2 - 2.5 && up(b) >= 3 && !s.lems.some((l) => l.state === 'build')}], {limit: 200});
    if (r.log.length < 3 || r.log[2].ok !== 1) continue; n++; if (r.home === 10) ten++; if (r.home >= 8) eight++;
  }
  console.log(`bridge x ${x}: two more Builds: games ${n}, 8 or more home ${eight}, ten home ${ten}`);
}
