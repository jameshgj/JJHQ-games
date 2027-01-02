// claim f, slip 2: Dig tapped twice on the patch: #1 at x1, then whoever is next on the patch (#2) at x2. The bot tunnels the right-most penned first or the left-most.
import {game, word, walk, where, inHole} from './bot.mjs';
for (const order of ['first who fits', 'left pit', 'right pit']) { const c = {}, bad = [];
  for (let x1 = 181; x1 <= 229; x1 += 6) for (let x2 = 181; x2 <= 229; x2 += 6) { const S = {n: 0, next: 0};
    const r = game({digX: x1, oneTunnel: true, noTunnel: order !== 'first who fits', max: 330, extra: (s, a) => {
      if (!S.d && a.st.pitDug) { const b = s.lems[2]; if (b && walk(b) && where(b) === 'gallery' && b.x >= x2 && b.dir > 0) { S.d = a.give(b, 'dig') ? b.x.toFixed(0) : 'refused'; } else if (b && !['cave', 'gallery'].includes(where(b))) S.d = 'fell in first'; }
      if (order !== 'first who fits' && a.st.guardAt && a.st.built && S.n < 2 && s.time > S.next) { const L = s.lems.filter((b) => walk(b) && inHole(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0).sort((p, q) => order[0] === 'l' ? p.x - q.x : q.x - p.x); for (const b of L) if (a.give(b, 'tunnel')) { S.n++; S.next = s.time + 12; a.st.tunnelAt = 1e9; break; } }
      if (order === 'first who fits' && a.st.tunnelAt && s.time > a.st.tunnelAt + 14) for (const b of s.lems) if (walk(b) && inHole(b) && b.dir > 0 && b.turn <= 0 && a.give(b, 'tunnel')) break; }});
    const v = `second Dig ${/^\d/.test(S.d) ? 'taken' : S.d}: ${word(r)}`; c[v] = (c[v] ?? 0) + 1; if (r.home < 8) bad.push([x1, S.d, r.left.slice(0, 150)]); }
  console.log(order, c, bad.slice(0, 3)); }
