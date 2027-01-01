// A player who only taps about: every job it has, each at a random moment of the first 60 s on a random walker.
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
const R = await import(C + 'engine/rules.js');
const name = process.argv[2], N = +process.argv[3] || 600;
const level = JSON.parse(fs.readFileSync(C + 'levels/' + name + '/level.json'));
const cells = new Uint8Array(fs.readFileSync(C + 'levels/' + name + '/mask.bin'));
const rnd = R.createRandom(12345);
let pass = 0, all = 0;
for (let g = 0; g < N; g++) {
  const s = R.createGame(level, cells);
  const taps = [];
  for (const [job, n] of Object.entries(level.jobs)) for (let i = 0; i < n; i++) taps.push({job, t: 1 + rnd() * 59});
  taps.sort((a, b) => a.t - b.t);
  let k = 0;
  while (!s.over && s.time < 200 && !(s.stuck && !s.guardsOnly && !s.lems.some((b) => b.state === 'guard'))) {
    while (k < taps.length && s.time >= taps[k].t) {
      const who = s.lems.filter((b) => b.alive && b.state === 'walk' && !b.aim);
      if (who.length) R.give(s, who[Math.floor(rnd() * who.length)], taps[k].job);
      k++;
    }
    if (s.guardsOnly || (s.stuck && s.time > 70)) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    R.step(s, 1 / 30);
  }
  if (s.home >= level.need) pass++;
  if (s.home === level.total) all++;
}
console.log(name, N, 'games of random tapping: passed', (100 * pass / N).toFixed(1) + '%, all home', (100 * all / N).toFixed(1) + '%');
