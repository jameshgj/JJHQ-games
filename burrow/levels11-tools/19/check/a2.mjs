// claim a: my own hunt for a way round. node a1.mjs mode games seed [secs]
//  T  (a2: with the Guard in the last room) nobody digs in the patch and no Guard above y 660: every other job at random, Builds boosted to 6 (the tray has 2). How many live to the shelf?
//  B  pit and crossing as they should be, NO Guard anywhere; everything else boosted (Build 6, Dig 4, Slant 3, Tunnel 4) at random. Does anybody get home?
//  R  the true tray, pit allowed or not, the Guard anywhere but in the last passage: everything at random, with a bias to useful places. Best count home?
//  H  the hollow: N Builds (1, 2, 3) by whoever is highest in it, either way: how high does anybody get? (the way out is at y 680, a step is 9)
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
import {game, walk, where, inHole} from './bot.mjs';
const [mode, n = '500', seed = '1', secs = '500'] = process.argv.slice(2), rnd = createRandom(+seed * 7561 + mode.charCodeAt(0)), t00 = Date.now();
const int = (k) => Math.floor(rnd() * k), pick = (a) => a[int(a.length)], hist = {}, tops = {}; let best = -1, g = 0;
const note = (r, extra) => { hist[r.home] = (hist[r.home] ?? 0) + 1; if (r.home > best || r.home >= 8) { best = Math.max(best, r.home); console.log(`${mode} game ${g}: ${r.home} home, ${r.lost} lost ${extra ?? ''} | ${r.told.join(' | ').slice(0, 700)}`); } };
for (; g < +n && Date.now() - t00 < +secs * 1000; g++) {
  if (mode === 'H') { const N = 1 + int(3), S = {n: 0, next: 60 + rnd() * 30, top: 740}; 
    const r = game({guard: false, early: true, max: 230, jobs: {build: 1 + N}, extra: (s, a) => { for (const b of s.lems) if (b.alive && where(b) === 'hollow' && b.state !== 'fall') S.top = Math.min(S.top, b.y); else if (b.alive && b.esc === undefined && where(b) === 'last' && b.hol) b.esc = true; for (const b of s.lems) if (where(b) === 'hollow') b.hol = true;
      if (S.n < N && a.st.built && s.time > S.next) { const d = pick([1, -1]), L = s.lems.filter((b) => walk(b) && where(b) === 'hollow' && b.dir === d).sort((p, q) => p.y - q.y); for (const b of L.slice(0, 2)) if (a.give(b, 'build')) { S.n++; S.next = s.time + 3 + rnd() * 14; break; } } }});
    const k = `${N} Builds in the hollow`; tops[k] = Math.min(tops[k] ?? 999, S.top); note(r, k + ', highest feet y ' + S.top.toFixed(0)); continue; }
  const plan = [], m = mode === 'R' ? 2 + int(7) : 3 + int(9), pool = mode === 'T' ? ['build', 'build', 'build', 'dig', 'slant', 'tunnel'] : ['build', 'build', 'build', 'dig', 'slant', 'tunnel', ...(mode === 'R' ? ['guard', 'guard', 'glide'] : [])];
  for (let i = 0; i < m; i++) plan.push({job: pick(pool), t: 0.7 + (mode === 'T' ? rnd() * 32 : mode === 'B' ? 45 + rnd() * 130 : rnd() * 160), id: int(10), dir: pick([0, 1, -1]), lazy: rnd() < 0.5});
  plan.sort((p, q) => p.t - q.t); const usePit = mode === 'B' || (mode === 'R' && rnd() < 0.7);
  const r = game({pit: usePit, digX: 181 + rnd() * 48, digId: mode === 'R' ? int(3) : 1, guard: mode === 'T', early: true, noBuild: false, buildX: 349 + rnd() * 80, floorJob: pick(['dig', 'slant']), noGlide: mode === 'R' && rnd() < 0.1, max: 260,
    jobs: mode === 'T' ? {build: 6, guard: 1} : mode === 'B' ? {build: 6, dig: 4, slant: 3, tunnel: 4, guard: 0} : undefined,
    extra: (s, a) => { for (const p of plan) { if (p.done || s.time < p.t) continue; if (s.time > p.t + 25) { p.done = 1; continue; }
      const L = p.lazy ? [s.lems[p.id]] : s.lems; for (const b of L) { if (!b || !walk(b) || (p.dir && b.dir !== p.dir)) continue; const w = where(b);
        if (mode === 'T' && ['dig', 'slant', 'tunnel'].includes(p.job) && b.y < 408) continue;                 // no hole at the top
        if (p.job === 'guard' && w === 'last') continue;
        if (a.give(b, p.job)) { p.done = 1; break; } } }
      if (mode === 'R' && s.time > 60) for (const b of s.lems) if (b.alive && b.state === 'guard' && rnd() < 0.002) a.rel(b); }});
  note(r, `low ${r.s.lems.filter((b) => b.y > 560 && (b.alive || b.state === 'exit')).length}`);
}
console.log(`mode ${mode} seed ${seed}: ${g} games in ${((Date.now() - t00) / 1000).toFixed(0)} s, by number home ${JSON.stringify(hist)} ${Object.keys(tops).length ? JSON.stringify(tops) : ''}`);
