// replay of a two-pit game: node r2.mjs x1 x2 left|right [gap between the two Tunnels]
import {game, word, walk, where, inHole} from './bot.mjs';
const [x1, x2, order, gap = '12'] = process.argv.slice(2), S = {n: 0, next: 0, log: []};
const show = (s) => s.lems.filter((b) => b.alive && inHole(b)).map((b) => `#${b.id}${b.state[0]}${b.dir > 0 ? '>' : '<'}${b.x.toFixed(0)},${b.y.toFixed(0)}`).join(' ');
const r = game({digX: +x1, oneTunnel: true, noTunnel: 1, max: 330, extra: (s, a) => {
  if (!S.d && a.st.pitDug) { const b = s.lems[2]; if (b && walk(b) && where(b) === 'gallery' && b.x >= +x2 && b.dir > 0) S.d = a.give(b, 'dig'); else if (b && !['cave', 'gallery'].includes(where(b))) S.d = 'fell in'; }
  if (a.st.guardAt && a.st.built && S.n < 2 && s.time > S.next) { a.st.tunnelAt = 1e9; const L = s.lems.filter((b) => walk(b) && inHole(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0).sort((p, q) => order[0] === 'l' ? p.x - q.x : q.x - p.x); for (const b of L) { const B = show(s); if (a.give(b, 'tunnel')) { S.n++; S.next = s.time + +gap; console.log(`Tunnel ${S.n} at ${s.time.toFixed(1)} to #${b.id} at ${b.x.toFixed(1)},${b.y}${b.aim ? ' (walks to ' + b.aim.x.toFixed(1) + ',' + b.aim.y + ')' : ''} | ${B}`); break; } } }
  for (const b of s.lems) if (b.state === 'tunnel') S.last = b; else if (S.last === b) { console.log(`   #${b.id} ends its tunnel at ${s.time.toFixed(1)}: ${b.x.toFixed(1)},${b.y} ${b.state}; say "${s.say}"`); S.last = null; }
}});
console.log(word(r), '|', r.told.filter((t) => /dig|tunnel/.test(t)).join(' | '), '|', r.left.slice(0, 120));
