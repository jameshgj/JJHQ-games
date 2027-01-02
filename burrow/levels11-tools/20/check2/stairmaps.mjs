// The ground as it is after the scout's first stair, begun at every place where it can be: what is then taken, where, on it and round it?
// And after its tunnel and its second stair, begun everywhere. Only places the scout (or the band) can come to are of interest: see `walks` below.
// usage: node stairmaps.mjs 1|2
import * as L from './lib2.mjs';
const which = process.argv[2] || '1', all = {};
const note = (k, x) => (all[k] ||= []).push(x);
// follow one walker and offer it every job at every step (on copies); returns what was taken
function offer(s, id, until, tag) { let n = 0; while (!s.over && !until(s) && n < 30 * 60) { const b = s.lems[id]; if (L.walking(b)) for (const j of ['dig', 'tunnel', 'slant', 'build']) { const onStair = L.isStair(s, b.x, b.y + 0.5), c = L.clone(s, !(j === 'tunnel' && onStair)); c.counts[j] = 1; if (L.give(c, c.lems[id], j)) note(j + (b.dir > 0 ? ' R ' : ' L ') + L.room(b) + (onStair ? ' (on the stair)' : ''), [tag, +b.x.toFixed(1), b.y]); } L.step(s, 1 / 30); n++; } }
if (which === '1') {
  const root = L.carry(L.mk(), L.orders({build1: null, tunnel1: null}), {stopWhen: (s) => L.room(s.lems[0]) === 'rocks 1' && s.lems[0].dir > 0 && s.lems[0].x > 47.0 && s.lems[0].state === 'walk'}).s;
  let n = 0, refused = 0; const ends = {};
  for (const s = L.clone(root); s.lems[0].dir > 0 && s.lems[0].x < 107; L.step(s, 1 / 60)) { const b = s.lems[0]; if (!L.walking(b)) continue; const c = L.clone(s); if (!L.give(c, c.lems[0], 'build')) { refused++; continue; } n++; const at = +b.x.toFixed(1);
    while (c.lems[0].state === 'build') L.step(c, 1 / 30); const e = c.lems[0]; (ends[e.x.toFixed(0) + ',' + e.y] ||= []).push(at);
    offer(c, 0, (q) => false, at); }
  console.log('first stairs', n, 'refused', refused); console.log('the builder ends at (x,y: begun at):'); for (const [k, v] of Object.entries(ends)) console.log('   ', k, v.length + 'x', Math.min(...v) + '..' + Math.max(...v));
} else {
  const root = L.carry(L.mk(), L.orders({build2: null}), {stopWhen: (s) => L.room(s.lems[0]) === 'rocks 2' && s.lems[0].dir > 0 && s.lems[0].state === 'walk'}).s;
  let n = 0, refused = 0; const ends = {};
  // the builder may begin from the mouth of its tunnel too
  const early = L.carry(L.mk(), L.orders({build2: null}), {stopWhen: (s) => 'tunnel1' in {} || (s.counts.tunnel === 1 && s.lems[0].state === 'walk')}).s;
  for (const s = L.clone(early); !(L.room(s.lems[0]) === 'rocks 2' && s.lems[0].x > 208.5) && s.time < 60; L.step(s, 1 / 60)) { const b = s.lems[0]; if (!L.walking(b)) continue; const c = L.clone(s); if (!L.give(c, c.lems[0], 'build')) { refused++; continue; } n++; const at = +b.x.toFixed(1);
    while (c.lems[0].state === 'build') L.step(c, 1 / 30); const e = c.lems[0]; (ends[e.x.toFixed(0) + ',' + e.y] ||= []).push(at);
    offer(c, 0, (q) => q.lems[0].y > 600, at); }
  console.log('second stairs', n, 'refused', refused); console.log('the builder ends at (x,y: begun at):'); for (const [k, v] of Object.entries(ends)) console.log('   ', k, v.length + 'x', Math.min(...v) + '..' + Math.max(...v));
}
console.log('taken on the way from there:'); for (const [k, v] of Object.entries(all).sort()) { const t = v.map((a) => a[0]), x = v.map((a) => a[1]), y = v.map((a) => a[2]); console.log('   ' + k.padEnd(36) + String(v.length).padStart(6) + ' moments, stairs begun at ' + Math.min(...t) + '..' + Math.max(...t) + ' (' + new Set(t).size + '), taken at x ' + Math.min(...x) + '..' + Math.max(...x) + ' y ' + Math.min(...y) + '..' + Math.max(...y)); }
