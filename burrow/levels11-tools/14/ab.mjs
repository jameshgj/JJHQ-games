// points a and b: the drop as the map has it, and the game with no taps. usage: node ab.mjs
import {R, F, fresh, cells, level} from './lib.mjs';
const sol = (x, y) => cells[y * 480 + x] & 1, top = (x, from) => { let y = from; while (!sol(x, y)) y++; return y; };
console.log('a. floor of the run at x 285:', top(285, 385), '| at the lip x 286 the next floor is', top(286, 385), 'so a fall of', top(286, 385) - 400, '| water cells:', cells.filter((c) => c & 4).length);
console.log('   the cave floor', top(200, 530), '| its edge at x 283, above the foot of the crack by', top(283, 560) - 562, '| rock wall at x', [...Array(60).keys()].map((i) => 340 + i).find((x) => sol(x, 515)));
const s = fresh(); let out = null, first = null;
while (!s.over && !s.hopeless && s.time < 60) { R.step(s, F); if (out === null && s.lems.length) out = s.time; if (first === null && s.lems[0] && s.lems[0].x >= 286) first = s.time; }
console.log('b. first out', out.toFixed(2), 's; over the lip at', first.toFixed(2), 's (' + (first - out).toFixed(2) + ' s later); deaths at', s.deaths.map((d) => d.t).join(', '), 's (the first', (s.deaths[0].t - out).toFixed(2), 's after the first one is out); the level is lost at', s.time.toFixed(2), 's');
