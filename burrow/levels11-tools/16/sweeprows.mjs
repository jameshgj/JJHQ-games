// The way back for every stuck try of sweep.json, each proved by a play (the moved tap made again at its place and time, then the answer).
import fs from 'node:fs';
import {play, walk, noB, B1, T1, G, rescue, rel, inRoom} from './h.mjs';
import * as H from './h.mjs';
// the demo's own taps, whatever places it uses, and when they fall
const demo = (await import('/home/claude/work/critter/levels/over-the-ice/demo.js')).default, D = (i, after) => ({job: demo[i].job, after, when: demo[i].when});
const [tB, tT] = play([D(0, []), D(1, [0])]).done.map((d) => d.t);
const rows = JSON.parse(fs.readFileSync('sweep.json')), by = {}, fail = [], out = [];
const bad = rows.filter((r) => !['all', 'pass', 'refused', 'not reached'].includes(r.cls));
const add = (k, v) => { (by[k] ??= {tries: 0, proved: 0, ways: {}}); by[k].tries++; if (v) { by[k].proved++; by[k].ways[v] = (by[k].ways[v] ?? 0) + 1; } };
for (const r of bad) {
  // (the sweep steps at 1/30 s, this at 1/60: after a second the match may be a little looser)
  const moved = (after) => ({job: r.tap, after, when: (b, s) => { const k = s.time > r.t + 1 ? 2.5 : 1; return walk(b) && s.time > r.t - 0.2 && b.dir === r.dir && Math.abs(b.x - r.x) <= 1.2 * k && Math.abs(b.y - r.y) <= 2 * k; }});
  let way = null, best = -1;
  if (r.tap === 'guard') {
    // the demo's earlier taps that had been made by then, then the guard, then let it go and finish: rest of the stair and tunnel, then the pit rescue
    const pre = [r.t > tB - 0.1 ? D(0, []) : null, r.t > tT - 0.1 ? D(1, [0]) : null].filter(Boolean), n = pre.length;
    for (const d of [1, 8, 20, 40]) {
      const taps = [...pre, moved([]), rel(n, d)];
      if (n < 1) taps.push(B1(340, -1, [taps.length - 1]));
      const bi = n < 1 ? taps.length - 1 : 0;
      if (n < 2) taps.push({...T1([bi]), after: [bi, n + 1]});
      taps.push(...rescue([n + 1], taps.length));
      // a guard in the way of the one sent to tunnel: its Tunnel is given back, and is given again
      if (n === 2) taps.push({...T1([n + 1]), when: (b, s) => s.counts.tunnel === 2 && T1([]).when(b, s)});
      const q = play(taps, {limit: 300}); if (!q.done[n]) break; best = Math.max(best, q.home);
      if (q.home >= 8) { way = `let the guard go, finish, build and tunnel out of the pit`; break; }
    }
  } else if (r.tap === 'build') {
    for (let x2 = 340; x2 >= 230 && !way; x2 -= 2) {
      const q = play([moved([]), B1(x2, -1, [0]), T1([1]), G([2])]); if (!q.done[0]) break; best = Math.max(best, q.home);
      if (q.home >= 8) way = 'second Build from the far half of the room, Tunnel, Guard';
    }
  }
  add(`${r.tap} ${r.cls}`, way);
  if (!way) fail.push([r.tap, r.mode, r.dir, r.x, r.y, r.t, best]);
}
const cls = {}; for (const r of rows) cls[r.tap + ' ' + r.cls] = (cls[r.tap + ' ' + r.cls] ?? 0) + 1;
out.push('all tries by tap and outcome: ' + JSON.stringify(cls), 'stuck tries and their way back: ' + JSON.stringify(by, null, 1), `not proved: ${fail.length} ${JSON.stringify(fail)}`, `deaths ${H.deaths}, longest fall ${Math.round(H.maxFall)}`);
fs.writeFileSync('sweeprows.txt', out.join('\n') + '\n');
console.log(out.join('\n').slice(0, 3000));
