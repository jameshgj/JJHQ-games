import {game, walk, where} from './bot.mjs';
let r = game({pit: false, guard: false, max: 60}); console.log('no hold: deaths at', r.deaths.map((d) => d.t).join(' '));
for (const X of [430, 400, 380, 374, 360, 350]) { let cat = null; r = game({pit: false, guard: false, max: 60, buildX: X, glideX: 70, extra: (s) => { if (!cat && s.grid.stair[Math.floor(560) * 480 + 338] === undefined) return; if (!cat) for (let y = 480; y < 600; y++) if (s.grid.stair[y * 480 + 338]) { cat = s.time; break; } }}); console.log(`Build at x<=${X}: the catch stands under the lip at`, cat?.toFixed(2)); }
