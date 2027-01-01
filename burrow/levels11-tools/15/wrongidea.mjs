// THE TEMPTING WRONG IDEAS: what happens when the second stair goes to a lemming that comes back (to bridge the shaft), by place
import {R, G, fresh, play, walker, on} from './lib15.mjs';
for (const x of [190, 150, 130, 110, 90, 75, 60, 56]) { let done = null; const r = play({limit: 200, o: {off: ['dig', 'tunnel']}, each: (s, c) => { if (!c.b1 || done) return; const b = s.lems.find((l) => walker(l) && l.dir < 0 && on(l, G.H, 2) && l.x <= x && l.x > x - 4); if (b) { done = R.give(s, b, 'build') ? 'built by #' + b.id : s.refusal.text; c.b2 = {forced: 1}; } }});
  const where = {}; for (const b of r.s.lems) if (b.alive) { const z = b.y > G.T + 10 ? 'in the gap' : b.y > G.L2 - 5 ? 'cellar' : 'above'; where[z] = (where[z] || 0) + 1; }
  console.log('second stair at x ' + x + ', walking left: ' + done + ' -> home ' + r.home + ', lost ' + r.lost + ', ' + (r.stuck ? 'the game says stuck' : 'running') + ' at ' + r.time.toFixed(0) + ' s; left: ' + JSON.stringify(where)); }
