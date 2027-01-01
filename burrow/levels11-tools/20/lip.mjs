// THE LIP STAYS DEADLY: for every frame the scout can build in his room, how far does one fall from the run's lip once that stair stands?
// (175 kills.) And the same lemming really walked off it. usage: node lip.mjs
import {R, G, F, at, way, fresh, clone, demo, room} from './lib20.mjs';
const s = fresh(), rows = []; let lived = 0, tried = 0;
while (s.time < 40) { demo(s, ['build', 'build2', 'dig']); const b = s.lems[0];
  if (b && room(b) === 'scout' && b.state === 'walk') { const c = clone(s);
    if (R.give(c, c.lems[0], 'build')) { const where = at(c.lems[0]); while (c.lems[0].state === 'build') { for (const l of c.lems) if (l.id > 0) l.alive = false; R.step(c, F); }
      const px = Math.floor(G.mirror ? 480 - G.L1 - .5 : G.L1 + .5); let y = G.SL; while (!c.grid.solid[y * 480 + px]) y++; rows.push([y - G.SL, where]);
      if (rows.length % 6 === 1) { const l = c.lems[0]; Object.assign(l, {x: G.mirror ? 480 - G.L1 + 3 : G.L1 - 3, y: G.SL, dir: G.mirror ? -1 : 1, state: 'walk', glide: false, gliding: false, turn: 0, land: 0, aim: null}); tried++; const t = c.time; while (c.time < t + 6 && l.alive && l.state !== 'dead') R.step(c, F); if (l.alive && l.state !== 'dead') lived++; } } }
  for (const l of s.lems) if (l.id > 0) l.alive = false; R.step(s, F); }
const f = rows.map((r) => r[0]); console.log('stairs tried', rows.length, 'from', Math.min(...rows.map((r) => r[1])).toFixed(1), 'to', Math.max(...rows.map((r) => r[1])).toFixed(1), '| fall from the lip on to them:', Math.min(...f), 'to', Math.max(...f), '| really walked off:', tried, 'lived:', lived);
