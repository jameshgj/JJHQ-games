// Part 3: each of the solution's own taps at every sensible place and for the 1st, 2nd, 3rd, 4th lemming that could take it. usage: node windows.mjs [steps a second]
import * as L from './lib2.mjs';
const dt = 1 / +(process.argv[2] || 30); let plays = 0; const P = (o) => { plays++; return L.play(o, {dt, maxT: 330, quietFor: 1, stopWhen: (s) => s.lost > 6}); };
const line = (t, xs, f) => { const row = [], n = {}; for (const x of xs) { const r = f(x); row.push(x + ':' + r.home + (r.lost ? '(-' + r.lost + ')' : '')); n[r.home] = (n[r.home] || 0) + 1; } const all = new Set(row.map((a) => a.split(':')[1])); console.log(t.padEnd(40), all.size === 1 ? 'all ' + [...all][0] + ' home, ' + xs.length + ' places ' + xs[0] + '..' + xs[xs.length - 1] : row.join(' ')); };
const range = (a, b, s) => { const o = []; for (let x = a; s > 0 ? x <= b : x >= b; x += s) o.push(+x.toFixed(2)); return o; };
for (const by of [1, 2, 3, 4]) line('Dig by number ' + (by + 1) + ', x', range(297.5, 249.5, -4), (x) => P({dig: {w: (b) => b.id === by && L.room(b) === 'run patch' && b.x < x}}));
line('glider to number 1, x', range(408, 102.5, -18), (x) => P({glide: {w: (b) => b.id === 0 && b.x <= x}}));
line('glider to number 1 in mid-fall, y', range(266, 460, 24), (y) => P({glide: {free: true, w: (b) => b.id === 0 && b.state === 'fall' && b.y >= y && b.x < 103}}));
line('first Build, x', range(47.2, 94.6, 1.5), (x) => P({build1: {w: (b) => b.glide && b.dir > 0 && L.room(b) === 'rocks 1' && b.x >= x}}));
line('second Build, x', range(151.2, 198.6, 1.5), (x) => P({build2: {w: (b) => b.glide && b.dir > 0 && b.x >= x && b.x < 217 && b.y < 556}}));
line('first Guard: the scout, ice floor x', range(278, 408, 6), (x) => P({P: {g1x: x}}));
for (const nth of [1, 2, 3, 4]) line('first Guard: scout let go, band nr ' + nth + ', x', [282, 310, 340, 370, 400], (x) => { const seen = new Set(); return P({guard1: {need: ['tunnel2'], w: (b) => { if (b.glide || b.dir < 0 || L.room(b) !== 'ice floor' || b.x < x) return false; seen.add(b.id); return seen.size === nth; }}, tunnel2: {need: ['build2']}}); });
line('Tunnel out of the hollow, x', range(297, 244, -6), (x) => P({tunnel2: {w: (b, s) => s.spawned >= 10 && b.dir < 0 && L.room(b) === 'hollow' && Math.abs(b.x - x) < 1.2}}));
line('Slant, x', range(269.6, 239.6, -1.5), (x) => P({P: {slx: x}}));
for (const nth of [1, 2, 3, 4]) line('second Guard: nr ' + nth + ' down, x', [210, 190, 160, 130, 100, 80, 60, 53], (x) => { const seen = new Set(); return P({guard2: {w: (b) => { if (b.dir > 0 || b.y < 811 || b.y > 813 || b.x > x || b.x < 50.5) return false; seen.add(b.id); return seen.size === nth; }}}); });
console.log('plays', plays, 'step 1/' + Math.round(1 / dt));
