// d and recovery. node rec.mjs <level> <lip> <buildx0> <buildx1>
import {load, play, guardNth, R} from './lib.mjs';
const L = await load(process.argv[2]); const lip = +process.argv[3], xb0 = +process.argv[4], xb1 = +process.argv[5];
// the demo's tunnel is for lemming 0 or 5; here any walker may take it (lemming 0 may be the guard)
{ const i = L.script.findIndex((a) => a.key === 'tunnel'); L.script[i] = {key: 'tunnel', job: 'tunnel', when: (b) => b.state === 'walk' && Math.abs(b.y - 440) < 8 && b.dir < 0 && b.x <= 340 && b.x > 338.5}; }
const S = L.level.spawn.x, floor = L.level.spawn.y;
const walker = (s, f) => s.lems.find((b) => b.alive && b.state === 'walk' && !b.aim && f(b));
// guard2: the first walker going left, left of `from`, once it is within `near` of the lip
function second(from, near, st) {
  return (s) => { if (st.g2 || !st.g1) return; const b = walker(s, (l) => l.dir < 0 && Math.abs(l.y - floor) < 8 && l.x < from() && l.x <= lip + near && l.x >= lip);
    if (b && R.give(s, b, 'guard')) { st.g2 = b; st.t2 = s.time; } };
}
// --- d: wrong first guard in front of the band
// two ways on from two standing guards: 'release' = send guard 1 walking, then Build; 'build' = Build first, then send it walking
let out = [];
for (let g = S; g <= S + 80; g += 1) {
  const res = [];
  for (const order of ['release', 'build']) for (const near of [70, 12]) {
    const st = {};
    const extra = (s) => {
      if (!st.g1) { const b = walker(s, (l) => l.id === 0 && l.dir > 0 && l.x >= g); if (b && R.give(s, b, 'guard')) st.g1 = b; return; }
      second(() => st.g1.x - 5, near, st)(s);
      if (!st.g2 || s.time < st.t2 + 0.5) return;
      const lo = order === 'release' ? xb0 : Math.max(146, Math.min(xb0, g - 24)), hi = order === 'release' ? xb1 : lo + 12;
      const give = () => { if (st.b) return; const b = walker(s, (l) => l.dir > 0 && Math.abs(l.y - floor) < 8 && l.x >= lo && l.x < hi); if (b && R.give(s, b, 'build')) st.b = b; };
      const rel = () => { if (!st.rel && R.release(s, st.g1)) st.rel = true; };
      if (order === 'release') { rel(); if (st.rel) give(); }
      else { give(); if (st.b && st.b.state === 'walk') rel(); }
    };
    const r = play(L, {skip: ['guard', 'build'], extra, end: 300});
    res.push(r.s.home);
  }
  out.push(g + ': release-first ' + res[0] + '/' + res[1] + ', build-first ' + res[2] + '/' + res[3]);
}
console.log('d) wrong first guard on lemming 0 at x (second guard on the first coming back, within 70/12 of the lip): home\n  ' + out.join('\n  '));
// --- recovery: guard on returner k at g right of the burrow
for (let k = 1; k <= 3; k++) {
  const ng = play(L, {skip: ['guard'], end: 120});
  const T = ng.info.turns[k - 1]; const rows = [];
  for (let g = S + 3; g <= T.x; g += 6) {
    const res = [];
    for (const near of [70, 12]) {
      const st = {}; const rc = {}; const gn = guardNth(k, g, rc);
      const extra = (s, info) => {
        gn(s, info);
        if (rc.ok && !st.g1) st.g1 = s.lems.find((l) => l.state === 'guard');
        second(() => st.g1.x - 5, near, st)(s);
        const bd = s.lems[0];
        if (st.g1 && !st.rel && bd && bd.state === 'walk' && bd.x > L.level.spawn.x + 90 && s.time > (st.t2 ?? 0) + 0.5) { if (st.g1.state === 'guard' && R.release(s, st.g1)) st.rel = true; }
      };
      const r = play(L, {skip: ['guard'], extra, end: 300});
      res.push(r.s.home);
    }
    rows.push(g + ':' + res.join('/'));
  }
  console.log('guard on returner ' + k + ' right of the burrow, then a second guard (within 70 / 12 of lip): ' + rows.join('  '));
}
