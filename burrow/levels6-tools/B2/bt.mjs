import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const xb = +process.argv[3];
let b = null, last = '';
const r = play(L, {skip: ['guard', 'build'], end: 40, extra: (s) => {
  if (!b) { const c = s.lems.find((l) => l.id === 0 && l.alive && l.state === 'walk' && l.dir > 0); if (c && c.x >= xb && R.give(s, c, 'build')) { b = c; console.log('give t', s.time.toFixed(2), c.x.toFixed(1)); } }
  else if (b.state !== last) { console.log('builder', b.state, 't', s.time.toFixed(2), b.x.toFixed(1), b.y.toFixed(1), 'q', b.q); last = b.state; }
}});
console.log(r.info.turns.map((u) => '#' + u.id + '@' + u.t.toFixed(1) + ' x' + u.x.toFixed(0) + ' y' + u.y.toFixed(0)).join(' '));
console.log(r.info.deaths.map((d) => d.how + d.t.toFixed(1) + ' ' + d.x + ',' + d.y).join(' | '));
