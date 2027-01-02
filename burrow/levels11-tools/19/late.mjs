// How long can the first two taps wait, and does the solution hold at other frame rates? usage: node late.mjs
import {R, play, once, demo} from './lib.mjs';
for (const dt of [1 / 15, 1 / 20, 1 / 30, 1 / 60, 1 / 120]) { const r = play({dt}); console.log('the solution at ' + Math.round(1 / dt) + ' frames: ' + r.home + ' home'); }
let best = {};
for (let t = 6; t <= 12; t += 0.1) for (const [id, want] of [[1, 10], [2, 9], [3, 8]]) {
  const g = {}, d = {};
  const r = play({skip: ['glide', 'dig'], extra: (s, i) => { once('glide', (b) => b.id === 0 && s.time >= t, g)(s, i); once('dig', (b) => b.id === id && s.time >= t, d)(s, i); }});
  if (g.ok && d.ok && r.home >= want) best[id] = t;
}
for (const [id, t] of Object.entries(best)) console.log('no tap at all before ' + t.toFixed(1) + ' s (' + (t - 0.6).toFixed(1) + ' after the first is out), then Glide and Dig to #' + id + ': ' + (11 - id) + ' home');
// the Guard at the top sent walking at once
for (const x of [200, 300, 330]) { const g = {}; let w = false; const r = play({toEnd: true, end: 120, skip: ['guard', 'dig', 'tunnel'], extra: (s, i) => { once('guard', (b) => b.id === 1 && b.state === 'walk' && b.x >= x, g)(s, i); if (g.ok && !w && s.time > g.t + 3) { R.release(s, s.lems[1]); w = true; } }}); console.log('Guard to #1 at x ' + x + ', sent walking 3 s later: ' + r.lost + ' lost'); }
