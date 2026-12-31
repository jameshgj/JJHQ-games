// The first Dig held back by D seconds after the solution's own time (16.1 s): home. usage: node dg.mjs <level folder>
import {load, R, F} from './lib.mjs';
// own loop: lib.play gives up (leaves the loop) when the game says stuck and no guard is left; a player just taps later
const play = (L, {end}) => { const s = R.createGame(L.level, L.cells), sent = new Set(); let saidStuck = null;
  while (!s.over && s.time < end) { L.script.forEach((a, i) => { if (sent.has(i)) return; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) sent.add(i); }); R.step(s, F); if (s.stuck && saidStuck === null) saidStuck = s.time; }
  return {s, saidStuck}; };
const L = await load(process.argv[2]);
const di = L.script.findIndex((a) => a.key === 'dig1'), bi = L.script.findIndex((a) => a.key === 'build');
for (const xb of [160, 196, 238]) {
  const out = [];
  for (const D of [0, 5, 10, 20, 40, 60]) {
    let at = null;
    const S = L.script.slice();
    S[bi] = {key: 'build', job: 'build', when: (b) => b.id === 0 && b.state === 'walk' && b.dir > 0 && b.x >= xb};
    S[di] = {key: 'dig1', job: 'dig', when: (b, s) => { const ok = s.time >= 16.1 + D && L.script[di].when(b, s); if (ok && at === null) at = s.time; return ok; }};
    const r = play({...L, script: S}, {end: 400});
    out.push(`+${D}s (dug t ${at?.toFixed(1)}): ${r.s.home} home ${r.s.lost} lost${r.saidStuck === null ? '' : ' (game said stuck at ' + r.saidStuck.toFixed(0) + ' s)'}`);
  }
  console.log('Build at x ' + xb + ': ' + out.join(' | '));
}
