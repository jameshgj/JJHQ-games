// Part 5: the level's own solution at different step sizes and with every tap late. A refused tap (the job is kept) is given again the next time the
// lemming is in the right place, as a player would; an order waits for the ones before it of the same job. usage: node demo.mjs [plain]
// plain: exactly as written in demo.js, each entry on its own clock and used up by its one tap, refused or not.
import * as L from './lib.mjs';
const script = (await import('/home/claude/work/critter/levels/last-light/demo.js')).default;
const plain = process.argv[2] === 'plain';
function run(dt, late, only = null) {
  const s = L.createGame(L.level, L.cells), n = script.length, who = [], due = [], sent = [], no = []; let maxFall = 0, badLoss = '';
  while (!s.over && s.time < 400) {
    for (let i = 0; i < n; i++) {
      if (sent[i]) continue; const a = script[i];
      if (!plain && script.some((o, j) => j < i && o.job && o.job === a.job && !sent[j])) continue;
      if (!who[i]) { const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (!b) continue; who[i] = b; due[i] = s.time + (only === null || only === i ? late : 0); }
      if (s.time >= due[i] - 1e-9) { const ok = a.release ? L.release(s, who[i]) : L.give(s, who[i], a.job); if (ok) sent[i] = s.time; else { no.push(a.key + ':' + s.refusal.code); who[i] = null; if (plain) sent[i] = s.time; } }
    }
    L.step(s, dt);
    for (const b of s.lems) if (L.live(b) && b.state === 'fall' && !b.gliding) maxFall = Math.max(maxFall, b.fall);
  }
  return {home: s.home, lost: s.lost, time: +s.time.toFixed(1), over: s.over, longestBareFall: +maxFall.toFixed(0), refusedTaps: no.length, refused: [...new Set(no)].join(' '), notGiven: script.filter((a, i) => !sent[i]).map((a) => a.key).join(' ')};
}
for (const dt of [1 / 60, 1 / 30, 1 / 20]) for (const late of [0, 0.3, 1]) console.log('step 1/' + Math.round(1 / dt), 'late', late, JSON.stringify(run(dt, late)));
for (const late of [0.3, 0.6, 1, 2]) for (let i = 0; i < script.length; i++) { const r = run(1 / 30, late, i); if (r.home < 10) console.log('only', script[i].key.padEnd(9), 'late', late, JSON.stringify(r)); }
console.log('(single late taps not listed: ten home)');
