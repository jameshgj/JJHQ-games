import fs from 'node:fs';
const rows = [0, 1].flatMap((p) => JSON.parse(fs.readFileSync(`sweep1-${p}.json`)));
const ok = rows.filter((r) => r.ok); console.log('asked', rows.length, 'taken', ok.length);
const by = (rs, f) => rs.reduce((m, r) => ((m[f(r)] = (m[f(r)] || 0) + 1), m), {});
for (const job of ['guard', 'glide', 'tunnel', 'build', 'release']) { const a = ok.filter((r) => r.job === job), no = rows.filter((r) => r.job === job && !r.ok);
  console.log(job.padEnd(8), 'taken', a.length, 'home', JSON.stringify(by(a, (r) => r.home)), '| refused', JSON.stringify(by(no, (r) => r.why))); }
console.log('build taken by place/dir/home', JSON.stringify(by(ok.filter((r) => r.job === 'build'), (r) => r.where + (r.dir > 0 ? '>' : '<') + r.home)));
console.log('tunnel taken by place/dir/home', JSON.stringify(by(ok.filter((r) => r.job === 'tunnel'), (r) => r.where + (r.dir > 0 ? '>' : '<') + r.home)));
const bad = ok.filter((r) => r.home < 8); console.log('under eight:', bad.length, JSON.stringify(by(bad, (r) => [r.base, r.job, r.where, 'k' + r.k, r.stair ? 'stair' : 'no stair', r.home].join(' '))));
