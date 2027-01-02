// POINT b: no taps. Every death with its time, and the time after the first lemming came out. usage: node official/notaps.mjs
import {R, fresh} from '../lib15.mjs';
for (const dt of [1 / 30, 1 / 60, 1 / 24]) { let first = null; const s = fresh();
  while (s.time < 60 && !s.over) { R.step(s, dt); if (first === null && s.spawned > 0) first = s.time; }
  console.log('dt ' + dt.toFixed(4) + ' first out at ' + first.toFixed(2) + '; deaths (s after first out): ' + s.deaths.map((d) => (d.t - first).toFixed(2) + ' ' + d.how + '@' + d.x + ',' + d.y).join(' | ') + '; home ' + s.home + ' lost ' + s.lost); }
