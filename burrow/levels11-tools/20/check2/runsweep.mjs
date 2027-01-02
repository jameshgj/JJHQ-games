// Part 2: the run. Every job offered to every walker at every step, along the whole run, both ways: with no Guard, and with a Guard at every place, given to the 1st to 4th.
// Also looked for: a turn with no cause (cause: guard or builder within 9.5, or the burrow's step), a walker that stands still, feet off the floor, one that gets past the Guard.
// usage: node runsweep.mjs [guard spacing, default 3] [steps a second, default 30]
import * as L from './lib2.mjs';
const gap = +(process.argv[2] || 3), dt = 1 / +(process.argv[3] || 30), took = {}, odd = {}; let games = 0, offers = 0;
const note = (o, k, v) => { const g = (o[k] ||= {n: 0, x0: 1e9, x1: -1e9, e: v}); g.n++; if (v.x < g.x0) { g.x0 = v.x; } if (v.x > g.x1) { g.x1 = v.x; } };
const inRun = (b) => b.y < 331.5;
function game(gid, gx, glideTo, secs, digger = null) {
  const s = L.mk(), last = {}; games++; let guard = null;
  while (s.time < secs && !s.over) {
    if (glideTo !== null) { const b = s.lems[glideTo]; if (b && !b.glide && b.x < 300) L.give(s, b, 'glide'); }
    if (gid !== null && !guard) { const b = s.lems[gid]; if (b && L.walking(b) && b.x <= gx && inRun(b)) { if (L.give(s, b, 'guard')) guard = b; } }
    if (digger && s.counts.dig) { const b = s.lems.find((b) => L.walking(b) && digger(b)); if (b) L.give(s, b, 'dig'); }
    for (const b of s.lems) if (L.walking(b) && inRun(b)) { const c = {...s, counts: {...s.counts, guard: 1, build: 1, tunnel: 1, slant: 1, dig: 1}, emit: () => {}};
      for (const j of ['dig', 'tunnel', 'slant', 'build']) { const q = {...b}; c.lems = s.lems.map((l) => l === b ? q : l); offers++; c.counts[j] = 1; if (L.give(c, q, j)) note(took, j + (b.dir > 0 ? ' R ' : ' L ') + L.room(b) + (guard ? ', a Guard stands' : ''), {x: +b.x.toFixed(1), y: b.y, t: +s.time.toFixed(2), gx}); } }
    L.step(s, dt);
    for (const b of s.lems) { if (!L.live(b) || !inRun(b)) { delete last[b.id]; continue; } const p = last[b.id]; if (p && b.state === 'walk' && p.state === 'walk') {
        if (b.dir !== p.dir) { const cause = s.lems.some((g) => g !== b && (g.state === 'guard' || g.state === 'build') && Math.abs(g.x - b.x) < 9.5) ? 'guard' : b.x > 391 ? 'burrow step' : null; if (!cause) note(odd, 'turn for no reason', {x: b.x, y: b.y, t: s.time, gx, id: b.id}); }
        p.still = Math.abs(b.x - p.x) < 0.01 ? p.still + dt : 0; if (p.still > 0.3) note(odd, 'stands still', {x: b.x, y: b.y, t: s.time, gx, id: b.id});
        if (!L.isSolid(s, b.x, b.y + 0.5)) note(odd, 'feet off the floor', {x: b.x, y: b.y, t: s.time, gx, id: b.id});
        if (guard && guard.state === 'guard' && b.id > guard.id && b.x < guard.x - 1) note(odd, 'past the Guard', {x: b.x, y: b.y, t: s.time, gx, id: b.id});
        last[b.id] = {x: b.x, dir: b.dir, state: b.state, still: p.still}; } else last[b.id] = {x: b.x, dir: b.dir, state: b.state, still: 0};
      if (b.state === 'fall' && b.x > 103 && !(s.counts.dig === 0)) note(odd, 'falls inside the run', {x: b.x, y: b.y, t: s.time, gx, id: b.id}); }
  }
  return s;
}
game(null, 0, null, 30); game(null, 0, 0, 40);
for (const gid of [0, 1, 2, 3]) for (let gx = 409; gx > 101; gx -= gap) game(gid, gx, gid === 0 ? null : 0, 75);
console.log('games', games, 'offers of a job', offers); console.log('taken:'); for (const [k, v] of Object.entries(took).sort()) console.log('  ', k.padEnd(34), v.n + 'x', 'x ' + v.x0.toFixed(1) + '..' + v.x1.toFixed(1), 'first:', JSON.stringify(v.e));
console.log('odd:', Object.keys(odd).length ? '' : 'nothing'); for (const [k, v] of Object.entries(odd)) console.log('  ', k, v.n + 'x', 'x ' + v.x0.toFixed(1) + '..' + v.x1.toFixed(1), 'first:', JSON.stringify(v.e));
