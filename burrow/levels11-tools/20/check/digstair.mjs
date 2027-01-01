// A Dig given on the scout's first stair, over the kerb: taken? spent? what does it leave?
import * as L from './lib.mjs';
const s = L.carry(L.createGame(L.level, L.cells), L.scoutFirst({guardIce: false}), {stopWhen: (s) => s.lems.some((b) => b.id > 0 && b.y > 400)}).state; const out = {};
for (let k = 0; k < 30 * 14; k++) { for (const b of s.lems) if (L.walking(b) && b.x > 45 && b.x < 135 && b.y > 380 && b.y < 500) { const c = L.clone(s); const x = b.x.toFixed(0), y = Math.round(b.y); if (!L.give(c, c.lems[b.id], 'dig')) { (out['refused ' + c.refusal.code] ||= []).push(+x); continue; }
    const before = c.grid.solid.reduce((a, v) => a + v, 0), aim = c.lems[b.id].aim; for (let i = 0; i < 240; i++) L.step(c, 1 / 30); const d = c.lems[b.id];
    (out[`TAKEN at ${b.x.toFixed(1)},${y}${b.dir > 0 ? 'R' : 'L'}: ` + (c.counts.dig ? 'given back' : 'spent') + `, 8 s later it is ${d.alive ? d.state + ' at ' + d.x.toFixed(0) + ',' + d.y.toFixed(0) : 'gone'}, cells dug ${before - c.grid.solid.reduce((a, v) => a + v, 0)}`] ||= []).push(+x); } L.step(s, 1 / 30); }
for (const [k, v] of Object.entries(out)) console.log(k, v.length, 'x', Math.min(...v), 'to', Math.max(...v));
