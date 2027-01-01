// fault 2: how far apart must the band come out (in memory only) for the scout to be ahead of #1 all along the ledge?
import {level, mask, createGame, step, give} from './lib.mjs';
for (const every of [1.5, 2, 2.25, 2.5, 2.75, 3]) { const s = createGame({...level, spawn: {...level.spawn, every}}, mask); let behind = 0, n = 0;
  while (s.time < 20) { const [a, b] = s.lems; if (a && !a.glide && a.x > 120) give(s, a, 'glide'); if (b && b.state === 'walk' && b.y === 408 && b.x < 337.9) { n++; if (a.alive && (a.y < 408 || a.x < b.x)) behind++; } step(s, 1 / 30); }
  console.log(`one out every ${every} s: the scout is behind #1 for ${Math.round(100 * behind / n)}% of #1's ${(n / 30).toFixed(1)} s on the ledge`); }
