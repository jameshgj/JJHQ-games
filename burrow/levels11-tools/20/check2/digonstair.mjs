// The Dig still in the tray (a Guard holds the band in the run), and given to the scout on its stairs: taken, and then? Given back, or spent, or something cut?
// And the second Build given to the scout while it still stands on a first stair that was begun near the foot of the rocks: how long is that possible, and what is left after it?
import * as L from './lib2.mjs';
const out = {}, add = (k, v) => (out[k] ||= []).push(v);
const head = L.orders({dig: null, build1: null, tunnel1: null, build2: null, guard1: null, tunnel2: null, slant: null, guard2: null, extra: [{n: 'top', job: 'guard', w: (b) => b.id === 1 && b.x < 200 && b.y < 331}]});
const root = L.carry(L.mk(), head, {stopWhen: (s) => L.room(s.lems[0]) === 'rocks 1' && s.lems[0].dir > 0 && s.lems[0].state === 'walk'}).s;
const solid = (s) => s.grid.solid.reduce((a, v) => a + v, 0);
function scan(c, tag, until) { for (let n = 0; n < 900 && !until(c); n++) { const b = c.lems[0]; if (L.walking(b)) for (const j of ['dig', 'build']) { if (!c.counts[j]) continue; const t = L.clone(c, true); if (!L.give(t, t.lems[0], j)) continue; const q = L.clone(c), n0 = solid(q); L.give(q, q.lems[0], j); for (let i = 0; i < 900; i++) { L.step(q, 1 / 30); if (L.walking(q.lems[0]) && i > 30) break; } for (let i = 0; i < 60; i++) L.step(q, 1 / 30);
    add(`${tag}: ${j} ${b.dir > 0 ? 'R' : 'L'} in ${L.room(b)}${L.isStair(c, b.x, b.y + 0.5) ? ' on the stair' : ''} => ${q.counts[j] === c.counts[j] ? 'given back' : 'SPENT'}, ground cells ${solid(q) - n0 === 0 ? 'unchanged' : 'changed by ' + (solid(q) - n0 > 0 ? '+' : '-')}, scout then in ${L.room(q.lems[0])}`, b.x); } L.step(c, 1 / 30); } }
for (const s = L.clone(root); s.lems[0].dir > 0 && s.lems[0].x < 107; L.step(s, 1 / 30)) { const c = L.clone(s); if (!L.walking(c.lems[0]) || !L.give(c, c.lems[0], 'build')) continue; while (c.lems[0].state === 'build') L.step(c, 1 / 30);
  scan(c, 'first stair', (q) => q.lems[0].x > 128);
}
for (const bx of [55, 75, 91]) { const r = L.carry(L.clone(root), L.orders({P: {b1: bx}, dig: null, build2: null, glide: null}), {names: {glide: 1}, stopWhen: (s) => s.counts.tunnel === 1 && s.lems[0].state === 'walk' && s.lems[0].x > 150}).s;
  for (const s = L.clone(r); s.lems[0].x < 205 && s.time < 80; L.step(s, 1 / 30)) { const c = L.clone(s); if (!L.walking(c.lems[0]) || !L.give(c, c.lems[0], 'build')) continue; while (c.lems[0].state === 'build') L.step(c, 1 / 30); scan(c, 'second stair', (q) => q.lems[0].y > 530); } }
for (const [k, v] of Object.entries(out)) console.log(v.length + 'x x ' + Math.min(...v).toFixed(1) + '..' + Math.max(...v).toFixed(1) + '  ' + k);
