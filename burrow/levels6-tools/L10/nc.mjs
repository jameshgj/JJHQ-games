// NO CLOCK ON THE FAR SIDE: the Build given to lemming 0 at every x 160..238, the demo's Guard, no other tap for 200 s.
// Two ways: "lib" = lib.mjs play (sends guards walking when the game says stuck or only guards are left), "hands off" =
// nobody is ever sent walking. usage: node nc.mjs <level folder>
import {load, play, R, F} from './lib.mjs';
const L = await load(process.argv[2]);
const bi = L.script.findIndex((a) => a.key === 'build'), gi = L.script.findIndex((a) => a.key === 'guard');
const sum = {lib: {n: 0, lost: 0, rows: []}, hands: {n: 0, lost: 0, rows: []}};
for (let xb = 160; xb <= 238; xb++) {
  const S = L.script.slice(); S[bi] = {key: 'build', job: 'build', when: (b) => b.id === 0 && b.state === 'walk' && b.dir > 0 && b.x >= xb};
  const a = play({...L, script: S}, {skip: ['dig1', 'tunnel', 'dig2', 'dig3', 'release'], end: 200, autoRelease: false});
  sum.lib.n++; if (a.s.lost || !a.sent.has(bi) || !a.sent.has(gi)) sum.lib.rows.push([xb, a.s.lost, a.sent.has(bi), a.sent.has(gi)]);
  const s = R.createGame(L.level, L.cells); let b = false, g = false;
  while (!s.over && s.time < 200) {
    if (!b) { const l = s.lems.find((l) => l.alive && S[bi].when(l, s)); if (l && R.give(s, l, 'build')) b = true; }
    if (!g) { const l = s.lems.find((l) => l.alive && S[gi].when(l, s)); if (l && R.give(s, l, 'guard')) g = true; }
    R.step(s, F);
  }
  sum.hands.n++; if (s.lost || !b || !g) sum.hands.rows.push([xb, s.lost, b, g]);
}
for (const k of ['lib', 'hands']) console.log(k + ': ' + sum[k].n + ' Build places, with anybody lost or a tap not taken: ' + sum[k].rows.length, JSON.stringify(sum[k].rows));
