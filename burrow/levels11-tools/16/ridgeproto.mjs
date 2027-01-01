// the same guardless Build on the ridge, on the prototype (arg: overrides for shape3's numbers)
import {build} from './proto/shape3.mjs'; import {play} from './h.mjs'; import {play as pp} from './proto/lib.mjs'; import {B1, T1, onRidge} from './h.mjs';
const P = build(JSON.parse(process.argv[2] ?? '{}')); const T = T1([0]);
for (let k = 1; k <= 4; k++) { const ok = []; for (let x = 67; x <= 155; x++) { const seen = new Set(); const B = {job: 'build', after: [1], when: (b, s) => { for (const l of s.lems) if (onRidge(l) && l.dir < 0 && l.x <= x) seen.add(l.id); return onRidge(b) && b.dir < 0 && b.x <= x && [...seen][k - 1] === b.id; }}; const q = pp(P, [B1(), T, B], {stopStuck: false, limit: 200}); if (q.home >= 8) ok.push(x + ':' + q.home); } console.log(k, ok.length, ok.join(' ')); }
