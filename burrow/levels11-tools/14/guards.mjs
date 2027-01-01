// The Guard, points c and d, and the glider on somebody else. usage: node guards.mjs
import {R, F, clone, fresh, auto, play, verdict, runs, onRun, lip} from './lib.mjs';
// c: the guard goes to #k, wherever on its way to the lip
for (const k of [1, 2, 3, 4]) {
  const s = fresh(), rows = []; let n = 0;
  while (s.time < 20 && !s.hopeless) {
    auto(s, {k: null});
    const b = s.lems[k];
    if (b && n % 3 === 0 && b.state === 'walk' && b.y < 410 && b.dir > 0) { const c = clone(s); const at = {x: +b.x.toFixed(0), t: +s.time.toFixed(1)}; if (R.give(c, c.lems[k], 'guard')) { c.did.guard = true; play(c); rows.push({...at, k: verdict(c)}); } else rows.push({...at, k: 'refused: ' + c.refusal.text}); }
    if (b && !b.alive) break;
    R.step(s, F); n++;
  }
  console.log('c. guard on #' + k + ': ' + runs(rows, 6).map((r) => 'x ' + r.x0 + '..' + r.x1 + ' (t ' + r.t0 + '-' + r.t1 + '): ' + r.k).join(' ; '));
}
// the glider on #k, the guard on the one behind it
for (const k of [0, 1, 2, 3]) { const s = play(fresh(), {g: k, k: k + 1}); console.log('   glider on #' + k + ', guard on #' + (k + 1) + ': ' + verdict(s)); }
// d: the first guard goes to #0. Answer: the second guard to the nearest one behind it (at once when it comes within 40, or after
// `wait` seconds of pacing), the glider to #0 if it has none, #0 sent walking, and then the solution
const T = {}; let worst = null;
for (let gx = 90; gx <= 284; gx += 6) for (const wait of [0, 3, 7, 12, 20, 40]) for (const early of [false, true]) {
  const s = fresh(); let t1 = null, t2 = null;
  const o = {g: null, k: null, bx: 346};
  const each = (q) => {
    const a = q.lems[0]; if (!a) return;
    if (early && !a.glide && a.x > gx - 12) R.give(q, a, 'glide');
    if (t1 === null && a.state === 'walk' && a.x >= gx) { if (R.give(q, a, 'guard')) t1 = q.time; }
    if (t1 !== null && t2 === null && q.time >= t1 + wait) {
      const near = q.lems.filter((l) => l !== a && l.alive && l.state === 'walk' && l.x < a.x).sort((u, v) => v.x - u.x)[0];
      if (near && a.x - near.x < 60 && R.give(q, near, 'guard')) { t2 = q.time; q.did.guard = true; if (!a.glide) R.give(q, a, 'glide'); }
    }
    if (t2 !== null && !q.did.sent && q.time > t2 + 0.6) { q.did.sent = R.release(q, a); }
  };
  // hold the others until the stair stands: auto() sends every standing guard walking only then
  play(s, {...o, each, patient: () => t2 === null || !s.did.built}, 300);
  const v = verdict(s); (T['after ' + wait + ' s'] ??= {})[v] = (T['after ' + wait + ' s'][v] || 0) + 1; if (s.home < 10) (worst ??= []).push(`x ${gx} wait ${wait} ${early ? 'glider first' : 'glider after'}: ${v}`);
}
console.log('d. wrong first guard on #0, answered:', T); if (worst) console.log('   not ten:', worst.join(' | '));
