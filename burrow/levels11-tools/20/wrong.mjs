// ONE WRONG TAP, ANYWHERE: along the demo, at every nth frame, each job that is left is given to each walker; then the demo goes on
// (its own later taps of that job find none left: there is no spare). What comes of it, by job, room and direction?
// usage: node wrong.mjs [every nth frame] [job ...]
import {R, F, at, way, fresh, clone, demo, play, room, tally, level} from './lib20.mjs';
const every = Number(process.argv[2] || 10), jobs = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(level.jobs).filter((j) => level.jobs[j]);
const s = fresh(), T = {}; let plays = 0;
for (let n = 0; !s.over && s.time < 200; n++) {
  if (n % every === 0) for (const b of s.lems) {
    if (!b.alive || b.state !== 'walk' || b.aim) continue;
    for (const job of jobs) {
      if (!s.counts[job]) continue;
      const key = job.padEnd(7) + room(b).padEnd(7) + (way(b) > 0 ? 'away' : 'back'), r = T[key] ??= {no: 0, words: {}, out: [], ex: {}, xs: {}};
      // ask first on the game itself where a refusal changes nothing but the words
      const c = clone(s);
      if (!R.give(c, c.lems[b.id], job)) { r.no++; r.words[c.refusal.text] = (r.words[c.refusal.text] || 0) + 1; continue; }
      play(c); plays++;
      const v = c.home + ' home' + (c.deaths.length ? ' ' + c.deaths.length + ' lost' : ''); r.out.push(v); r.ex[v] ??= '#' + b.id + ' t ' + s.time.toFixed(2) + ' at ' + at(b).toFixed(1) + ',' + b.y.toFixed(0);
      const x = r.xs[v] ??= [999, 0]; x[0] = Math.min(x[0], at(b)); x[1] = Math.max(x[1], at(b));
    }
  }
  demo(s); R.step(s, F);
}
console.log('plays', plays);
for (const k of Object.keys(T).sort()) { const r = T[k]; console.log(k, '| refused', r.no, Object.keys(r.words).join(' / ')); if (r.out.length) for (const v of [...new Set(r.out)].sort((a, b) => parseInt(b) - parseInt(a))) console.log('      ', r.out.filter((o) => o === v).length, 'x', v, '  from', r.xs[v].map((x) => x.toFixed(0)).join('-'), '  e.g.', r.ex[v]); }
