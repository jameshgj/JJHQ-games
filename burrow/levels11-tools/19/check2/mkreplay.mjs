import {game} from './bot.mjs'; let b = null, g = 0; const taps = []; let rl = 0, lt = null;
const r = game({fps: 30, guard: false, early: true, extra: (s, api) => { if (!api.w) { const G = api.give, R = api.rel; api.w = 1; api.give = (q, j) => { const ok = G(q, j); if (ok) taps.push(`${j}:${q.id}:${s.time.toFixed(3)}`); return ok; }; api.rel = (q) => { const ok = R(q); if (ok) taps.push(`release:${q.id}:${s.time.toFixed(3)}`); return ok; }; }
  b ??= s.lems.find((q) => q.id > 0 && q.alive && q.state === 'walk' && q.y === 644 && q.x < 222); if (b && !g) g = api.give(b, 'guard') ? s.time : 0;
  if (g && !rl && s.spawned >= 10 && s.lems.every((q) => q === b || !q.alive || q.state === 'exit' || q.y > 655 || (q.y > 620 && q.dir < 0))) { lt ??= s.time; if (s.time > lt + 0.5) rl = api.rel(b); } }});
console.log('node replay.mjs 30 ' + taps.join(' '));
