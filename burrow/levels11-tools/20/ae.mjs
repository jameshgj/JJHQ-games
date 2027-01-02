// points a to c of "Step 2b" for Level 20. usage: node ae.mjs
import {R, G, F, at, way, fresh, clone, demo, play, room, tally, level, cells, verdict} from './lib20.mjs';
const X = (x) => G.mirror ? 479 - x : x, solid = (x, y) => cells[Math.floor(y) * 480 + X(Math.floor(x))] & 1, hard = (x, y) => cells[Math.floor(y) * 480 + X(Math.floor(x))] & 2;
// a. the two deadly drops are open from the lip down, and their walls are ice or stone
for (const [n, x0, x1, y0] of [['the run\'s lip', G.L1 + 1, G.X1 - 8, G.SL], ['the ice room\'s end', G.a0 + 1, G.a1 - 1, G.C]]) {
  let low = 9999, open = true; for (let x = x0; x < x1; x++) { let y = y0; while (!solid(x, y)) y++; low = Math.min(low, y - y0); if (y - y0 < 100) open = false; }
  let y = y0; const fx = n.startsWith('the run') ? G.L1 : G.a1 - 1; while (!solid(fx, y)) y++; console.log('a.', n + ': the fall at the lip is', y - y0, 'units; open all the way:', open);
}
let soft = 0; for (let y = G.C; y < G.ceilL - 4; y++) for (let x = G.a1; x < G.a1 + 10; x++) if (solid(x, y) && !hard(x, y)) soft++; console.log('a. soft cells in the 10 units of wall beside the deep drop:', soft);
// b. no taps
let s = fresh(), out0 = null; while (!s.over && !s.deaths.length && s.time < 60) { R.step(s, F); if (out0 === null && s.lems.length) out0 = s.time; }
console.log('b. no taps: first one out at', out0.toFixed(1), 's, first death', (s.deaths[0].t - out0).toFixed(1), 's later; the fourth', (() => { while (s.deaths.length < 4) R.step(s, F); return (s.deaths[3].t - out0).toFixed(1); })(), 's');
// the last moment for each of the first taps that still brings all ten home
for (const [key, job, who] of [['dig', 'dig', 1], ['glide', 'glide', 0]]) { const g = fresh(); let last = null, first = null; while (g.time < 20) { demo(g, [key]); const b = g.lems[who]; if (b?.alive && b.state === 'walk') { const c = clone(g); if (R.give(c, c.lems[who], job)) { c.sent[key] = 1; play(c); if (c.home === 10) { first ??= g.time; last = g.time; } } } R.step(g, F); } console.log('b.', key, 'by number', who + 1, ': ten home from', (first - out0).toFixed(1), 'to', (last - out0).toFixed(1), 's after the first one is out'); }
// who digs? and c for the run's lip: the 2nd, 3rd, 4th, 5th lemming
for (const who of [0, 1, 2, 3, 4]) { const g = fresh(), r = []; while (g.time < 25) { demo(g, ['dig']); const b = g.lems[who]; if (b?.alive && b.state === 'walk' && at(b) > 150) { const c = clone(g); if (R.give(c, c.lems[who], 'dig')) { c.sent.dig = 1; play(c); r.push(c.home + ' home' + (c.deaths.length ? ' ' + c.deaths.length + ' lost' : '')); } } R.step(g, F); } console.log('c. the Dig by number', who + 1, ':', tally(r)); }
// c. the first guard. First with the scout, anywhere in the ice room
{ const g = fresh(), r = []; while (!g.lems.length || g.time < 60) { demo(g, ['guard']); const b = g.lems[0]; if (b?.alive && b.state === 'walk' && room(b) === 'ice') { const c = clone(g); if (R.give(c, c.lems[0], 'guard')) { c.sent.guard = 1; play(c); r.push(verdict(c)); } } R.step(g, F); } console.log('c. first guard = the scout, every frame in the ice room:', tally(r)); }
// then with the band: the scout is let go (it floats home), the hollow is opened, and the guard is given to the 1st..4th one that comes
{ const g = fresh(); while (!(g.lems[0] && !g.lems[0].alive)) { demo(g, ['guard']); R.step(g, F); if (g.time > 120) break; }
  console.log('   the scout let go: home', g.home, 'at', g.time.toFixed(1)); 
  while (!g.sent.tunnel2) { const b = g.lems.find((l) => l.alive && l.state === 'walk' && room(l) === 'hollow' && way(l) > 0 && at(l) > G.p0); if (b && R.give(g, b, 'tunnel')) g.sent.tunnel2 = 1; R.step(g, F); }
  const res = {1: [], 2: [], 3: [], 4: []}, came = []; let t0 = null, t1 = null, n = 0;
  while (g.time < 200 && g.deaths.length < 4) { for (const b of g.lems) if (b.alive && b.state === 'walk' && room(b) === 'ice' && way(b) > 0 && !came.includes(b.id)) { came.push(b.id); t0 ??= g.time; }
    if (n++ % 3 === 0) for (const k of [1, 2, 3, 4]) { const id = came[k - 1]; if (id === undefined) continue; const b = g.lems[id]; if (!b.alive || b.state !== 'walk' || room(b) !== 'ice') continue; const c = clone(g); if (R.give(c, c.lems[id], 'guard')) { c.sent.guard = 1; play(c); res[k].push(c.home + ' home'); if (k === 1) t1 = g.time; } }
    demo(g, ['guard', 'tunnel2']); R.step(g, F); }
  for (const k of [1, 2, 3, 4]) console.log('c. first guard = number', k, 'of the band in the ice room (the scout already home):', tally(res[k])); console.log('   seconds for the first of them:', (t1 - t0).toFixed(1)); }
