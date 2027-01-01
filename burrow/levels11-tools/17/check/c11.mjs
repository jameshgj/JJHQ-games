import {R, clone, policy, rescue} from './pol.mjs';
import {stages} from './c5.mjs';
import {best} from './c5b.mjs';
const o = stages(310, 140), r = {};
for (const st of ['D', 'E']) for (let x = 56; x <= 106; x += 2) { const s = clone(o[st][0]), P = policy(); let b; const t0 = s.time; while (s.time - t0 < 24 && !(b = s.lems.find((b) => b.state === 'walk' && !b.aim && b.turn <= 0 && b.dir > 0 && Math.abs(b.x - x) < 1 && b.y > 528 && b.y < 540))) { P(s); R.step(s, 1 / 30); } if (!b) { (r[st + ' nobody'] ||= []).push(x); continue; } const ok = R.give(s, b, 'slant'); (r[st + (ok ? ' ' + Math.max(best(s)[0], rescue(s).home) + ' home' : ' refused')] ||= []).push(x); }
console.log(JSON.stringify(r));
