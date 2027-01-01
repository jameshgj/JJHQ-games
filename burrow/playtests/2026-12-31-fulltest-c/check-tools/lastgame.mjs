// for each replay: the games inside it (a new one each time the clock goes back or a demo starts/ends), and the jobs given in the last one
import fs from 'node:fs';
let none = 0, n = 0, games = 0; const byEnd = {};
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'utf8').split('\n'); let t0 = 0, seg = [{gives: 0, demo: false, acts: 0}], res = '';
  for (const l of L) {
    let m;
    if ((m = /^\s*(\d+) (.*?)\s+\(t=([\d.]+)\)$/.exec(l))) { const t = +m[3]; if (t < t0 - 0.05) seg.push({gives: 0, demo: false, acts: 0}); t0 = t; seg.at(-1).acts++; if (/starts the demo by the hook/.test(m[2])) { seg.push({gives: 0, demo: true, acts: 0}); t0 = 0; } }
    else if (/^\s+-> on \S+: give /.test(l)) seg.at(-1).gives++;
    else if (/^\s+-> burst answered: /.test(l)) seg.at(-1).gives += (l.match(/give:/g) ?? []).length;
    else if ((m = /^game \d+, \S+, \S+: (.*), \d+ distinct/.exec(l))) res = m[1];
  }
  const last = seg.at(-1); n++; games += seg.length; if (!last.gives) { none++; byEnd[res] = (byEnd[res] ?? 0) + 1; }
  if (process.env.EACH) console.log(f, res, 'games inside', seg.length, 'jobs given in each', seg.map((s) => (s.demo ? 'demo' : s.gives)).join(' '));
}
console.log(n + ' replays hold ' + games + ' games or demos; in ' + none + ' the last game, the one the ending in the log is about, had no job given', JSON.stringify(byEnd));
