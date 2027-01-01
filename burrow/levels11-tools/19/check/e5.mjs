// A spare Build in the low room, walking right, first frame at x >= X: does the twig close the hole (212-223)?
import {game, word, stretches, walk, where} from './bot.mjs';
for (const [fps, who] of [[30, 0], [60, 0], [20, 0], [30, 1]]) { const rows = [];
  for (let X = 196; X <= 211.6; X += 0.2) { let got = null, at = '';
    const r = game({fps, max: 260, extra: (s, a) => { if (got) return; const b = s.lems.find((q) => q.id === who && walk(q) && where(q) === 'room' && q.y > 610 && q.dir > 0 && q.x >= X); if (b) { at = b.x.toFixed(2); got = a.give(b, 'build') ? 'taken' : 'refused ' + s.refusal.code; } }});
    rows.push([+X.toFixed(1), `${got}${r.home < 10 ? ' at ' + at : ''}: ${word(r)}`]); }
  console.log(`fps ${fps}, Build to #${who} in the room\n` + stretches(rows)); }
