import {R, game, until, res, pos, out, walkers} from './h.mjs';
for (const x2 of [125, 118, 110, 100]) {
const s = game(); let b; const T = (job, b) => { const ok = R.give(s, b, job); console.log('  t', s.time.toFixed(1), job, '#' + b.id, 'at', b.x.toFixed(0), b.y.toFixed(0), b.dir > 0 ? '>' : '<', ok ? 'taken' : 'REFUSED: ' + s.refusal.text); return ok; };
console.log('GAME 3: slant right at 97 hits the slab, then the second slant LEFT from the hole at x about', x2);
until(s, (s) => s.lems[0]?.x >= 312); T('guard', s.lems[0]);
until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.turn <= 0 && b.x >= 97 && b.x < 120 && b.y < 445)), 60); T('slant', b);
until(s, (s) => b.state !== 'slant', 30); until(s, () => false, 1.5);
if (!until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.turn <= 0 && b.x <= x2 && b.x > x2 - 4 && b.y > 441)), 40)) { console.log('  nobody'); continue; }
T('slant', b); until(s, (s) => b.state !== 'slant', 30); console.log('  slant over', b.state, b.x.toFixed(0), b.y.toFixed(0), '"' + s.say + '"', pos(s));
until(s, () => false, 1.5);
if (!until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.turn <= 0 && b.x < 70 && b.y > 510)), 60)) { console.log('  nobody at the bottom', pos(s)); continue; }
T('tunnel', b);
if (until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.y > 535 && b.x >= 362)), 90)) T('build', b); else { console.log('  nobody on the balcony', pos(s)); continue; }
until(s, (s) => s.home >= 9 || s.over, 120); if (!s.over) { until(s, () => false, 1); R.release(s, s.lems[0]); until(s, () => false, 120); }
console.log('  ', JSON.stringify(res(s)), s.endReason);
}
