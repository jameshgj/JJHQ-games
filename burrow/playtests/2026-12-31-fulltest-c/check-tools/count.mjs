// counts what the printed actions and answers of some replays say the games really did
import fs from 'node:fs';
const files = process.argv.slice(2).filter((f) => !f.startsWith('--')), each = process.argv.includes('--each');
const add = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };
const T = {games: 0, actions: 0, results: {}, level: {}, button: {}, jobs: {}, jobUnsure: 0, releases: 0, cardTaps: {}, demo: 0, bursts: 0, drags: 0, pinches: 0, waits: 0, waited: 0, refusals: {}, press: {}, other: 0, loading: 0, burstTaps: 0};
const rows = [];
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n'); let job = null, n = 0, burst = false, label = '', g = {seed: /(\d+)\.txt/.exec(f)?.[1], loading: 0, demo: 0, gives: 0, rel: 0};
  for (const l of L) {
    let m;
    if ((m = /^\s*(\d+) (.*)$/.exec(l)) && !/^\s+->/.test(l) && !/^\d+ distinct/.test(l)) {
      n = +m[1]; label = m[2].replace(/\s+\(t=[\d.]+\)$/, '');
      if (/^wait [\d.]+ s/.test(label)) { T.waits++; T.waited += +/^wait ([\d.]+)/.exec(label)[1]; }
      if (/^burst of (\d+)/.test(label)) { T.bursts++; burst = true; T.burstTaps += +/^burst of (\d+)/.exec(label)[1]; }
      if (/^drag /.test(label)) T.drags++; if (/^pinch /.test(label)) T.pinches++;
      if (/starts the demo by the hook/.test(label)) { T.demo++; g.demo++; job = null; }
      if (/Loading button/.test(label)) { T.loading++; g.loading++; }
      const c = /of the (\w+) card/.exec(label)?.[1] ?? (/on the start card/.test(label) ? 'start' : /watching bar/.test(label) ? 'watching' : /tap Play \((\w+)\)/.exec(label)?.[1] ?? (/Keep playing/.test(label) ? 'leave' : /"Finish here"|Start again on the card/.test(label) ? 'stuck/hopeless' : null));
      if (c) add(T.cardTaps, c);
    } else if ((m = /^\s+-> on (\S+): (\S+) (\S*) ?\| chosen (\S+), job (\S+), "(.*)"$/.exec(l))) {
      const [, on, kind, id, , after, say] = m, lvl = on === 'level';
      add(lvl ? T.level : T.button, kind.split('+')[0]);
      if (!lvl) add(T.press, on);
      if (kind.startsWith('give')) { g.gives++; const j = lvl ? (burst ? (after !== 'null' ? after : '?') : job) : on; if (j === '?' || j === null || j === 'null') T.jobUnsure++; else add(T.jobs, j); }
      if (kind.startsWith('release')) { T.releases++; g.rel++; }
      if (kind.startsWith('refuse') || kind.startsWith('noneLeft')) add(T.refusals, say);
      job = after === 'null' ? null : after; burst = false;
    } else if ((m = /^game (\d+), (\S+), \S+: (.*), (\d+) distinct failure/.exec(l))) { T.games++; add(T.results, m[3]); g.result = m[3]; g.fail = +m[4]; g.level = m[2]; }
    else if ((m = /^(\d+) distinct failure\(s\); the demo started by the hook (\d+)/.exec(l))) g.hook = +m[2];
  }
  T.actions += n; g.actions = n; rows.push(g);
}
if (each) for (const g of rows) console.log(g.seed, g.level, String(g.result).padEnd(11), 'actions', g.actions, 'gives', g.gives, 'releases', g.rel, 'demos', g.demo, 'loading taps', g.loading, 'failures', g.fail);
console.log(JSON.stringify(T, null, 1).replace(/\n\s{2,}/g, ' '));
