// How far apart are the left scout (first one back) and the next one behind it, on the way to the left edge? And what does a Guard on the wrong one of the two cost?
import {level} from './lib.mjs'; import {game} from './player.mjs';
for (const sx of [240, 330]) { level.spawn.x = sx; for (const gRx of [300, 380, 400, 420]) { if (gRx < sx) continue; const g = {}; 
  game({scoutX: sx + 5, gRx, glLx: gRx - 9, gLx: -1}, {until: 30, hook: (s) => { const a = s.lems.find((b) => b.id === 2), b = s.lems.find((b) => b.id === 3); if (!a || !b || a.dir > 0 || b.dir > 0 || a.y !== 330 || b.y !== 330) return; for (const x of [240, 200, 170]) if (g[x] === undefined && Math.min(a.x, b.x) <= x) g[x] = +(b.x - a.x).toFixed(1); } });
  const near = [240, 220, 200, 180, 170, 162, 158].map((x) => x + ':' + game({scoutX: sx + 5, gRx, glLx: gRx - 9, gLx: x}, {dt: 1 / 50}).home + 'h').join(' ');
  console.log(`burrow ${sx}, right Guard ${gRx}: next one is behind the scout by (units) at x ${JSON.stringify(g)} | Guard on the next at x ${near}`); } }
