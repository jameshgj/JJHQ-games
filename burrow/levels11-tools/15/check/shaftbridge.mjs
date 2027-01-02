// The first wrong idea: the first one back gets the second Build, towards the shaft. From where does it hold the band, from where do they die?
import {fresh, clone, drop, run, tap, walks, R, where} from './lib.mjs';
const dt = 1 / 60, s = fresh(); run(s, (s) => s.lems[0] && walks(s.lems[0], 400, 4) && s.lems[0].x >= 345); tap(s, 0, 'build');
const row = []; run(s, (s) => s.lems.some((b) => walks(b, 330, 3) && b.dir < 0 && b.x < 198)); const id = s.lems.find((b) => walks(b, 330, 3) && b.dir < 0 && b.x < 198).id;
while (s.lems[id].state === 'walk') { const c = clone(s), x = c.lems[id].x; if (tap(c, id, 'build')) { run(c, (c) => c.time > 75); const P = c.log.filter((l) => l.type === 'step').slice(-1)[0]; row.push({x, lost: c.lost}); } drop(c); R.step(s, dt); }
let out = [], cur = null; for (const r of row) { const k = r.lost; if (cur && cur.k === k) cur.b = r.x; else { cur = {k, a: r.x, b: r.x}; out.push(cur); } }
console.log(out.map((o) => `x ${o.a.toFixed(1)} to ${o.b.toFixed(1)}: ${o.k} die`).join('\n'));
const near = row.filter((r) => r.x <= 110); console.log('of the starts at x 54 to 110:', near.filter((r) => r.lost === 0).length, 'of', near.length, 'hold everybody');
