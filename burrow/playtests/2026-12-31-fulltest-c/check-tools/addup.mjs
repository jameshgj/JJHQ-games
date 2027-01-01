import fs from 'node:fs';
const t = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const rows = t.map((l) => /^([a-z0-9-]+?)\s*(\d+) games, (\d+) clean, (\d+) actions; ended: (.*)$/.exec(l)).filter(Boolean);
let g = 0, c = 0, a = 0; const e = {};
for (const [, n, G, C, A, E] of rows) { const ends = Object.fromEntries(E.split(', ').map((x) => { const m = /^(.*) (\d+)$/.exec(x); return [m[1], +m[2]]; })); const s = Object.values(ends).reduce((x, y) => x + y, 0); g += +G; c += +C; a += +A; for (const k in ends) e[k] = (e[k] ?? 0) + ends[k]; console.log(n.padEnd(18), G, C, A, 'ends sum', s, s === +G ? 'ok' : 'WRONG', (A / G).toFixed(1) + ' actions a game'); }
console.log('levels', rows.length, 'games', g, 'clean', c, 'actions', a, JSON.stringify(e), 'sum of endings', Object.values(e).reduce((x, y) => x + y, 0));
