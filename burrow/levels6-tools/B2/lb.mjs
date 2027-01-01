// e: a second job given to a walker going LEFT (the sweep does not reach these), everywhere along the top and lower floors
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
for (const job of process.argv.slice(3)) {
  const out = [];
  for (const y of [360, 470]) for (let x = 60; x <= 450; x += 10) {
    let done = null;
    const r = play(L, {end: 300, extra: (s) => {
      if (done || s.counts.guard >= L.level.jobs.guard) return;
      const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - x) < 3 && (y === 360 ? l.y > 300 && l.y < 368 : Math.abs(l.y - y) < 14));
      if (b) done = R.give(s, b, job) ? 'taken' : 'refused';
    }});
    if (done === 'taken') out.push(x + ',' + y + ':' + r.s.home + (r.info.deaths.length ? '(' + r.info.deaths[0].how + ' ' + r.info.deaths[0].x + ',' + r.info.deaths[0].y + ')' : ''));
  }
  console.log(job + ' to a left walker, taken at: ' + (out.join(' ') || 'nowhere'));
}
