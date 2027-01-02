// Point c: first stair begun at every frame on the shore x (by lemming `who`), Dig by the k-th lemming that comes back at every place of the patch,
// then sensible play: second Build to whoever leads in the cellar at x <= 310, Tunnel to the first one in the finished pit that faces right.
// node grid_c.mjs who kmax xstep2 framestep dt > out
import {fresh, clone, drop, run, tap, walks, R, sum, where, CURED, P} from './lib.mjs';
const who = +(process.argv[2] ?? 0), kmax = +(process.argv[3] ?? 3), dx2 = +(process.argv[4] ?? 2), every = +(process.argv[5] ?? 3), dt = 1 / +(process.argv[6] ?? 60);
export const inPit = (b) => b.state === 'walk' && b.x > 90 && b.x < 140 && b.y > 340 && b.y < 395;
export const lead = (s, x) => { let m = null; for (const b of s.lems) if (b.state === 'walk' && b.y > (CURED ? 560 : P.cy0) && b.y < (CURED ? 600 : P.cy1) && b.dir < 0 && b.x <= (CURED ? Math.max(x, 330) : x) && b.x > P.cx && (!m || b.x < m.x)) m = b; return m; };
export function finish(s, {xb = P.xb, wait = 0, dt = 1 / 60, tmax = 260} = {}) {       // sensible play to the end
  let t0 = null, built = s.counts.build === 0, tun = s.counts.tunnel === 0;
  while (!s.over && s.time < tmax) {
    R.step(s, dt);
    if (!built) { const g = lead(s, xb); if (g) built = tap(s, g.id, 'build'); }
    if (!tun) {
      if (t0 === null && s.log.some((l) => l.type === 'digStopped')) t0 = s.time;
      if (t0 !== null && s.time >= t0 + wait) { const p = s.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0); if (p) tun = tap(s, p.id, 'tunnel'); }
    }
    if (s.stuck && s.time > 120) break;
  }
  return s;
}
if (process.argv[1].endsWith('grid_c.mjs')) {
  const tab = {}, bad = []; let n = 0; const s = fresh(); let f = 0;
  run(s, (s) => s.lems[who] && walks(s.lems[who], 400, 4) && s.lems[who].x >= 318, 60, dt);
  while (s.lems[who].state === 'walk') {
    if (f++ % every === 0) {
      const a = clone(s), x1 = a.lems[who].x;
      if (tap(a, who, 'build')) {
        // the order in which they come back over x = 137
        const order = [], done = new Set();
        while (!a.over && a.time < 60 && order.length < kmax + 1) {
          R.step(a, dt);
          if (a.counts.build > 0) { const g = lead(a, P.xb); if (g) tap(a, g.id, 'build'); }       // the second Build may be due before the Dig
          for (const b of a.lems) if (walks(b, 330, 3) && b.dir < 0 && b.x <= 136 && !order.includes(b.id)) order.push(b.id);
          for (let k = 0; k < Math.min(kmax, order.length); k++) {
            const b = a.lems[order[k]]; if (!walks(b, 330, 3) || b.x < 96 || b.x > 136 || b.dir > 0) continue;
            const cell = Math.ceil((b.x - 96) / dx2); if (done.has(k + ':' + cell)) continue; done.add(k + ':' + cell);
            const c = clone(a); const x2 = b.x;
            if (tap(c, b.id, 'dig')) {
              finish(c, {dt}); n++;
              const key = `k${k + 1}`; (tab[key] ??= {}); tab[key][c.home] = (tab[key][c.home] ?? 0) + 1;
              if (c.home < 10 - k - (who ? who : 0)) bad.push({x1: +x1.toFixed(2), k: k + 1, x2: +x2.toFixed(1), ...sum(c), taps: c.taps.map((t) => `${t.t} ${t.job}>${t.id} ${t.x}${t.ok ? '' : '!' + t.why}`).join(' | '), lost: c.log.filter((l) => l.type === 'lost').map((l) => `${l.t} ${l.how}@${l.x}`).join(' '), at: where(c)});
            } else bad.push({x1, k: k + 1, x2, refused: c.refusal.code});
            drop(c);
          }
          if (a.lost >= kmax) break;
        }
        if (order.length < 3) bad.push({x1, order});
      }
      drop(a);
    }
    R.step(s, dt);
  }
  console.log('builder', who, 'plays', n, JSON.stringify(tab), 'below expected', bad.length);
  for (const b of bad) console.log(JSON.stringify(b));
}
