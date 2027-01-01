// the last drop, as the rules see it: how far, where they land, and do they crouch (land > 0)
import {level, mask, createGame, step, give} from './lib.mjs'; import {game} from './bot.mjs';
for (const fps of [30, 60]) { const seen = {}, r = game({fps, extra: (s) => { for (const b of s.lems) { const e = (seen[b.id] ??= {}); if (b.state === 'fall' && b.y > 612 && b.y < 644 && b.x < 240) e.f = Math.max(e.f ?? 0, b.fall); if (e.f && !e.x && b.state === 'walk' && b.y === 644) { e.x = +b.x.toFixed(2); e.crouch = +b.land.toFixed(2); e.drop = b.fall; e.dir = b.dir; } } }});
  console.log(fps, Object.entries(seen).map(([k, e]) => `#${k} x ${e.x} drop ${e.drop?.toFixed(0)} crouch ${e.crouch} ${e.dir > 0 ? '>' : '<'}`).join(' | ')); }
