// trace a Build by lemming 0 at x. node bt.mjs <level> <x...>
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
for (const xb of process.argv.slice(3).map(Number)) {
  let done = false, log = null, ps = 'walk';
  const r = play(L, {skip: ['guard', 'build'], end: 40, extra: (s) => {
    const b = s.lems[0]; if (!b) return;
    if (!done && b.state === 'walk' && b.dir > 0 && b.x >= xb) { done = true; R.give(s, b, 'build'); log = [`at ${b.x.toFixed(1)},${b.y.toFixed(0)}`]; ps = b.state; }
    if (done && log.length < 2 && b.state !== 'build' && ps === 'build') log.push(`stair ends: q=${b.q} at ${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.state} "${s.say}"`);
    ps = b.state;
  }});
  console.log(xb, (log || []).join('; '), '| home', r.s.home, 'deaths', r.info.deaths.slice(0, 3).map((d) => d.how + ' ' + d.x + ',' + d.y + ' t' + d.t.toFixed(1)).join(' '), 'returners', r.info.turns.slice(0, 3).map((u) => u.x.toFixed(0)).join('/'));
}
