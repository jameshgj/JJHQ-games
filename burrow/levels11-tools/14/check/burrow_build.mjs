// real play, nothing moved by hand: a guard near the burrow, then Build on one the guard has turned back into the burrow. Is the one Build gone, and can eight still get home?
import {R, F, level} from './mine.mjs'; import {quick, copy, auto, go} from './auto.mjs'; import {verdict} from './mine.mjs';
const rows = []; let shown = 0;
for (let gx = 87; gx <= 125; gx += 2) { const s = quick(); let g = 0, took = 0, asked = 0, first = null, wins = 0, best = 0;
  while (s.time < 20) { const a = s.lems[0]; if (!g && a && a.x >= gx) g = R.give(s, a, 'guard');
    if (g) for (const b of s.lems) if (b.state === 'walk' && b.x < 104 && Math.round(s.time * 30) % 6 === 0) { asked++; const c = copy(s), ok = R.give(c, c.lems[b.id], 'build'); if (ok) { took++; first ??= `t ${s.time.toFixed(1)} #${b.id} at ${b.x.toFixed(0)}${b.dir > 0 ? '>' : '<'}`; if (took % 8 === 1) { go(c, {gx: 240, gl: 150, bx: 300}, 120); best = Math.max(best, c.home); if (!shown++) console.log('first case:', first, 'counts after', JSON.stringify(c.counts), verdict(c), c.say); } } }
    R.step(s, F); }
  rows.push(`guard#1 at ${gx}: asked ${asked} taken ${took}${took ? ' first ' + first + ' best home after ' + best : ''}`); }
console.log(rows.join('\n'));
