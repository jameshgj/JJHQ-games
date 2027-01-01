// replays a plan of the solver's (official/solve.json), jobs only, at its step numbers. usage: node official/replay_nodig.mjs [win index] [dt]
import fs from 'node:fs';
import {R, fresh, zone} from '../lib15.mjs';
const w = JSON.parse(fs.readFileSync('official/solve.json')).search.wins[+(process.argv[2] || 0)], dt = eval(process.argv[3] || '1/30');
const s = fresh(); let step = 0; console.log(w.jobs);
while (!s.over && !s.stuck && s.time < 200) {
  for (const a of w.actions) if (dt === 1 / 30 ? a.step === step : !a.done && s.time >= a.t - 1e-9) { a.done = 1; const b = s.lems[a.id], at = zone(s, b) + ' x ' + b.x.toFixed(1) + ' y ' + Math.round(b.y) + (b.dir > 0 ? ' >' : ' <'); console.log(' ', a.job, '#' + a.id, 't ' + s.time.toFixed(2), at, R.give(s, b, a.job) ? 'taken' : 'refused ' + s.refusal.text); }
  R.step(s, dt); step++; }
console.log('  home ' + s.home + ' lost ' + s.lost + ' ' + s.time.toFixed(1) + ' s; deaths ' + s.deaths.map((d) => d.how + '@' + d.x + ',' + d.y).join(' '));
