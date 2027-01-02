// The fault: the second stair begun in the mouth of the scout's tunnel (the first 8 units after it comes out), the hollow opened as it should be, and the Slant given to one of the band that
// walks by there. It is taken, spent in one step, and nobody can leave the ice room any more. usage: node mouthslant.mjs [second stair at x, 151..158.5] [the one that takes the Slant, 1..9] [steps a second]
// CHECK_MASK=<map> plays another map: node lintel.mjs writes one with the cure.
import * as L from './lib2.mjs';
const x = +(process.argv[2] || 153), id = +(process.argv[3] || 2), dt = 1 / +(process.argv[4] || 30);
const o = {build2: {w: (b) => b.glide && b.dir > 0 && b.x >= x && b.x < 217 && b.y < 556}}, mouth = {n: 'slant', job: 'slant', once: false, need: ['tunnel2'], w: (b) => b.id === id && b.x < 167 && b.x > 150 && b.y > 480 && b.y < 493};
const good = L.play(o, {dt}), bad = L.carry(L.mk(), L.orders(o).map((a) => (a.n === 'slant' ? {...a, ...mouth} : a)), {dt, maxT: 300});
console.log('as it should be:', L.tell(good)); console.log('Slant at the mouth:', L.tell(bad)); console.log('   ' + bad.taps.filter((t) => ['build2', 'slant'].includes(t[1])).map((t) => t.join(' ')).join('; '));
