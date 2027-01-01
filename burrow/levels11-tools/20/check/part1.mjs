// Part 1: what a first-time player tries, played out.
import * as L from './lib.mjs';
const S = (b) => b.id === 0, goDown = (o) => L.scoutFirst(o);
console.log('TRY 1, the habit of Level 14: glider to the first, Guard to the second up in the run, the scout builds, tunnels, builds and is let go; then the Guard is sent walking');
L.show(L.play([...goDown({guardIce: false})], {limit: 260}));
console.log('TRY 1b, the same, the scout made the second Guard before the deep drop, then the Slant down the snow bank');
L.show(L.play([...goDown(), {n: 'slant', job: 'slant', retry: true, need: ['goTop'], w: (b) => b.dir < 0 && b.y > 561 && b.y < 603 && b.x > 239 && b.x < 264}], {limit: 260}));
console.log('TRY 2, Guard to the first at the edge of the drop, then the Dig on the patch by one that was turned, then the Tunnel out of the hollow');
L.show(L.play([{n: 'guard', job: 'guard', w: (b) => S(b) && b.y > 296 && b.x < 125}, {n: 'dig', job: 'dig', w: (b) => b.id > 0 && b.dir > 0 && b.y > 296 && b.y < 303 && b.x > 262}, {n: 'tunnel', job: 'tunnel', retry: true, need: ['dig'], w: (b, s) => s.spawned >= 10 && b.y > 334 && b.y < 337 && b.dir < 0}], {limit: 260}));
console.log('TRY 3, the Dig to the very first one, the Tunnel out of the hollow');
L.show(L.play([{n: 'dig', job: 'dig', w: (b) => S(b) && b.y > 296 && b.x < 290}, {n: 'tunnel', job: 'tunnel', retry: true, need: ['dig'], w: (b, s) => s.spawned >= 10 && b.y > 334 && b.y < 337 && b.dir < 0}], {limit: 260}));
console.log('TRY 4, glider to the first, Dig to the second, Guards kept for later (the intended order), but the first Guard forgotten: the hollow opened while the scout has gone home');
L.show(L.play(L.solution({guard1: null, hollowNeeds: ['build2'], stairDone: true, guard2: null, slant: null}), {limit: 260}));
console.log('TRY 5, the intended order, the first down in the last room not stopped');
L.show(L.play(L.solution({guard2: null}), {limit: 260}));
console.log('TRY 6, the glider to the first and nothing to hold the band');
L.show(L.play([{n: 'glide', job: 'glide', w: (b) => S(b) && b.y > 296 && b.x < 240}, {n: 'build1', job: 'build', w: (b) => S(b) && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > 55 && b.x < 93}], {limit: 120}));
