// Item 3, point e: Guard on the first at gx, then ONE Build at every place and both directions. Who dies with no further tap (until 70 s)?
import {play} from './lib.mjs';
const near = (x, dir, w = 0.6) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir === dir && b.y === 520 && Math.abs(b.x - x) < w) ?? null;
for (const gx of [252, 262, 280, 300, 320, 350, 400, 425]) for (const dir of [-1, 1]) {
  const bad = []; let n = 0, refused = [];
  for (let x = 72; x < gx - 1; x += 1.5) {
    const r = play([{job: 'guard', id: 0, x: gx, dir: 1}, {job: 'build', pick: near(x, dir)}], {until: 70, stopStuck: false});
    n++;
    const b = r.given[1];
    if (b && !b.ok) refused.push(b.x);
    if (r.lost) bad.push({x: b?.x, id: b?.id, t: b?.t, lost: r.lost, who: r.events.filter((e) => e.type === 'lost').map((e) => e.t + 's@' + e.x).join(',')});
  }
  const runs = []; for (const b of bad) { const g = runs.at(-1); if (g && b.x - g.b.x < 4 && g.lost === b.lost) g.b = b; else runs.push({a: b, b, lost: b.lost}); }
  console.log(`guard ${gx}, Build to one walking ${dir > 0 ? 'RIGHT' : 'left'}: ${n} places, refused ${refused.length}${refused.length ? ' (x ' + Math.min(...refused) + '..' + Math.max(...refused) + ')' : ''}, somebody dies at ${bad.length}` +
    (runs.length ? ': ' + runs.map((g) => `x ${g.a.x}..${g.b.x}: ${g.lost} lost (e.g. #${g.a.id + 1} at ${g.a.t}s, ${g.a.who})`).join('; ') : ''));
}
