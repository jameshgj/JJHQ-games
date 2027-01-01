// 2c: guard on #k, glider on #k, at every x of the run. 2d: a guard on the first, answered in two orders and with several delays.
import {R, F as F0} from './mine.mjs'; import {quick, auto, onRun, stairUnderLip} from './auto.mjs'; const F = +(process.env.DT) || F0;
const below = {gx: 999, gl: 999, bx: 300, wait: 0.5};      // my player only builds, tunnels and sends the guard walking
const fin = (s, each) => { while (!s.over && !s.hopeless && s.time < 170) { each?.(s); auto(s, below); R.step(s, F); } return s.home; };
const ranges = (a) => { const out = []; for (const [x, h] of a) { const l = out[out.length - 1]; if (l && l[2] === h) l[1] = x; else out.push([x, x, h]); } return out.map((r) => `${r[0]}-${r[1]}:${r[2]}`).join(' '); };
for (const k of [1, 2, 3, 4]) { const r = []; for (let x = 87; x <= 285; x += +(process.env.DX) || 2) { let g = 0, gd = 0; const s = quick(); r.push([x, fin(s, (s) => { const a = s.lems[0], b = s.lems[k]; if (!gd && a && a.x > 120) gd = R.give(s, a, 'glide'); if (!g && b && b.x >= x && b.dir > 0) g = R.give(s, b, 'guard'); })]); } console.log('2c guard on number', k + 1, 'x:home', ranges(r)); }
for (const k of [0, 1, 2, 3]) { const r = []; for (let x = 87; x <= 285; x += +(process.env.DX) || 2) { let g = 0, gd = 0; const s = quick(); r.push([x, fin(s, (s) => { const a = s.lems[k], b = s.lems[k + 1]; if (!gd && a && a.x >= x) gd = R.give(s, a, 'glide'); if (!g && b && b.x >= 262) g = R.give(s, b, 'guard'); })]); } console.log('2c glider on number', k + 1, 'x:home', ranges(r)); }
const tally = {}, bad = [];
for (const order of ['glide,guard', 'guard,glide']) for (const d1 of [0.5, 1, 2, 4, 8]) for (const d2 of [0.5, 1.5]) for (let x = 87; x <= 285; x += +(process.env.DX) || 3) {
  const s = quick(); let t0 = 0, n = 0, second = null; const near = (s) => s.lems.filter((b) => onRun(b) && b !== s.lems[0] && b.state === 'walk' && b.x < s.lems[0].x).sort((a, b) => b.x - a.x)[0];
  const home = fin(s, (s) => { const a = s.lems[0]; if (!a) return; if (n === 0) { if (a.x >= x && R.give(s, a, 'guard')) { n = 1; t0 = s.time + d1; } return; }
    if (n > 3 || s.time < t0) return; const act = n === 3 ? 'free' : order.split(',')[n - 1];
    if (act === 'glide' ? R.give(s, a, 'glide') : act === 'guard' ? near(s) && R.give(s, second = near(s), 'guard') : R.release(s, a)) { n++; t0 = s.time + d2; } });
  tally[home] = (tally[home] || 0) + 1; if (home < 10) bad.push(`${order} first at ${x} wait ${d1}/${d2} second at ${second ? second.x.toFixed(0) : '-'}: ${home}`); }
console.log('2d home -> tries', JSON.stringify(tally), 'not ten:', bad.length); const nb = bad.filter((b) => !/first at (87|90|93|96|99)/.test(b)); console.log('   beyond x 99:', nb.length, nb.slice(0, 12).join(' ; ')); console.log('   near the burrow:', bad.filter((b) => !nb.includes(b)).slice(0, 14).join(' ; '));
