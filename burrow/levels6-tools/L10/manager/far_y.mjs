// trial check: with the Build at x and the demo's Guard, and NO dig at all, is anybody lost in 200 s? And the demo to the end.
import {load, play, R} from '../lib.mjs';
const dir = process.argv[2];
const L = await load(dir);
const full = play(L, {end: 300});
console.log('demo: home', full.s.home, 'lost', full.s.lost, 't', full.s.time.toFixed(1));
for (const xb of [160, 165, 175, 185, 196, 205, 215, 225, 230, 234, 236, 238, 239]) {
  const i = L.script.findIndex((a) => a.key === 'build');
  const S = L.script.slice(); S[i] = {key: 'build', job: 'build', when: (b) => b.id === 0 && b.state === 'walk' && b.dir > 0 && b.x >= xb};
  const L2 = {...L, script: S};
  const r = play(L2, {skip: ['dig1', 'tunnel', 'dig2', 'dig3', 'release'], end: 200, autoRelease: false});
  const f = play(L2, {end: 300});
  console.log('Build at', xb, ': no dig for 200 s: lost', r.s.lost, r.info.deaths.slice(0, 3).map((d) => d.how + '@' + d.x + ',' + d.y + ' t' + d.t.toFixed(1)).join(' '), '| played on to the end: home', f.s.home, 'lost', f.s.lost);
}
