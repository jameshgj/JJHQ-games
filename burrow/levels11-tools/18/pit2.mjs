// pit2.mjs: the Tunnel tapped at every unit from the pit's side, and everywhere else a lemming can stand; where is it taken?
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
import {open, close} from './build2.mjs';
const W0 = 210, tally = {};
for (const who of ['left', 'right']) for (let t = 9; t < 48; t += 0.1) {
  const r = play([...open, {job: 'build', when: (b) => who === 'left' && b.glide && walks(b) && b.dir > 0 && b.x >= 40 && b.x < 150 && b.y > T + 40 && b.y <= F},
    {job: 'tunnel', when: (b, s) => s.time >= t && s.time < t + 0.05 && b.glide && walks(b) && b.y > T + 10 && (who === 'left' ? b.x < 235 : b.x > 235)}], {end: t + 1});
  const a = r.acts[5]; if (!a) continue;
  const place = a.y < F + 1 && a.x < 170 ? 'crevasse or stair' : a.y < F + 50 && a.x < 200 ? 'pit step' : a.y > B + 2 ? 'pit floor' : a.y < B - 20 ? 'ledge' : 'hall';
  const k = [who, place, a.dir > 0 ? 'right' : 'left', a.ok ? 'TAKEN' : a.why].join(', '); (tally[k] ||= []).push(Math.round(a.x));
}
for (const k in tally) console.log(k + ': ' + tally[k].length + ' taps, x ' + Math.min(...tally[k]) + '..' + Math.max(...tally[k]));
