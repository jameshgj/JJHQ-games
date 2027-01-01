// Fuzz for claim 5: the sensible play with a few odd taps at odd moments; watches for hanging in the air, feet inside ground, being boxed in, and where the ones left behind end.
// node inv.mjs games seed
import {fresh, clone, drop, run, tap, walks, R, sum, where, place, P} from './lib.mjs';
import {player, zone} from './onewrong.mjs';
const games = +(process.argv[2] ?? 500), rnd = R.createRandom(+(process.argv[3] ?? 1)); const pick = (a) => a[Math.floor(rnd() * a.length)], U = (a, b) => a + rnd() * (b - a);
const bad = [], ends = {}, homes = {};
for (let g = 0; g < games; g++) {
  const dt = pick([1 / 60, 1 / 60, 1 / 30, 1 / 20]), X1 = U(318, P.water - 0.1), X2 = U(97, 136), s = fresh(), m = {}, H = {}; const extra = [];
  const k = Math.floor(rnd() * 5); for (let i = 0; i < k; i++) extra.push({t: U(1, 60), job: pick(['build', 'dig', 'tunnel', 'build']), both: rnd() < 0.2});
  extra.sort((a, b) => a.t - b.t); let i = 0, noted = new Set();
  while (!s.over && s.time < 170) {
    R.step(s, dt); player(s, m, X1, X2);
    while (i < extra.length && s.time >= extra[i].t) { const c = s.lems.filter((b) => b.alive); if (c.length) { const b = pick(c); tap(s, b.id, extra[i].job); if (extra[i].both) tap(s, pick(c).id, pick(['build', 'dig', 'tunnel'])); } i++; }
    for (const b of s.lems) {
      if (!b.alive) continue; const h = (H[b.id] ??= {air: 0, in: 0, x0: b.x, x1: b.x, t: s.time});
      if (b.state === 'walk') {
        let floor = false; for (let q = 0; q <= 9 && !floor; q++) floor = R.isSolid(s, b.x, b.y + q + 0.5);
        h.air = floor ? 0 : h.air + dt; h.in = R.isGround(s, b.x, b.y - 0.5) ? h.in + dt : 0;
        if (h.air > 0.35 && !noted.has('air')) { noted.add('air'); bad.push(['hangs', +s.time.toFixed(2), place(b), s.taps.filter((t) => t.ok)]); }
        if (h.in > 0.1 && !noted.has('in')) { noted.add('in'); bad.push(['feet in ground', +s.time.toFixed(2), place(b), s.taps.filter((t) => t.ok)]); }
        h.x0 = Math.min(h.x0, b.x); h.x1 = Math.max(h.x1, b.x);
        if (s.time - h.t > 6) { if (h.x1 - h.x0 < 5 && !noted.has('box')) { noted.add('box'); bad.push(['boxed in', +s.time.toFixed(2), place(b), h.x0.toFixed(1), h.x1.toFixed(1), s.taps.filter((t) => t.ok)]); } h.t = s.time; h.x0 = h.x1 = b.x; }
      } else { h.air = h.in = 0; h.t = s.time; h.x0 = h.x1 = b.x; }
      if (!(b.x >= 0 && b.x < 480 && b.y < 1040)) { if (!noted.has('out')) { noted.add('out'); bad.push(['outside', place(b)]); } }
    }
    if (s.stuck && s.time > 110) break;
  }
  homes[s.home] = (homes[s.home] ?? 0) + 1;
  for (const b of s.lems) if (b.alive) { const z = zone(s, b).replace(/ [<>].*/, ''); (ends[z] ??= {n: 0, games: 0, eg: null}); ends[z].n++; ends[z].eg ??= `${place(b)} X1 ${X1.toFixed(1)} X2 ${X2.toFixed(1)} ${s.taps.filter((t) => t.ok).map((t) => `${t.t} ${t.job}>${t.id}@${t.x},${t.y}${t.dir > 0 ? '>' : '<'}`).join(' | ')}`; }
  drop(s);
}
console.log(games, 'games; home', JSON.stringify(homes)); console.log('left behind, by place:'); for (const [z, e] of Object.entries(ends)) console.log('  ', z, e.n, ' e.g.', e.eg);
console.log('odd things', bad.length); for (const b of bad.slice(0, 15)) console.log('  ', JSON.stringify(b));
