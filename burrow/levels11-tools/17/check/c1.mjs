import {R, game, until, res, play, policy} from './pol.mjs';
import demo from '/home/claude/work/critter/levels/under-the-pond/demo.js';
// my own runner of the builder's solution: each entry once, tapped `late` seconds after its moment, on the same lemming; refused -> wait for the moment again
function runDemo(late, dt) {
  const s = game(), used = new Set(), due = []; let refused = 0; const log = [];
  while (!s.over && s.time < 240) {
    for (const e of demo) if (!used.has(e.key)) { const b = s.lems.find((b) => b.alive && (!e.release || b.state === 'guard') && e.when(b, s)); if (b) { used.add(e.key); due.push({e, b, t: s.time + late}); } }
    for (let i = due.length - 1; i >= 0; i--) if (s.time >= due[i].t - 1e-9) { const {e, b} = due.splice(i, 1)[0]; const ok = e.release ? R.release(s, b) : R.give(s, b, e.job); log.push(e.key + '#' + b.id + '@' + b.x.toFixed(0) + ',' + b.y.toFixed(0) + ' t' + s.time.toFixed(1) + (ok ? '' : ' REFUSED')); if (!ok) { refused++; used.delete(e.key); } }
    R.step(s, dt);
  }
  return {s, refused, log};
}
const t0 = Date.now(); let n = 0;
for (const f of [30, 60, 120]) console.log('1/' + f, [0, 0.3, 0.6, 1, 1.5, 2].map((l) => { n++; const r = runDemo(l, 1 / f); return l + 's late: ' + r.s.home + ' home' + (r.refused ? ' (' + r.refused + ' ref)' : '') + ' ' + r.s.time.toFixed(0) + 's'; }).join(' | '));
console.log(runDemo(0, 1 / 30).log.join('  ')); console.log(runDemo(1, 1 / 30).log.join('  '));
console.log('ms per game', ((Date.now() - t0) / n).toFixed(0));
// claim 4: no taps, first loss
for (const f of [30, 60, 120]) { const s = game(); until(s, () => false, 40, 1 / f); console.log('no taps 1/' + f, 'first loss', s.ev.find((e) => e[0] === 'lost')[1], 's = ', (s.ev.find((e) => e[0] === 'lost')[1] - 0.6).toFixed(2), 's after the first is out; home', s.home); }
const s = game(); const h = play(s, policy()); console.log('my own policy:', h, 'home at', s.time.toFixed(0), 's, lost', s.lost);
