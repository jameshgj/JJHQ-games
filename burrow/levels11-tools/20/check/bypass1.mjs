// A Guard first, in the run (the habit of nineteen levels), and no hollow at all: the spare Tunnel and the Slant make a way home
// that turns the band round inside the snow bank, so the well wants no Guard.
import {play, show} from './lib.mjs';
const r = play([
  {n: 'glide', job: 'glide', w: (b) => b.id === 0 && b.y > 296 && b.x < 240},
  {n: 'guardTop', job: 'guard', w: (b) => b.id === 1 && b.y > 296 && b.x < 220},
  {n: 'build1', job: 'build', w: (b) => b.glide && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > 55 && b.x < 93},
  {n: 'tunnel1', job: 'tunnel', need: ['build1'], w: (b) => b.glide && b.dir > 0 && b.y >= 460 && b.y <= 461 && b.x > 117 && b.x < 129},
  {n: 'build2', job: 'build', need: ['tunnel1'], w: (b) => b.glide && b.dir > 0 && b.y > 461 && b.y < 525 && b.x > 167 && b.x < 195},
  {n: 'guardIce', job: 'guard', need: ['build2'], w: (b) => b.glide && b.dir > 0 && b.y > 600 && b.y < 603 && b.x > 360},
  {n: 'goTop', release: true, need: ['guardIce'], w: (b) => b.id === 1},
  {n: 'tunnelBank', job: 'tunnel', need: ['guardIce'], w: (b) => b.dir < 0 && b.y < 592 && b.y > 560 && b.x < 272 && b.x > 238},
  {n: 'slantBack', job: 'slant', need: ['tunnelBank'], w: (b) => b.dir > 0 && b.y > 560 && b.y < 600 && b.x < 238},
  {n: 'goIce', release: true, need: ['slantBack'], w: (b, s) => b.glide && s.spawned >= 10 && s.home >= 8},
], {log: true});
show(r, true);
