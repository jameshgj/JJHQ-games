// The solution played by a fair player with an unsteady hand: every tap at a random sensible place. usage: node jitter.mjs [plays] [seed]
import * as L from './lib.mjs';
const N = +(process.argv[2] || 300), rnd = L.createRandom(+(process.argv[3] || 7)), u = (a, b) => a + (b - a) * rnd(), hist = {}, bad = [];
for (let i = 0; i < N; i++) {
  const p = {glide: u(390, 110), dig: u(298, 250), b1: u(54, 90), b2: u(165, 193), g1: u(272, 405), t2: u(298, 240), sl: u(268, 242), g2: u(190, 52), wait: u(0, 12)}; let t1 = null;
  const r = L.play(L.solution({glide: {w: (b) => b.id === 0 && b.y > 296 && b.y < 305 && b.x < p.glide}, digX: p.dig,
    build1: {retry: true, w: (b) => b.id === 0 && b.dir > 0 && b.y > 360 && b.y < 493 && b.x > p.b1 && b.x < 100}, build2: {retry: true, w: (b) => b.id === 0 && b.dir > 0 && b.y > 461 && b.y < 526 && b.x > p.b2 && b.x < 205},
    g1x: p.g1, hollowNeeds: ['guard1'], tunnel2: {w: (b, s, t) => { if (s.spawned < 10 || s.counts.build || s.lems.some((l) => l.state === 'build')) return false; t1 ??= t; return t > t1 + p.wait && b.dir < 0 && b.y > 334 && b.y < 337 && b.x > 238 && b.x < p.t2; }},
    slant: {w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x > 239 && b.x < p.sl}, g2x: p.g2}), {limit: 400});
  hist[r.home] = (hist[r.home] || 0) + 1; if (r.home < 10) bad.push([r.home, r.lost, Object.entries(p).map(([k, v]) => k + '=' + v.toFixed(1)).join(' '), r.taps.map((t) => t[1] + '@' + t[3] + (t[5] === 'taken' ? '' : '!')).filter((x, i, a) => a.indexOf(x) === i).join(' '), r.left.join(' ')]);
}
console.log('plays', N, 'home counts', JSON.stringify(hist)); for (const b of bad.slice(0, 12)) console.log(b.join(' | '));
