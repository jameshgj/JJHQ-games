// The taps of two players who had seen only the picture (1 Jan): what happens?
import {play, guard, up, R} from './lib.mjs';
const B = (dir, x, stair) => ({job: 'build', when: (b, s) => b.dir === dir && (dir < 0 ? b.x <= x && b.x > x - 2.5 : b.x >= x && b.x < x + 2.5) && (stair === undefined || (stair ? R.isStair(s, b.x, b.y + 0.5) && !R.isGround(s, b.x, b.y + 0.5) : !R.isStair(s, b.x, b.y + 0.5)))});
const show = (n, taps) => { const r = play(taps, {limit: 200}); console.log(n + ':', r.home, 'home,', r.lost, 'lost,', r.end, 'at', r.time, 's |', r.log.map((l) => `${l.job} #${l.id + 1} x ${l.x} up ${l.up} ${l.dir > 0 ? 'right' : 'left'} ${l.t} s${l.ok === 1 ? '' : ' REFUSED: ' + l.ok}`).join('; ')); };
show('player one, first game', [guard(415), B(-1, 190, false), B(-1, 100, true)]);
show('player one, first game, then the last Build at the brink', [guard(415), B(-1, 190, false), B(-1, 100, true), B(-1, 240, false)]);
show('player one, second game', [guard(415), B(-1, 240, false), B(-1, 120, true)]);
show('player two, first game', [guard(380), B(-1, 190, false), B(1, 80, false), B(-1, 190, true)]);
show('player two, second game', [guard(380), B(-1, 240, false), B(-1, 120, true)]);
show('the second stair is thought of after the first at 190, but begun at the brink again', [guard(400), B(-1, 190, false), B(-1, 240, false), B(-1, 120, true)]);
