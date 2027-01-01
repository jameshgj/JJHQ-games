// The sweep's Guard rows that sweeprows.mjs cannot meet at 1/60 s, played at the sweep's own 1/30 s: the Guard at its place, let go, and the way home.
// Usage: node tworows.mjs "dir,x,y,mode" ...      (as sweep.txt prints them; the place is matched by the sweep's own bins)
import {L, R, walk, noB, T1, rescue, B1} from './h.mjs';
const demo = (await import('/home/claude/work/critter/levels/over-the-ice/demo.js')).default;
for (const a of process.argv.slice(2)) { const [dir, x, y, mode] = a.split(',').map((v, i) => (i < 3 ? +v : v)); let best = null;
  const key = (b) => b.dir + ',' + Math.floor(b.x / 5) + ',' + Math.round(b.y / 12), want = dir + ',' + Math.floor(x / 5) + ',' + Math.round(y / 12);
  for (const wait of [1, 4, 8, 15]) { const s = R.createGame(L.level, L.cells), done = {}; let tG = null, sent = false, at = null; const [rb, rt] = rescue([]);
    while (!s.over && s.time < 300) { const give = (k, job, when) => { if (done[k]) return; const b = s.lems.find((l) => l.alive && when(l, s, done)); if (b && R.give(s, b, job)) done[k] = true; };
      if (tG === null && (mode === 'early' || (done.b && done.t))) { const b = s.lems.find((l) => walk(l) && key(l) === want); if (b && R.give(s, b, 'guard')) { tG = s.time; at = [+b.x.toFixed(1), b.y, +s.time.toFixed(1)]; } }
      give('b', 'build', demo[0].when); if (done.b) give('t', 'tunnel', demo[1].when);
      if (tG !== null && !sent && s.time > tG + wait) { const g = s.lems.find((l) => l.alive && l.state === 'guard'); if (g) sent = R.release(s, g); }
      if (sent && s.counts.tunnel === 2) { const b = s.lems.find((l) => l.alive && T1([]).when(l, s)); if (b) R.give(s, b, 'tunnel'); }
      if (sent) { give('rb', 'build', rb.when); if (done.rb) give('rt', 'tunnel', rt.when); }
      R.step(s, 1 / 30); if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b); }
    if (!best || s.home > best.home) best = {home: s.home, wait, at, t: +s.time.toFixed(0)}; if (s.home === 10) break; }
  console.log(a, JSON.stringify(best)); }
