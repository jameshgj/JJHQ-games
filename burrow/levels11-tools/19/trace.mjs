// The solution with one extra tap at a given moment; what the ground round the pit looks like afterwards.
// usage: node trace.mjs job lemming time [until]
import {R, play, level} from './lib.mjs';
const [job, id, at, until = '75'] = process.argv.slice(2); let t = '', done = false, st;
const log = (...a) => console.log(t, ...a);
const draw = (s, x0, x1, y0, y1) => { for (let y = y0; y < y1; y += 2) { let l = ''; for (let x = x0; x < x1; x++) { const c = y * level.size.w + x; const b = s.lems.find((b) => b.alive && Math.floor(b.x) === x && b.y >= y && b.y < y + 2); l += b ? String(b.id) : s.grid.stair[c] ? '=' : s.grid.solid[c] ? (s.grid.hard[c] ? '#' : '.') : ' '; } console.log(String(y).padStart(4) + ' ' + l); } };
play({end: +until, keep: true, log, extra: (s) => { st = s; t = s.time.toFixed(2);
  if (!done && s.time >= +at) { done = true; const b = s.lems[+id], was = [b.x.toFixed(1), b.y.toFixed(1), b.dir, b.state], ok = R.give(s, b, job); log('EXTRA', job, '#' + id, ...was, ok ? 'taken' : 'refused: ' + s.refusal.text, 'say:', s.say); } }});
console.log('at', st.time.toFixed(1), 'counts', JSON.stringify(st.counts), 'say:', st.say); draw(st, 172, 272, 284, 340);
