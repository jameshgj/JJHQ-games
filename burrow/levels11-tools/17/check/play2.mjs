import {R, game, until, res, pos, out, walkers} from './h.mjs';
// game 2, as written: Guard on the first near the brink; Slant on a lemming walking LEFT just past the burrow (about x 135)
const s = game();
until(s, (s) => s.lems[0]?.x >= 312);
console.log('t', s.time.toFixed(1), 'Guard #0 at', s.lems[0].x.toFixed(0), R.give(s, s.lems[0], 'guard') || s.refusal.text);
let b;
until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.x <= 135)));
console.log('t', s.time.toFixed(1), 'Slant #' + b.id, 'at', b.x.toFixed(0), b.dir, R.give(s, b, 'slant') || s.refusal.text, '|', pos(s));
for (let k = 0; k < 14; k++) { until(s, () => false, 2); console.log('t', s.time.toFixed(1), pos(s)); }
console.log(JSON.stringify(res(s)), JSON.stringify(s.ev));
