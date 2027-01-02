// What the left Guard's stretch would be with the burrow elsewhere or a quicker file of critters: in memory only, no file is changed
import {level} from './lib.mjs'; import {game} from './player.mjs';
for (const [sx, every, gRx] of [[240, 1.5, 380], [240, 1.5, 410], [330, 1.5, 410], [330, 1, 410], [350, 1, 410], [240, 0.9, 410]]) { level.spawn.x = sx; level.spawn.every = every; const none = game({scoutX: 1e9, gRx: 1e9, glLx: -1, gLx: -1, tunnel: false, buildX: 1e9}, {until: 30}); let out = [], prev, from, last; const pl = {scoutX: sx + 10, gRx, glLx: gRx - 9};
  for (let x = gRx - 10; x >= 158; x -= 4) { const r = game({...pl, gLx: x}, {dt: 1 / 50}), k = r.home + 'h'; if (k !== prev) { if (prev) out.push(`${from}..${last} ${prev}`); prev = k; from = x; } last = x; } out.push(`${from}..${last} ${prev}`);
  console.log(`burrow ${sx} every ${every}s right Guard ${gRx}: first death ${none.died[0]?.[0]}s | left Guard given at x: ${out.join(', ')}`); }
