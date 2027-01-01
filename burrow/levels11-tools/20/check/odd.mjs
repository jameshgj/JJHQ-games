// Part 5: random games (taps and releases on anyone, anywhere), looking for what should never be seen: a walker with no floor, a body inside ground,
// a game in which nothing moves on any more that is neither over, nor stuck, nor only guards; and who sits where at the end.
// usage: node odd.mjs [games] [seed]
import * as L from './lib.mjs';
const N = +(process.argv[2] || 200), rnd = L.createRandom(+(process.argv[3] || 11)), W = 480, hist = {}, odd = {}, ends = {};
const note = (k, e) => { (odd[k] ||= []).push(e); };
for (let g = 0; g < N; g++) {
  const s = L.createGame(L.level, L.cells); let next = 1 + rnd() * 6, taps = 0, last = 0; const log = [];
  const bias = rnd() < 0.5;     // half the games follow the intended order for the first part, so that the lower rooms are reached
  const sol = bias ? L.solution(rnd() < 0.5 ? {guard2: null, slant: null} : {}).slice(0, 4 + Math.floor(rnd() * 5)) : [], done = {};
  while (!s.over && s.time < 400) {
    for (const o of sol) { if (done[o.n] || (o.need && !o.need.every((n) => done[n]))) continue; const b = s.lems.find((b) => L.live(b) && (o.release ? b.state === 'guard' : L.walking(b)) && o.w(b, s, s.time)); if (b && (o.release ? L.release(s, b) : L.give(s, b, o.job))) done[o.n] = last = s.time; }
    if (s.time > next && s.lems.length) { next = s.time + rnd() * (bias ? 12 : 5); const b = s.lems[Math.floor(rnd() * s.lems.length)], j = L.JOBS[Math.floor(rnd() * 6)]; if (b.alive && rnd() < (s.time < 45 && bias ? 0.15 : 0.8)) { const ok = b.state === 'guard' ? (rnd() < 0.3 && L.release(s, b)) : L.give(s, b, j); if (ok) { last = s.time; taps++; log.push(s.time.toFixed(1) + ' ' + j + ' #' + b.id + '@' + Math.round(b.x) + ',' + Math.round(b.y)); } } }
    L.step(s, 1 / 30);
    for (const b of s.lems) if (L.live(b) && b.state === 'walk') {
      const i = Math.floor(b.x), c = (y) => s.grid.solid[Math.floor(y) * W + i] && !s.grid.stair[Math.floor(y) * W + i];
      let floor = false; for (let k = 0; k <= 9; k++) if (s.grid.solid[Math.floor(b.y + 0.5 + k) * W + i]) floor = true; if (!floor) note('walker over nothing', [g, s.time.toFixed(2), b.id, b.x.toFixed(1), b.y, log.slice(-2).join('; ')]);
      if (c(b.y - 10) || c(b.y - 15)) note('body in the ground', [g, s.time.toFixed(2), b.id, b.x.toFixed(1), b.y, log.slice(-2).join('; ')]);
    }
    if (s.stuck || s.guardsOnly) break;
    if (s.spawned >= 10 && s.time - last > 200) { note('200 s with no tap, neither over nor stuck', [g, s.time.toFixed(0), s.lems.filter(L.live).map((b) => b.id + b.state + '@' + Math.round(b.x) + ',' + Math.round(b.y)).join(' '), log.join('; ')]); break; }
  }
  hist[s.home] = (hist[s.home] || 0) + 1; const e = s.over ? 'over' : s.stuck ? 'stuck' : s.guardsOnly ? 'only guards' : 'other'; ends[e] = (ends[e] || 0) + 1;
}
console.log('games', N, 'home', JSON.stringify(hist), 'ends', JSON.stringify(ends)); for (const [k, v] of Object.entries(odd)) { console.log(k, v.length, 'moments in', new Set(v.map((e) => e[0])).size, 'games'); for (const e of v.slice(0, 3)) console.log('   ', e.join(' | ').slice(0, 400)); }
