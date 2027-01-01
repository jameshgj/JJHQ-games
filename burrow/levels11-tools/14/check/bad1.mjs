import fs from 'node:fs';
const rows = [0, 1].flatMap((p) => JSON.parse(fs.readFileSync(`sweep1-${p}.json`))).filter((r) => r.ok && r.home < 8).sort((a, b) => a.base.localeCompare(b.base) || a.t - b.t);
for (const r of rows) console.log(r.base.padEnd(10), 't', r.t, r.job, '#' + r.k, r.x + (r.dir > 0 ? '>' : '<'), r.where, 'had', r.had, '-> home', r.home, 'lost', r.lost);
