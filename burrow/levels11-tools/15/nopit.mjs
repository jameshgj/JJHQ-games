// CAN IT BE PASSED WITHOUT THE PIT? Outside the snow patch no Dig and no Tunnel is ever taken, so a play without the pit is two Builds and nothing else.
// 1. the first stair by lemming 0, 1, 2 or 3 (those before it drown) at every frame it is on the shore, the second over the gap by the able player.
// 2. the first stair at some places, the SECOND given to every walker at every n-th frame, anywhere. Prints the most that get home.
// usage: node nopit.mjs [n=6] [dt,dt,...]
import {R, G, fresh, clone, play, zone, walker} from './lib15.mjs';
const n = +(process.argv[2] || 6), dts = (process.argv[3] || '1/30,1/60,1/20').split(',').map(eval);
const shore = (b) => walker(b) && b.dir > 0 && Math.abs(b.y - G.S) < 3 && b.x >= G.P && b.x < G.W1 + 8;       // to the very water
for (const dt of dts) for (const id of [0, 1, 2, 3]) { const h = {}, back = {}; let best = null; const s = fresh();
  while (s.time < 40 && !s.over) { const b = s.lems[id]; if (b && !b.alive) break;
    if (b && shore(b)) { const q = clone(s), g = q.lems[id], x = g.x; if (R.give(q, g, 'build')) { const r = play({s: q, c: {back: [], b1: {forced: 1}}, dt, o: {off: ['dig']}}); h[r.home] = (h[r.home] || 0) + 1; back[r.c.back.length] = (back[r.c.back.length] || 0) + 1; if (!best || r.home > best.home) best = {home: r.home, x: +x.toFixed(2), t: +s.time.toFixed(2)}; } }
    R.step(s, dt); }
  console.log('dt ' + dt.toFixed(4) + ', first stair by #' + id + ': homes ' + JSON.stringify(h) + ', came back ' + JSON.stringify(back) + ', best ' + JSON.stringify(best)); }
let plays = 0; const tot = {}; let top = {home: -1};
for (const [id, xs] of [[0, [318.5, 330, 342, 354, 366, 377.5]], [1, [330, 360]], [2, [345]]]) for (const x of xs) { const dt = 1 / 30, s = fresh(), c = {back: []}; let b1 = false, fr = 0, max = -1, k = 0;
  while (s.time < 70 && !s.over && !s.stuck) { const b = s.lems[id]; if (!b1 && b && shore(b) && b.x >= x) { b1 = R.give(s, b, 'build'); if (!b1) break; }
    if (b1 && fr++ % n === 0) for (const w of s.lems) if (walker(w)) { const q = clone(s); if (!R.give(q, q.lems[w.id], 'build')) continue; const r = play({s: q, c: {back: [], b1: {forced: 1}, b2: {forced: 1}}, dt, o: {off: ['dig', 'tunnel']}}); plays++; k++; tot[r.home] = (tot[r.home] || 0) + 1; max = Math.max(max, r.home); if (r.home > top.home) top = {home: r.home, by: w.id, x: +w.x.toFixed(1), y: Math.round(w.y), t: +s.time.toFixed(2), first: id + '@' + x, where: zone(s, w)}; }
    R.step(s, dt); }
  console.log('first stair by #' + id + ' at ' + x + ', the second anywhere: ' + k + ' plays, most home ' + max); }
console.log('second stair anywhere: ' + plays + ' plays, homes ' + JSON.stringify(tot) + ', the best ' + JSON.stringify(top));
