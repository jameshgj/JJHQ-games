// The burrow end of the run, tried in memory: no ledge, the low ice roof all the way, and the end wall at x = W.
// For each W: a wrong first guard on #0 at every x, answered after every wait by the second guard on the one nearest behind it.
// usage: node burrowend.mjs W [W ...]      (W = now: the ground as built)
import {R, F, level, cells, play, fresh} from './lib.mjs';
const S = 400, all = {};
for (const w of process.argv.slice(2)) {
  const c = cells.slice(), lv = JSON.parse(JSON.stringify(level));
  if (w !== 'now') {
    lv.spawn.y = S; lv.burrow.y = S;
    for (let x = 20; x < 112; x++) for (let y = S - 62; y < S + 12; y++) c[y * 480 + x] = x < +w || y < S - 20 || y >= S ? 3 : 0;
  }
  const T = {early: {n: 0, bad: 0, behind: 0, worst: 0}, late: {n: 0, bad: 0}}; let builds = 0, tunnels = 0, asked = 0; const where = {};
  for (let gx = 87; gx <= 150; gx += gx < 112 ? 1 : 6) for (const wait of [0, 0.5, 1, 1.5, 2, 3, 4, 5.5, 7, 9, 12, 14, 17, 21, 30]) {
    const s = R.createGame(lv, c); s.deaths = []; s.did = {}; s.emit = (t) => { if (t === 'lost') s.deaths.push(1); };
    let t1 = null, t2 = null, bx = 0, out = 0;
    play(s, {g: null, k: null, bx: 346, patient: () => t2 === null || !s.did.built, each: (q) => {
      const a = q.lems[0]; if (!a) return;
      if (t1 === null && a.state === 'walk' && a.x >= gx && R.give(q, a, 'guard')) t1 = q.time;
      if (t1 !== null && t2 === null) {
        for (const l of q.lems) if (l !== a && l.alive && l.state === 'walk' && Math.round(q.time * 30) % 7 === 0) { asked++; const keep = {...q.counts}; for (const j of ['build', 'tunnel']) { const was = {...l, aim: l.aim}; if (R.give(q, l, j)) { j === 'build' ? builds++ : tunnels++; Object.assign(l, was); } } q.counts = keep; }
        if (q.time >= t1 + wait) { const near = q.lems.filter((l) => l !== a && l.alive && l.state === 'walk' && l.x < a.x).sort((u, v) => v.x - u.x)[0];
          if (near && R.give(q, near, 'guard')) { t2 = q.time; bx = near.x; out = q.spawned; q.did.guard = true; R.give(q, a, 'glide'); } } }
      if (t2 !== null && !q.did.sent && q.time > t2 + 0.6) q.did.sent = R.release(q, a);
    }}, 300);
    const k = out < 10 ? T.early : T.late; k.n++;
    if (s.home < 8) { k.bad++; if (out < 10 && bx <= 86) k.behind++; where[gx] = (where[gx] || 0) + 1; }
  }
  console.log(`end wall at ${w}: answered before all are out: ${T.early.bad} of ${T.early.n} under eight home (${T.early.behind} of them with the second guard at or behind the hole); after all are out: ${T.late.bad} of ${T.late.n}; Builds taken ${builds}, Tunnels taken ${tunnels} of ${asked} askings; first guard at x: ${Object.entries(where).map((e) => e.join('x')).join(' ').slice(0, 220)}`);
}
