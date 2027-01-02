import {game, P0} from './player.mjs';
const tell = (r) => `${r.home}h${r.lost ? '/' + r.lost + 'L' : ''}${r.out ? '/' + r.out + 'out' : ''}`;
const ok = (d) => d.every(([, x, y]) => (y === 507 && x > 156 && x < 157) || (y === 535 && x > 422 && x < 423)) ; let odd = 0;
function row(name, key, xs, more = {}) { const out = []; let prev = null, from; for (const x of xs) { const r = game({...more, [key]: x}); if (!ok(r.died)) odd++; const k = tell(r); if (k !== prev) { if (prev) out.push(`${from}..${last}: ${prev}`); prev = k; from = x; } var last = x; } out.push(`${from}..${last}: ${prev}`); console.log(name.padEnd(46), out.join(' | ')); }
const R = (a, b, d) => { const o = []; for (let x = a; d > 0 ? x <= b : x >= b; x += d) o.push(x); return o; };
const r0 = game(); console.log('plain plan:', tell(r0), r0.t + 's', JSON.stringify(r0.taps));
for (const k of [1, 2, 3, 4]) row(`right Guard on no. ${k} behind the scout, at x`, 'gRx', R(240, 420, 4), {gR: k});
for (const k of [1, 2, 3]) row(`left Glide on no. ${k} coming back, at x`, 'glLx', R(370, 158, -4), {glL: k, gLx: 190});
for (const k of [1, 2, 3, 4]) row(`left Guard on no. ${k} after the left scout, at x`, 'gLx', R(370, 158, -4), {gL: k, glLx: 370});
for (const g of [300, 340]) row(`  left Guard no. 1, right Guard stands at ${g}`, 'gLx', R(g - 10, 158, -4), {gL: 1, gRx: g, glLx: g - 9});
row('scout gets the Glide at x', 'scoutX', R(240, 421, 4)); row('Tunnel in the hall at x', 'tunX', R(412, 241, -4)); row('Build on the slope at x', 'buildX', R(30, 156, 2));
console.log('deaths anywhere but the two bare edges:', odd);
