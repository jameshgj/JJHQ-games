// node one.mjs <base> <n> <id> <job> : that one extra tap of the sweep, every temper, in full
import {newGame, act, tick, clone, band, place} from './lib.mjs'; import {carryOn, roomOpen, pitOpen} from './player.mjs'; import {TEMPERS} from './answers.mjs';
const [base, n, id, job] = process.argv.slice(2), opt = [{}, {guard: false}, {buildX: 320, guardX: 90}][+base];
const plan = (() => { const s = newGame(); carryOn(s, opt); return s.replay; })(); const s = newGame(); let k = 0;
while (s.n < +n) { while (k < plan.length && plan[k][0] <= s.n) { act(s, plan[k][1], plan[k][2]); k++; } tick(s); }
console.log('before', band(s), '| given', s.info.given.map((g) => `${g.t}s ${g.what}#${g.id}@${g.x}`).join(' ')); act(s, +id, job);
const out = TEMPERS.map((o) => { const c = clone(s); carryOn(c, o); return {o, c}; }); out.sort((a, b) => b.c.home - a.c.home);
console.log('homes by temper', TEMPERS.map((o) => out.find((r) => r.o === o).c.home).join(' '));
for (const {o, c} of out.slice(0, 1).concat(out.slice(-1))) console.log(JSON.stringify(o), c.home, 'home', c.time.toFixed(0) + 's', c.info.given.map((g) => `${g.t}s ${g.what}#${g.id}@${g.x},${g.y}${g.dir > 0 ? '>' : '<'}`).join(' '), '| now', band(c), `G${c.counts.guard}T${c.counts.tunnel}B${c.counts.build}`, 'open', roomOpen(c), pitOpen(c));
