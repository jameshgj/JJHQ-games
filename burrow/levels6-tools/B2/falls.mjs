import {load, play, R} from './lib.mjs';
for (const n of process.argv.slice(2)) {
  const L = await load('/home/claude/work/critter/levels/' + n); let max = 0; const seen = new Map();
  const r = play(L, {extra: (s) => { for (const b of s.lems) { if (b.state === 'fall') seen.set(b.id, b.fall); else if (seen.has(b.id)) { if (b.state !== 'dead') max = Math.max(max, seen.get(b.id)); seen.delete(b.id); } } }});
  console.log(n, 'solution: home', r.s.home, 'lost', r.s.lost, 'longest safe fall', Math.round(max));
}
