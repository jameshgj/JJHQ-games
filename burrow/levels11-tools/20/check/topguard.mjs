// The cheat of bypass1.mjs with the first Guard given to other lemmings and at other places of the run.
import * as L from './lib.mjs';
for (const gid of [1, 2, 3]) { const row = []; for (const gx of [408, 390, 350, 310, 270, 230, 190, 150, 115, 104]) { const r = L.play([...L.scoutFirst({gid, gx}),
  {n: 'T', job: 'tunnel', need: ['guardIce'], w: (b) => b.dir < 0 && b.y > 560 && b.y < 603 && b.x <= 264}, {n: 'S', job: 'slant', retry: true, need: ['T'], w: (b) => b.dir > 0 && b.y > 580 && b.y < 600 && b.x >= 200 && b.x < 216},
  {n: 'go', release: true, need: ['S'], w: (b, s) => b.id === 0 && s.lems.every((l) => !L.live(l) || l === b || l.y > 700)}], {limit: 300}); row.push(gx + ':' + r.home); } console.log('first Guard to number', gid + 1, 'at x', row.join(' ')); }
