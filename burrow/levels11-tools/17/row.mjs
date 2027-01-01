// row.mjs <tap key> <dir> <x> <y> <turn|early> [every s] : one row of tests/sweep.mjs played again, with a log
import {R, fresh, F, DIR} from './lib17.mjs';
const script = (await import(DIR + '/demo.js')).default;
const [key, d, X, Y, mode, ev = '5'] = process.argv.slice(2), i0 = script.findIndex((a) => a.key === key), k = (b) => b.dir + ',' + Math.floor(b.x / 5) + ',' + Math.round(b.y / 12);
const want = d + ',' + Math.floor(+X / 5) + ',' + Math.round(+Y / 12), s = fresh(), sent = script.map(() => false);
let done = false, at = false, n = 0; s.script = {};
const e0 = s.emit; s.emit = (t, e) => { e0(t, e); if (['lost', 'digStopped', 'released', 'stuck', 'passed'].includes(t)) console.log('  ', s.time.toFixed(1), t, e.how || e.why || '', e.lem ? '#' + e.lem.id + ' ' + Math.round(e.lem.x) + ',' + Math.round(e.lem.y) : e.x ? Math.round(e.x) + ',' + Math.round(e.y) : ''); };
const log = (w, b, ok) => console.log('  ', s.time.toFixed(1), w, '#' + b.id, b.x.toFixed(1) + ',' + b.y, b.dir > 0 ? '>' : '<', ok ? '' : 'NO: ' + s.refusal.text);
while (!s.over && !s.hopeless && s.time < 400) {
  if (!done && (mode === 'early' || script.every((a, j) => j >= i0 || a.release || sent[j]))) {
    const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && k(l) === want);
    if (b) { const ok = R.give(s, b, script[i0].job); log('MOVED ' + key, b, ok); if (!ok) break; done = true; }
  }
  script.forEach((a, i) => { if (sent[i] || i === i0) return; const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) { sent[i] = true; log(a.key, b, true); } });
  if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
  if (s.time >= n) { n += +ev; console.log(s.time.toFixed(0), s.lems.filter((b) => b.alive).map((b) => b.id + (b.state === 'walk' ? '' : b.state[0].toUpperCase()) + ' ' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? '>' : '<')).join(' ')); }
  R.step(s, F);
  if (s.stuck) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (at || !g.length) break; at = true; for (const b of g) R.release(s, b); }
}
console.log('home', s.home, 'lost', s.lost, 't', s.time.toFixed(1), s.stuck ? 'STUCK' : '');
