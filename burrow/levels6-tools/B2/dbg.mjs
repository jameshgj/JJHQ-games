// node dbg.mjs <level> <k> <gx>  : deaths and jobs for a guard on returner k
import {load, play, guardNth} from './lib.mjs';
const L = await load(process.argv[2]); const rec = {};
const r = play(L, {skip: ['guard'], extra: guardNth(+process.argv[3], +process.argv[4], rec), end: 250});
console.log(rec, 'sent', [...r.sent].map((i) => L.script[i].key).join(','), 'home', r.s.home, r.s.counts);
console.log(r.info.turns.map((u) => '#' + u.id + '@' + u.t.toFixed(1) + ' x' + u.x.toFixed(0)).join(' '));
for (const d of r.info.deaths) console.log(' death', d.how, d.t.toFixed(1), d.x, d.y);
