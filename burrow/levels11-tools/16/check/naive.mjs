// Likely first taps of somebody who does not measure: each with what the game says, and where the band stands 40 s later.
import {newGame, act, tick, first, band, clock} from './lib.mjs';
const cases = {
  'Tunnel at once, walking right (ice wall ahead)': [[(b) => b.dir > 0 && b.x > 300, 'tunnel']],
  'Tunnel at the left ice, x 236 walking left': [[(b) => b.dir < 0 && b.x < 236, 'tunnel']],
  'Build at once, walking right x 300': [[(b) => b.dir > 0 && b.x > 300, 'build']],
  'Build walking right, close to the ice x 350': [[(b) => b.dir > 0 && b.x > 350, 'build']],
  'Build walking left at x 300': [[(b) => b.dir < 0 && b.x < 300, 'build']],
  'Build walking left at x 285': [[(b) => b.dir < 0 && b.x < 285, 'build']],
  'Build walking left at x 275': [[(b) => b.dir < 0 && b.x < 275, 'build']],
  'Build walking left at x 260': [[(b) => b.dir < 0 && b.x < 260, 'build']],
  'Build walking left at x 240': [[(b) => b.dir < 0 && b.x < 240, 'build']],
  'Guard at once at x 300': [[(b) => b.x > 300, 'guard']],
};
for (const [name, taps] of Object.entries(cases)) {
  const s = newGame(); let k = 0, said = s.say; const talk = [];
  while (s.time < 45 && !s.over) {
    if (k < taps.length) { const b = first(s, taps[k][0]); if (b) { const ok = act(s, b.id, taps[k][1]); talk.push(`${clock(s)} tap ${taps[k][1]} #${b.id} x${b.x.toFixed(0)}: ${ok ? 'taken' : 'REFUSED "' + s.refusal.text + '"'}`); k++; } }
    tick(s);
    if (s.say !== said) { said = s.say; talk.push(`${clock(s)} "${said}"`); }
  }
  console.log('* ' + name + '\n   ' + talk.join(' | ') + '\n   at 45 s: ' + band(s) + ' | left: G' + s.counts.guard + ' T' + s.counts.tunnel + ' B' + s.counts.build + (s.stuck ? ' STUCK prompt' : ''));
}
