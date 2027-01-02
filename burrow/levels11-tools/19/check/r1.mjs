import {game, word, walk, inHole} from './bot.mjs';
const T = {}; let n = 0, last = '';
const r = game({max: 200, extra: (s, a) => {
  if (!T.d && s.time >= 68.25) { const b = s.lems[3]; if (walk(b)) T.d = a.give(b, 'dig') ? 'ok' : s.refusal.code; }
  if (T.d && s.time > 73 && s.time < 110) { const pen = s.lems.filter((b) => b.alive && inHole(b)); const k = pen.map((b) => `#${b.id} ${b.x.toFixed(1)},${b.y}${b.dir > 0 ? '>' : '<'}${b.state[0]}${b.glide ? 'G' : ''}`).join(' '); if (s.time > (T.next ?? 0)) { T.next = s.time + 3; console.log(s.time.toFixed(1), 'tunnels left', s.counts.tunnel, k, 'refusal', s.refusal?.code); } }
}});
console.log(word(r), r.told.join(' | ')); console.log(r.left);
