// claim h: the designers' own solution (demo.js, nextTap as tests/sim.mjs uses it) and my bot at 20, 30, 60 and odd steps
import {level, mask, createGame, step, give, release} from './lib.mjs';
import {nextTap} from '/home/claude/work/critter/engine/replay.js';
import demo from '/home/claude/work/critter/levels/long-winter/demo.js';
import {game, word} from './bot.mjs';
for (const fps of [15, 20, 24, 30, 45, 50, 60, 90, 120]) {
  const s = createGame(level, mask); s.script = {}; let next = 0;
  while (!s.over && s.time < 300) { if (s.time >= next) { const t = nextTap(s, demo); if (t) { if (t.release) release(s, t.b); else if (!give(s, t.b, t.job)) console.log('  refused', t.job, s.refusal.text); next = s.time + 0.3; } } step(s, 1 / fps); }
  const r = game({fps}); console.log(`${fps} fps: demo ${s.home} home, ${s.lost} lost at ${s.time.toFixed(1)} s; my bot ${word(r)} at ${r.t} s`);
}
