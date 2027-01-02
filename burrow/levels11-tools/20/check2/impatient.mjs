// The scout let go (it floats home), and the player taps Guard again and again on the first of the band from the moment it drops off the shelf ("It is busy falling") until the tap takes.
// A tap every 0.2 to 0.5 s. usage: node impatient.mjs [plays] [who: band | scout | last (the second Guard, in the last room)]
import * as L from './lib2.mjs';
const N = +(process.argv[2] || 200), who = process.argv[3] || 'band', rnd = L.createRandom(9), u = (a, b) => a + (b - a) * rnd(), hist = {}; let low = 0, lost = 0;
for (let i = 0; i < N; i++) { const every = u(0.2, 0.5), off = u(0, every); let first = null, next = 0;
  const falls = (ok) => (b, s, t) => { if (!ok(b)) return false; if (!first) { first = b; next = t + off; } if (b !== first || t < next) return false; next += every; return true; };
  const P = {b1: u(50, 92), b2: u(161, 196), dx: u(296, 252), slx: u(269, 242), g1x: u(284, 400)};
  const o = who === 'last' ? {guard2: {free: true, w: falls((b) => b.y > 690 && b.y < 813 && b.x < 260 && b.x > 50 && !b.glide)}} : who === 'scout' ? {guard1: {free: true, w: falls((b) => b.glide && b.x > 277.9 && b.y > 520 && b.y < 633 && b.x < 400)}} : {guard1: {free: true, need: ['tunnel2'], w: falls((b) => !b.glide && b.x > 277.9 && b.y > 520 && b.y < 633 && b.x < 400)}, tunnel2: {need: ['build2']}};
  const r = L.play({P, ...o}, {maxT: 300, quietFor: 1}); hist[r.home] = (hist[r.home] || 0) + 1; if (r.home < 8) low++; lost += r.lost; }
console.log(who, 'plays', N, 'home', JSON.stringify(hist), '| level lost in', low, '| dead altogether', lost);
