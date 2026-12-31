import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const bx = +process.argv[3], tx = +process.argv[4];
let b0 = false, t = null, last = '', log = [];
const solidN = (s) => { let n = 0; const g = s.grid; for (let y = 300; y < 450; y++) for (let x = 200; x < 420; x++) { const c = y * 480 + x; if (g.solid[c] && !g.wood[c]) n++; } return n; };
let n0;
play(L, {end: 120, skip: ['dig2', 'dig3'], extra: (s) => {
  if (!b0) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir > 0 && Math.abs(l.x - bx) < 1.5 && l.y > 420 && l.y < 454); if (b && R.give(s, b, 'build')) { b0 = s.time; log.push(`build #${b.id} at ${b.x.toFixed(0)},${b.y} t ${s.time.toFixed(1)}; tunnels left ${s.counts.tunnel}`); } return; }
  if (!t && s.time > b0 + 11) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir > 0 && Math.abs(l.x - tx) < 2 && l.y > 370 && l.y < 454); if (b) { n0 = solidN(s); if (R.give(s, b, 'tunnel')) { t = b; log.push(`tunnel #${b.id} at ${b.x.toFixed(1)},${b.y.toFixed(1)} state ${b.state} aim ${b.aim ? Math.round(b.aim.x) : '-'} t ${s.time.toFixed(1)}`); } } return; }
  if (t) { const k = t.state + (t.aim ? '+aim' : ''); if (k !== last) { last = k; log.push(`${s.time.toFixed(1)} ${k} at ${t.x.toFixed(1)},${t.y.toFixed(1)} removed ${n0 - solidN(s)} tunnels ${s.counts.tunnel} "${s.say}"`); } }
}});
console.log(log.slice(0, 10).join('\n'));
