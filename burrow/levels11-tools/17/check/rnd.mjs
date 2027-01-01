// random / greedy search. MODE=skip: games that dig round the stone's left end are dropped at once (claim 2). MODE=all: everything to the end (claims 5, 6)
import {R, level, cells, out, DT, game, hook} from './h.mjs';
const GY = +(process.env.GY || 485); const MODE = process.argv[2], N = +process.argv[3], seed = +process.argv[4], rnd = R.createRandom(seed), W = 480;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const tally = {games: 0, round: 0, homeMax: -1, wins: 0, crossed: 0, builds: 0, taken: {}, refused: {}}, loss = {}, odd = [];
const gate = (s) => { for (let i = 2; i < 130; i++) if (s.grid.dug[GY * W + i]) return true; return false; };
const t0 = Date.now();
for (let g = 0; g < N && Date.now() - t0 < 1500e3; g++) {
  let lastLoss; const taps = [];
  const s = game((type, d) => { if (type === 'lost') lastLoss = d; if (type === 'lost') { const where = d.how === 'fall' ? 'FALL' : d.y < 480 ? 'pond' : 'lake'; const k = where + ' x' + Math.round(d.x / 5) * 5; loss[k] = (loss[k] || 0) + 1; if (where === 'FALL' || (where === 'pond' && (d.x < 330 || d.x > 397)) || (where === 'lake' && d.x < 368)) if (odd.length < 12) odd.push({g, x: +d.x.toFixed(0), y: +d.y.toFixed(0), t: +s.time.toFixed(1), taps: taps.slice()}); } });
  const gk = rnd() < 0.85 ? 0 : rnd() < 0.7 ? 1 : 2, gx = 147 + rnd() * 183, rate = 1 / (1 + rnd() * 8); let guarded = rnd() < 0.06, next = 1 + rnd() * 8, isRound = false;
  const maxT = MODE === 'skip' ? 110 : 190;
  while (!s.over && s.time < maxT && !s.hopeless) {
    if (!guarded && s.lems[gk]?.x >= gx) { guarded = true; if (R.give(s, s.lems[gk], 'guard')) taps.push(['guard', gk, +gx.toFixed(0), 440]); }
    if (s.time > next) {
      const L = s.lems.filter((b) => b.alive && b.state === 'walk'), jobs = ['slant', 'tunnel', 'build'].filter((j) => s.counts[j] > 0);
      if (s.counts.guard > 0 && rnd() < 0.1) jobs.push('guard');
      if (!jobs.length && s.lems.some((b) => b.state === 'guard') && rnd() < 0.3) { const G = s.lems.find((b) => b.alive && b.state === 'guard'); R.release(s, G); taps.push(['release', G.id, +G.x.toFixed(0), +s.time.toFixed(1)]); next = s.time + 2; }
      else if (L.length && jobs.length) {
        let j = pick(jobs), b = pick(L);
        if (rnd() < 0.5) { const w = L.filter((o) => o.y > 445 || o.x < 150 || o.x > 300); if (w.length) b = pick(w); }        // lean to the unusual places
        if (MODE === 'all' && rnd() < 0.4) { const c = L.filter((o) => o.y > 535 && o.x > 300 && o.dir > 0).sort((a, b) => b.x - a.x)[0]; if (c && s.counts.build) { j = 'build'; b = c; } }
        const ok = R.give(s, b, j); (ok ? tally.taken : tally.refused)[j] = ((ok ? tally.taken : tally.refused)[j] || 0) + 1;
        if (ok) { taps.push([j, b.id, +b.x.toFixed(1), +b.y.toFixed(1), b.dir, +s.time.toFixed(2)]); next = s.time - Math.log(rnd() + 1e-9) / rate; }
        else next = s.time + 0.2;
      } else next = s.time + 1;
      if (!jobs.length && s.stuck) break;
    }
    R.step(s, DT);
    if (MODE === 'skip' && Math.round(s.time * 30) % 30 === 0 && gate(s)) { isRound = true; break; }
    if (MODE === 'skip' && s.lems.some((b) => b.alive && b.x > 340 && b.y < 445)) tally.crossed++;
    if (s.stuck && !s.counts.slant && !s.counts.tunnel && !s.counts.build) break;
  }
  for (let j = 400; j < 446; j++) for (let i = 479; i > (tally.far || 0); i--) if (s.grid.stair[j * W + i]) { tally.far = i; break; }
  tally.games++; if (isRound) tally.round++; else { tally.homeMax = Math.max(tally.homeMax, s.home); if (s.home >= 8) tally.wins++; if (MODE === 'all' && gate(s)) tally.round++; }
}
console.log(MODE, 'seed', seed, JSON.stringify(tally), ((Date.now() - t0) / 1000).toFixed(0) + 's'); console.log('losses:', Object.entries(loss).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ':' + v).join('  ')); console.log('odd:', JSON.stringify(odd.slice(0, 6)));
