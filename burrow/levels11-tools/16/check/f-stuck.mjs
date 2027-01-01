// Part f: when does the page's card "No way on from here." come (state.stuck), and what is still in the tray then?
import {newGame, act, tick, band} from './lib.mjs'; import {carryOn} from './player.mjs'; import {tapWhen, crossing, res, leftOf} from './common.mjs';
const until = (s, t) => { while (!s.over && s.time < t) tick(s); return s; };
const show = (name, s) => console.log(name, '| stuck at', s.info.events.filter((e) => e[1] === 'stuck').map((e) => e[0] + 's').join(', ') || 'never', '| tray', leftOf(s), '| home', s.home);
show('nobody touches anything', until(newGame(), 90));
{ const s = newGame(); tapWhen(s, crossing(346, -1, 399, 401), 'build'); show('first stair built well, no Tunnel given', until(s, 90)); }
{ const s = newGame(); tapWhen(s, crossing(346, -1, 399, 401), 'build'); tapWhen(s, crossing(235, -1, 360, 386), 'tunnel'); show('stair and tunnel, no Guard: all in the pit', until(s, 120)); }
{ const s = newGame(); tapWhen(s, crossing(346, -1, 399, 401), 'build'); tapWhen(s, crossing(235, -1, 360, 386), 'tunnel'); until(s, 44); tapWhen(s, crossing(20, 1, 460, 470), 'build'); show('  ... and the stair in the pit, no Tunnel yet', until(s, 130)); }
{ const s = newGame(); tapWhen(s, crossing(346, -1, 399, 401), 'build'); tapWhen(s, crossing(235, -1, 360, 386), 'tunnel'); tapWhen(s, crossing(100, -1, 400, 410), 'guard'); show('the good way, the Guard never sent on', until(s, 120)); }
