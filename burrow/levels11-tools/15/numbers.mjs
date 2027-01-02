// The plain numbers of the handoff note: the shaft (a), no taps (b), how long each tap's window is open, the longest falls in the solution.
import fs from 'node:fs';
import {R, G, DIR, cells, fresh, play, walker, on, able} from './lib15.mjs';
const at = (x, y) => cells[y * 480 + x]; let solid = 0, bottom = 0;
for (let x = G.x0 + 1; x < G.L - 1; x++) { let y = G.H - 40; while (!(at(x, y) & 1)) y++; bottom = Math.max(bottom, y); for (let j = G.H; j < y; j++) if (at(x, j) & 1) solid++; }
console.log('a. shaft x ' + G.x0 + ' to ' + G.L + ', floor at ' + bottom + ', ' + (bottom - G.H) + ' below the lip; solid cells in it ' + solid);
for (const dt of [1 / 30, 1 / 60]) { const s = fresh(); let out = null; while (s.time < 40 && !s.over) { R.step(s, dt); if (out === null && s.lems.length) out = s.time; }
  console.log('b. dt ' + dt.toFixed(4) + ': first lemming out at ' + out.toFixed(2) + ' s; deaths after it, in s: ' + s.deaths.map((d) => (d.t - out).toFixed(2) + ' ' + d.how + '@' + d.x).join(', ')); }
// windows: seconds lemming 0 is on the shore; seconds each one that comes back is on the snow; how often a walker is where the second Build is taken
for (const xb1 of [319, 345, 376]) { const on1 = [], snow = new Map(), w2 = []; let t0 = null, sent = null; const seen = [];
  const s = fresh(), c = {back: []}; let b2 = 0, total = 0, gone = 0; const falls = []; const e = s.emit; s.emit = (t, d) => { if (t === 'landed') falls.push(Math.round(d.drop)); e(t, d); };
  while (s.time < 60 && !s.over) { if (t0 === null && s.lems.length) t0 = s.time; able(s, c, {xb1, off: ['tunnel']}); R.step(s, 1 / 60);
    const l = s.lems[0]; if (l && !c.b1 && walker(l) && on(l, G.S, 1.5) && l.x >= G.P) on1.push(s.time - t0);
    for (const b of s.lems) if (b.alive && b.state === 'walk' && b.dir < 0 && on(b, G.H, 2) && b.x > G.PL && b.x < G.PR) { const q = snow.get(b.id) || snow.set(b.id, [s.time - t0, 0]).get(b.id); q[1] = s.time - t0; } }
  console.log('first stair at ' + xb1 + ': back on the snow ' + [...snow].map(([i, q]) => '#' + i + ' ' + q[0].toFixed(1) + '-' + q[1].toFixed(1) + ' s').join(', ') + '; longest fall survived ' + Math.max(...falls)); }
{ const s = fresh(); let a = null, b = null, out = null; while (s.time < 12) { R.step(s, 1 / 120); const l = s.lems[0]; if (l && out === null) out = s.time; if (l && walker(l) && l.y > G.S - 1 && l.x >= G.P && l.alive) { a ??= s.time; b = s.time; } } console.log('lemming 0 on the shore from ' + (a - out).toFixed(2) + ' to ' + (b - out).toFixed(2) + ' s after it came out: ' + (b - a).toFixed(2) + ' s for the first Build'); }
{ // the second Build when nobody hurries: lemming 0 alone in the cellar, where it is taken, pass after pass
  const s = fresh(), c = {back: []}; const spans = []; let open = null; while (s.time < 75 && !s.over) { able(s, c, {xb1: 330, off: ['tunnel'], xb2: -1}); R.step(s, 1 / 60); const l = s.lems[0]; if (!l || l.y < G.L2 || !walker(l)) { continue; }
    const q = {...s, grid: s.grid, lems: s.lems.map((m) => ({...m})), counts: {...s.counts}, emit: () => {}, seen: new Set()}; const ok = s.counts.build > 0 && R.give(q, q.lems[0], 'build'); if (ok && !open) open = [s.time, s.time, l.x, l.x]; else if (ok) { open[1] = s.time; open[3] = l.x; } else if (open) { spans.push(open); open = null; } }
  console.log('second Build taken from lemming 0: ' + spans.map((v) => v[0].toFixed(1) + '-' + v[1].toFixed(1) + ' s (x ' + v[2].toFixed(0) + ' to ' + v[3].toFixed(0) + ')').join(', ')); }
