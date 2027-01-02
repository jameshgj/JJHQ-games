// can anybody build at the hollow's way out? All ten in the hollow (the first one digs), the plug tunnelled; then a Build for every
// walker in the tunnel and its mouth, at every frame. Where does the band land? usage: node twig.mjs
import {R, G, F, at, way, fresh, clone, room, tally} from './lib20.mjs';
const s = fresh(); let dug = 0, bored = 0; const r = [], words = [];
let n = 0;
while (s.time < 34) {
  n++;
  for (const b of s.lems) { if (b.state !== 'walk') continue;
    if (!dug && b.id === 0 && b.y === G.S && at(b) > G.p0 + 18) dug = R.give(s, b, 'dig');
    if (dug && !bored && s.spawned === 10 && room(b) === 'hollow' && way(b) > 0 && at(b) > G.p1) bored = R.give(s, b, 'tunnel'); }
  if (bored && n % 3 === 0) for (const b of s.lems) if (b.alive && b.state === 'walk' && b.y === G.H && at(b) > G.hx1 - 20) {
    const c = clone(s); if (!R.give(c, c.lems[b.id], 'build')) { words.push((way(b) > 0 ? 'away ' : 'back ') + c.refusal.text); continue; }
    while (c.time < s.time + 5) R.step(c, F);
    r.push((way(b) > 0 ? 'away' : 'back') + ' TAKEN; then on the rocks: ' + (c.lems.some((l) => l.alive && at(l) > G.E2 && l.y > G.H + 20) ? 'YES' : 'nobody')); }
  R.step(s, F);
}
console.log('hollow opened:', !!bored, '| refused:', tally(words), '| taken:', tally(r) || 'none');
