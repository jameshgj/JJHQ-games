// node xb.mjs <level> <lip> <guardx> : Build given to lemming 0 at each x; guard on returner 1 at guardx
import {load, play, guardNth} from './lib.mjs';
const L = await load(process.argv[2]); const gx = +process.argv[4];
const water = L.level.spawn.x;
let out = [];
for (let xb = L.level.spawn.x; xb <= L.level.spawn.x + 90; xb += 5) {
  let t, x, built = false;
  const extra = (s, info) => { if (!built) { const b = s.lems.find((l) => l.id === 0 && l.alive && l.state === 'walk' && l.dir > 0); if (b && b.x >= xb) { built = R_give(s, b); x = b.x; } } };
  const {R} = await import('./lib.mjs'); const R_give = (s, b) => R.give(s, b, 'build');
  const g = guardNth(1, gx); 
  const r = play(L, {skip: ['guard', 'build'], extra: (s, i) => { extra(s, i); g(s, i); }, end: 250});
  const ng = play(L, {skip: ['guard', 'build'], extra: (() => { let b2 = false; return (s) => { if (!b2) { const b = s.lems.find((l) => l.id === 0 && l.alive && l.state === 'walk' && l.dir > 0); if (b && b.x >= xb) b2 = R.give(s, b, 'build'); } }; })(), end: 250});
  out.push(`xb ${x?.toFixed(0)}: guard1 ${r.s.home} home, no guard ${ng.s.home}, returners ${ng.info.turns.filter(u=>u.x < 300).length} T=${ng.info.turns.filter(u=>u.x<300).map(u=>u.x.toFixed(0)).join('/')}`);
}
console.log(out.join('\n'));
