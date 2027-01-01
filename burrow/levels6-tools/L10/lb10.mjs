// e / point 5: a second job given to a walker going LEFT (the sweep does not reach all of these), on every floor.
// node lb10.mjs <level> <job...>   "any": the first left walker ever to get there; "after": only once the demo's Guard is given.
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]);
const floors = {top: [255, 312], f440: [426, 454], f580: [560, 594], f720: [706, 724]};
for (const job of process.argv.slice(3)) {
  for (const [name, [y0, y1]] of Object.entries(floors)) {
    const rows = new Map(); let refused = new Set();
    for (const mode of ['any', 'after']) for (let x = 40; x <= 460; x += 4) {
      let done = null, at = null, why = null;
      const r = play(L, {end: 300, extra: (s) => {
        if (done || (mode === 'after' && s.counts.guard >= L.level.jobs.guard)) return;
        const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - x) < 2 && l.y >= y0 && l.y <= y1);
        if (b) { done = R.give(s, b, job) ? 'taken' : 'refused'; at = x; if (done === 'refused') why = s.refusal.text; }
      }});
      if (done === 'taken') rows.set(mode + ' ' + x, r.s.home + (r.info.deaths.length ? ' (' + r.info.deaths.length + ' lost: ' + r.info.deaths[0].how + ' ' + r.info.deaths[0].x + ',' + r.info.deaths[0].y + ')' : '') + (r.s.over ? '' : ' [not over: stuck=' + !!r.s.stuck + ']'));
      else if (done === 'refused') refused.add(why);
    }
    // merge runs of equal outcome
    const out = [];
    for (const [k, v] of rows) { const [mode, x] = k.split(' '); const l = out[out.length - 1];
      if (l && l.mode === mode && l.v === v && +x - l.x1 <= 8) l.x1 = +x; else out.push({mode, v, x0: +x, x1: +x}); }
    console.log(job + ' left, ' + name + ': ' + (out.map((o) => `[${o.mode} ${o.x0}..${o.x1}: ${o.v}]`).join(' ') || 'never taken') + (refused.size ? '  refused: ' + [...refused].join(' / ') : ''));
  }
}
