import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const res = [];
for (const dir of [-1, 1]) for (let x = 100; x <= 450; x += 8) {
  let done = false, s2 = null, built = 0;
  const r = play(L, {skip: ['slant'], end: 300, extra: (s) => {
    if (!done && s.counts.guard < 2) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - 430) < 3 && Math.abs(l.y - 470) < 14); if (b && R.give(s, b, 'build')) { done = true; built = s.time; } }
    if (done && !s2 && s.time > built + 14) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir === dir && Math.abs(l.x - x) < 4 && l.y > 400 && l.y < 480); if (b && R.give(s, b, 'slant')) s2 = {x: b.x.toFixed(0), y: b.y}; }
  }});
  if (s2) res.push([r.s.home, s2.x, s2.y, dir]);
}
res.sort((a, b) => b[0] - a[0]); console.log('after a build at 430,470: slant taken at', res.length, 'places; best', res.slice(0, 4));
