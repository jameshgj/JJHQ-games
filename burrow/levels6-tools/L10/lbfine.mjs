// node lbfine.mjs <level> <y0> <y1> <from> <to> : Build to the first left walker at each x (step 1)
import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const [y0, y1, a, b] = process.argv.slice(3).map(Number); const out = [];
for (let x = a; x <= b; x++) { let done = false; const r = play(L, {end: 250, extra: (s) => { if (done) return; const l = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - x) < 0.6 && l.y >= y0 && l.y <= y1); if (l && R.give(s, l, 'build')) done = true; }}); out.push(x + ':' + (done ? r.s.home : '-')); }
console.log(out.join(' '));
