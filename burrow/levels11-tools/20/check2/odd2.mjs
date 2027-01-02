// Random games on the new shape (half of them follow the solution for a while): a body in the ground, a walker over nothing, a game that is neither over nor stuck long after the last tap.
// usage: node odd2.mjs [games] [seed] [seconds]
import * as L from './lib2.mjs';
const N = +(process.argv[2] || 200), rnd = L.createRandom(+(process.argv[3] || 3)), secs = +(process.argv[4] || 120), odd = {}, hist = {}, ends = {}, t00 = Date.now(); let g = 0;
for (; g < N && Date.now() - t00 < secs * 1000; g++) { const s = L.mk(), list = rnd() < 0.6 ? L.orders().slice(0, 1 + Math.floor(rnd() * 9)) : [], names = {}; let next = 1 + rnd() * 8, last = 0; const log = [], calm = rnd() < 0.5;
  while (!s.over && s.time < 420) {
    for (const o of list) { if (o.n in names || (o.need && !o.need.every((n) => n in names))) continue; const b = s.lems.find((b) => L.walking(b) && o.w(b, s, s.time)); if (b && !o.release && L.give(s, b, o.job)) { names[o.n] = last = s.time; log.push(s.time.toFixed(2) + ' ' + o.job + ' #' + b.id); } }
    if (s.time > next) { next = s.time + rnd() * (calm ? 15 : 4); const b = s.lems[Math.floor(rnd() * s.lems.length)], j = L.JOBS[Math.floor(rnd() * 6)]; if (b && b.alive && rnd() < (s.time < 45 && list.length > 3 ? 0.2 : 0.9)) { const ok = b.state === 'guard' ? L.release(s, b) : L.give(s, b, j); if (ok) { last = s.time; log.push(s.time.toFixed(2) + ' ' + (b.state === 'walk' && j === 'guard' ? 'release' : j) + ' #' + b.id + '@' + Math.round(b.x) + ',' + Math.round(b.y)); } } }
    L.step(s, 1 / 30);
    for (const b of s.lems) if (L.live(b) && (b.state === 'walk' || b.state === 'guard')) { let floor = false; for (let k = 0; k <= 9 && !floor; k++) floor = L.isSolid(s, b.x, b.y + 0.5 + k); if (!floor) (odd['over nothing'] ||= []).push([g, s.time.toFixed(2), b.id, b.state, b.x.toFixed(1), b.y, log.slice(-2).join('; ')]);
      for (const k of [6, 10, 15]) if (L.isSolid(s, b.x, b.y - k) && !L.isStair(s, b.x, b.y - k)) { (odd['body in the ground'] ||= []).push([g, s.time.toFixed(2), b.id, b.state, b.x.toFixed(1), b.y, log.slice(-2).join('; ')]); break; } }
    if (s.stuck || s.guardsOnly) break;
    if (s.spawned >= 10 && s.time - last > 200) { (odd['200 s after the last tap neither over nor stuck'] ||= []).push([g, s.time.toFixed(0), s.lems.filter(L.live).map((b) => '#' + b.id + ' ' + L.room(b) + ' ' + b.state).join(', '), log.join('; ')]); break; } }
  hist[s.home] = (hist[s.home] || 0) + 1; const e = s.over ? 'over' : s.stuck ? 'stuck' : s.guardsOnly ? 'only guards' : 'other'; ends[e] = (ends[e] || 0) + 1; }
console.log('games', g, 'home', JSON.stringify(hist), 'ends', JSON.stringify(ends), ((Date.now() - t00) / 1000).toFixed(0) + ' s'); for (const [k, v] of Object.entries(odd)) { console.log(k, v.length, 'moments in', new Set(v.map((a) => a[0])).size, 'games'); for (const e of v.slice(0, 3)) console.log('   ', e.join(' | ').slice(0, 350)); } if (!Object.keys(odd).length) console.log('nothing odd');
