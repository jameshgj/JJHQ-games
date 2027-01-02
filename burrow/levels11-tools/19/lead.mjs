// Is the scout ahead of the next one all the way to the lip, wherever the glider is given? (A Guard made of the next one must never lock him in.)
// And a Guard tapped again and again on whoever drops into the last passage: does he hold all who come after?
// usage: node lead.mjs
import {R, level, cells, play, once, demo} from './lib.mjs';
let worst = 1e9, at = '';
for (const fps of [15, 20, 30, 60]) for (let g = 80; g <= 330; g += 10) {
  const s = R.createGame(level, cells); let n = 0;
  while (s.time < 40) {
    const a = s.lems[0], b = s.lems[1];
    if (a && !a.glide && a.state !== 'dead' && (a.x >= g || a.y > 300 && g > 264 && a.x >= Math.min(g, 338))) R.give(s, a, 'glide');
    if (b && a.y < 420 && b.y >= 280 && b.y < 412) { const d = a.x - b.x; if (d < worst) { worst = d; at = `${fps} fps, glider at x ${g}, next one at ${b.x.toFixed(1)},${b.y.toFixed(0)}`; } }
    if (a && a.y > 420) break;
    R.step(s, 1 / fps);
  }
}
console.log('smallest lead of the scout over the next one, up to the lip: ' + worst.toFixed(1) + ' units (' + at + ')');
// the landing: the scout walks into the hollow, the first of the band gets the Guard at every frame from his fall on
const YF = level.door.y; const res = {};
for (const who of ['scout', 'first of the band']) for (const fps of [30, 60]) for (let k = 0; k < 24; k++) {
  const rec = {}; let t0 = null;
  const r = play({dt: 1 / fps, skip: ['guard', 'tunnel'], patient: true, end: 230, extra: (s, i) => {
    if (who !== 'scout' || rec.ok) once('tunnel', (b) => s.time > 44 && demo.find((a) => a.key === 'tunnel').when(b, {...s, lems: [...s.lems, {alive: true, state: 'guard', y: YF}]}), i.tt ??= {})(s, i);
    const b = s.lems.find((l) => l.alive && (who === 'scout' ? l.glide : !l.glide) && l.y > YF - 26 && l.y <= YF && l.x >= 216 && l.x < 300);
    if (b && !rec.ok) { t0 ??= s.time; if (s.time >= t0 + k / fps) { rec.ok = R.give(s, b, 'guard'); if (rec.ok) Object.assign(rec, {x: b.x.toFixed(1), id: b.id}); } }
  }});
  const key = `${who}, ${fps} fps: ${r.home} home`; (res[key] ??= []).push(rec.x);
}
for (const [k, v] of Object.entries(res)) console.log(k + ', ' + v.length + ' frames, guard at x ' + v[0] + ' to ' + v[v.length - 1]);
