import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); let t0 = null, done=false;
play(L, {end: 80, extra: (s) => {
  if (t0 === null) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - 224) < 2 && l.y >= 426 && l.y <= 454); if (b && R.give(s, b, 'build')) { t0 = s.time; console.log('build at', b.x, b.y, 'dig2 left', s.counts.dig); } return; }
  if (s.time < t0 + 14 || done) return; done = true;
  console.log('dig count', s.counts.dig, 'tunnel', s.counts.tunnel);
  const g = s.grid, w = 480;
  for (let y = 424; y <= 452; y += 2) { let r = y + ' '; for (let x = 140; x <= 224; x += 3) { const c = y * w + x; r += g.stair && g.stair[c] ? '=' : g.wood[c] ? 'w' : g.solid[c] ? (g.hard[c] ? 'I' : '#') : '.'; } console.log(r); }
}});
