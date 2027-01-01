import fs from 'node:fs';
for (const [name, from] of [['hold-the-line', 330], ['long-way-round', 172]]) {
  const get = (v) => JSON.parse(fs.readFileSync('stairjobs_' + name + '_' + v + '_' + from + '.json')).cases.filter((c) => c.lost > 0 && c.home < 10);
  const key = (c) => [c.bx, c.job, c.id, c.t].join();
  const b = get('before'), a = get('after_B'), bk = new Set(b.map(key));
  const fresh = a.filter((c) => !bk.has(key(c)));
  console.log(name, 'before', b.length, 'after', a.length, 'new after', fresh.length, JSON.stringify(fresh.slice(0, 4)));
  console.log('  after, on a stair:', a.filter((c) => c.on).length, 'by y', JSON.stringify(a.filter((c) => c.on).reduce((m, c) => (m[c.y] = (m[c.y] || 0) + 1, m), {})),
    'sample', JSON.stringify(a.filter((c) => c.on).filter((c, i) => i % 60 === 0)));
}
