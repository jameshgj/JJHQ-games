import {R, game, until, res, pos, out, walkers} from './h.mjs';
const s = game(); let b;
const T = (job, b) => { const ok = R.give(s, b, job); console.log('t', s.time.toFixed(1), job, '#' + b.id, 'at', b.x.toFixed(0), b.y.toFixed(0), b.dir > 0 ? '>' : '<', ok ? 'taken' : 'REFUSED: ' + s.refusal.text); return ok; };
until(s, (s) => s.lems[0]?.x >= 312); T('guard', s.lems[0]);
until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.x <= 135))); T('slant', b);
until(s, (s) => b.state !== 'slant'); console.log('slant ended t', s.time.toFixed(1), b.x.toFixed(0), b.y);
// the person looks for 2 s, then taps the next one that comes walking right at the bottom
until(s, () => false, 2);
until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.x < 52 && b.y > 515))); T('tunnel', b);
for (let k = 0; k < 20 && b.state === 'tunnel'; k++) { until(s, (s) => b.state !== 'tunnel', 3); }
console.log('tunnel over t', s.time.toFixed(1), b.state, b.x.toFixed(0), b.y.toFixed(0), '|', pos(s));
for (let k = 0; k < 7; k++) { until(s, () => false, 1); console.log('t', s.time.toFixed(1), pos(s)); }
// Build on the front one at the right end of the balcony
until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.y > 535 && b.x >= 362)), 30); if (b) T('build', b);
for (let k = 0; k < 12 && !s.over; k++) { until(s, () => false, 4); console.log('t', s.time.toFixed(1), 'home', s.home, 'lost', s.lost, pos(s)); }
console.log(JSON.stringify(res(s)), JSON.stringify(s.ev));
