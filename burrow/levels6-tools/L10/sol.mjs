import {load, play, R} from './lib.mjs';
const L = await load(process.argv[2]); const seen = new Set(); let counts = null;
L.script = L.script.map((a) => ({...a, when: (b, s) => { const v = a.when(b, s); if (v && !seen.has(a.key) ) { a._last = {id: b.id, x: b.x, y: b.y, t: s.time}; } return v; }, _a: a}));
const info = new Map();
const r = play(L, {extra: (s) => { if (counts) for (const k of Object.keys(s.counts)) if (s.counts[k] < counts[k]) {} counts = {...s.counts}; }});
for (const a of L.script) if (a._a._last) console.log(a.key, '#' + a._a._last.id, 'x', a._a._last.x.toFixed(0), 'y', Math.round(a._a._last.y), 't', a._a._last.t.toFixed(1));
console.log('home', r.s.home, 'time', r.s.time.toFixed(1));
