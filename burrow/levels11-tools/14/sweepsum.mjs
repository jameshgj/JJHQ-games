import fs from 'node:fs';
const rows = JSON.parse(fs.readFileSync(new URL('tables/sweep.json', import.meta.url)));
const txt = fs.readFileSync(new URL('tables/sweep.txt', import.meta.url), 'utf8');
const c = {}; for (const r of rows) { const t = ((c[r.tap] ??= {})[r.mode] ??= {}); t[r.cls] = (t[r.cls] || 0) + 1; }
let tap = '', out = ['rows by outcome (tap: mode {outcome: rows})', ...Object.entries(c).map(([k, v]) => k + ': ' + JSON.stringify(v)), '', 'stuck / lost / timed out rows (merged by sweep.mjs: direction, x range, y, early or turn, home count, spare text)'];
for (const l of txt.split('\n')) { if (/^\S.*tries/.test(l)) tap = l.split(' ')[0]; else if (/^ +(right|left)/.test(l) && /stuck|lost|time/.test(l)) out.push(tap + ' ' + l.trim().replace(/ +/g, ' ')); }
fs.writeFileSync(new URL('tables/sweep_summary.txt', import.meta.url), out.join('\n') + '\n');
console.log(out.slice(1, 12).join('\n')); console.log('lines', out.length);
