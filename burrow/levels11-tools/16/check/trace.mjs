// node trace.mjs <x> <dir> [job] : first tap at x in the room, then my player; what it did and where the band ended
import {newGame, band, tick} from './lib.mjs'; import {carryOn, climbs, roomOpen, pitOpen} from './player.mjs'; import {tapWhen, crossing, res, leftOf} from './common.mjs';
const [x, dir, job = 'build'] = process.argv.slice(2), s = newGame();
tapWhen(s, crossing(+x, +dir, 380, 401), job, 30);
carryOn(s);
console.log(res(s), leftOf(s), 'roomOpen', roomOpen(s), 'pitOpen', pitOpen(s), 'climbs', climbs(s, -1, 352, 400, (a, y) => a < 219.5 && y <= 377), '|', s.info.given.map((g) => `${g.t}s ${g.what}#${g.id}@${g.x},${g.y}${g.dir > 0 ? '>' : '<'}`).join(' '), '| refused', s.info.refused.length, s.info.refused.slice(0, 3).map((r) => r.what + '@' + r.x + ',' + r.y + ' ' + r.why).join('; '), '\n', s.over ? '' : band(s));
