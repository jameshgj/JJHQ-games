// The candidates of c5, with a cleverer rescue: the spare Tunnel from the pit, any later Build on the balcony, any Slant/Tunnel left anywhere sensible
import {R, game, clone, until, res, play, policy, pos} from './pol.mjs';
import {stages} from './c5.mjs';
function smart(v) { const P = policy({bx: v.bx ?? 302}); return (s) => { P(s); const L = s.lems.filter((b) => b.alive && b.state === 'walk' && !b.aim && b.turn <= 0);
  if (s.counts.tunnel > 0 && s.cave && v.t2) { const c = L.find((b) => b.dir > 0 && b.y > 538 && b.x < 204); if (c) R.give(s, c, 'tunnel'); }
  if (v.any && s.counts.build > 0 && s.built2 === undefined) { const c = L.filter((b) => b.dir > 0 && b.y > 535 && b.x >= v.any && b.x < 372).sort((a, b) => b.x - a.x)[0]; if (c && R.give(s, c, 'build')) s.built2 = 1; } }; }
const V = []; for (const t2 of [true, false]) for (const any of [0, 302, 330, 355]) V.push({t2, any});
export const best = (s) => { let m = -1, how; for (const v of V) { const c = clone(s), h = play(c, smart(v), 200); if (h > m) { m = h; how = v; } if (m >= 10) break; } return [m, how]; };
if (process.argv[1].endsWith('c5b.mjs')) main(); function main() {
const o = stages(310, 140);
// (1) Slant inside the tunnel, on someone walking right, from the opening on
for (const [st, lab] of [['D', 'tunnel being dug or just open'], ['E', 'stair begun']]) { const r = {}; for (let x = 108; x <= 200; x += 6) { const s = clone(o[st][0]), P = policy({bx: st === 'D' ? 302 : 302}); let b; const t0 = s.time; while (s.time - t0 < 24 && !(b = s.lems.find((b) => b.state === 'walk' && !b.aim && b.turn <= 0 && b.dir > 0 && b.x >= x && b.x < x + 4 && b.y > 528 && b.y < 540))) { P(s); R.step(s, 1 / 30); } if (!b) continue; const ok = R.give(s, b, 'slant'); const k = ok ? best(s)[0] + ' home' : 'refused'; (r[k] ||= []).push(x); } console.log('slant > in the tunnel,', lab, JSON.stringify(r)); }
// (2) the second Build, on the stair itself
const r = {}, ex = []; for (const k of [0, 1, 2, 3]) for (let x = 312; x <= 436; x += 4) { const s = clone(o.E[0]), P = policy(); let b; const t0 = s.time; const builder = s.lems.find((b) => b.state === 'build').id; const ord = [];
  while (s.time - t0 < 40 && !s.over) { for (const q of s.lems) if (q.alive && q.state === 'walk' && q.dir > 0 && q.y < 541 && q.y > 505 && q.x > 306 && !ord.includes(q.id)) ord.push(q.id); b = s.lems.find((q) => q.id === ord[k]); if (b && b.alive && b.state === 'walk' && b.dir > 0 && b.turn <= 0 && b.x >= x) break; b = null; P(s); R.step(s, 1 / 30); }
  if (!b) continue; const y = b.y, ok = R.give(s, b, 'build'); const key = ok ? best(s)[0] + ' home' : 'refused:' + s.refusal.text; (r['#' + (k + 1) + ' ' + key] ||= []).push(x + '/' + y.toFixed(0)); }
console.log('second Build on the stair (x/y of the tap):'); for (const [k, v] of Object.entries(r).sort()) console.log('  ', k, v.length, v.slice(0, 32).join(' '));
}
