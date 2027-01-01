// Part 5: two JSON results compared by rule + name (names may repeat: compared as lists in order).
import fs from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f)));
const by = (j) => { const m = new Map(); for (const r of j.results) { const k = r.rule + ' | ' + r.name; (m.get(k) ?? m.set(k, []).get(k)).push(r); } return m; };
const A = by(a), B = by(b), n = (j, ok) => j.results.filter((r) => r.ok === ok).length;
console.log('first ' + a.results.length + ' (' + n(a, true) + ' pass, ' + n(a, false) + ' fail), second ' + b.results.length + ' (' + n(b, true) + ' pass, ' + n(b, false) + ' fail); distinct names ' + A.size + ' / ' + B.size);
for (const r of b.results.filter((r) => !r.ok)) console.log('RED in the second: ' + r.rule + ' ' + r.name + ' :: ' + r.saw.slice(0, 300));
const out = {gone: [], added: [], changed: [], times: []};
for (const [k, v] of A) { const w = B.get(k); if (!w) out.gone.push(k + (v.every((r) => r.ok) ? '' : ' [red in the first]')); else { if (w.length !== v.length) out.times.push(k + ': ' + v.length + ' -> ' + w.length); if (v.some((r) => !r.ok) !== w.some((r) => !r.ok)) out.changed.push(k); } }
for (const k of B.keys()) if (!A.has(k)) out.added.push(k);
for (const [k, v] of Object.entries(out)) { console.log('== ' + k + ': ' + v.length); for (const x of v.slice(0, 40)) console.log('   ' + x.slice(0, 210)); }
const na = new Set(a.notes), nb = new Set(b.notes); console.log('== notes only in the first: ' + [...na].filter((x) => !nb.has(x)).length); for (const x of na) if (!nb.has(x)) console.log('   - ' + x.slice(0, 200)); console.log('== notes only in the second:'); for (const x of nb) if (!na.has(x)) console.log('   + ' + x.slice(0, 200));
