// Part 5: every Build place on the slope, five frame rates, two release moments, the band in different phases: highest fall, deaths, anyone left behind
import {game} from './player.mjs';
for (const fps of [20, 30, 50, 60, 120]) { let hi = 0, at = null, dead = 0, left = [], n = 0, second = 0, slow = 0, worst = {};
  for (let x = 30; x <= 151.5; x += fps === 120 ? 3 : 1) for (const wait1 of [0.05, 4.3]) for (const gRx of (fps === 120 ? [380] : [300, 410])) { n++;
    const r = game({buildX: x, wait1, gRx, scoutX: 250}, {dt: 1 / fps, until: 200, emit: (t, d, s) => { if (t === 'landed' && !d.lem.gliding) { const b = d.lem, k = b.y >= 607 ? 'pit' : b.y === 553 ? 'step' : b.y < 507 && b.x < 170 ? 'stair/slope' : 'other'; worst[k] = Math.max(worst[k] ?? 0, +d.drop.toFixed(2)); if (d.drop > hi) { hi = d.drop; at = [x, +b.x.toFixed(1), Math.round(b.y)]; } } }});
    dead += r.lost; if (r.home < 10) left.push([x, wait1, gRx, r.home, r.lost, r.out, r.s.lems.filter((b) => b.alive).map((b) => b.state + '@' + b.x.toFixed(0) + ',' + Math.round(b.y))].slice(0, 7)); slow = Math.max(slow, r.t); }
  console.log(fps + '/s', 'games', n, 'highest fall survived', hi.toFixed(2), 'build x / landed', JSON.stringify(at), 'by place', JSON.stringify(worst), 'dead', dead, 'not all home', left.length, JSON.stringify(left.slice(0, 2)), 'slowest', slow + 's'); }
