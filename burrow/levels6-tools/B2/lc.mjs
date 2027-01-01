import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); let done = false;
const r = play(L, {skip: ['slant'], end: 300, extra: (s) => {
  if (!done && s.counts.guard < 2) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && Math.abs(l.x - 430) < 3 && Math.abs(l.y - 470) < 14); if (b) done = R.give(s, b, 'build'); }
  if (done && s.counts.slant === 2) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && l.dir < 0 && l.y > 466 && l.x > 330 && l.x < 420); if (b && !s.lems.some((o) => o.state === 'build')) R.give(s, b, 'slant'); }
}});
console.log('build at 430,470 then a slant on the floor once the stair is done:', r.s.home, 'home,', r.s.lost, 'lost');
