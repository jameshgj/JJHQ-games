// Claim 5: at every stage, every job at every place (4 wide, 8 high) and direction a walker reaches; refused, or can eight still get home?
import {R, game, clone, until, res, play, policy, rescue} from './pol.mjs';
const JOBS = ['slant', 'tunnel', 'build'], t00 = Date.now();
export function stages(gx = 310, sx = 140) {
  const P = policy({gx}), o = {}; const s = game();
  const go = (c, m, f = P) => { const t = s.time; while (!s.over && s.time - t < m && !c(s)) { f(s); R.step(s, 1 / 30); } };
  go((s) => s.counts.guard === 0, 20); o.B = [clone(s), 26];
  go((s) => s.lems.some((b) => b.state === 'slant'), 20, policy({gx, sx, sw: 8})); go((s) => !s.lems.some((b) => b.state === 'slant'), 20, () => {}); o.C = [clone(s), 26];
  go((s) => s.lems.some((b) => b.state === 'tunnel'), 20); o.D = [clone(s), 26];
  go((s) => s.built, 40); o.E = [clone(s), 24];
  return o;
}
const loss = {}; const note = (s) => { for (const e of s.ev) if (e[0] === 'lost') { const k = e[4] === 'fall' ? 'FALL' : e[3] < 480 ? 'pond x' + Math.round(e[2] / 5) * 5 : 'lake x' + Math.round(e[2] / 5) * 5; loss[k] = (loss[k] || 0) + 1; } };
if (process.argv[1].endsWith('c5.mjs') && process.argv[2] === 'sweep') {
  const o = stages(+process.argv[4] || 310, +process.argv[5] || 140);
  for (const st of process.argv[3].split('')) {
    const [s0, span] = o[st], s = clone(s0), seen = new Set(), T = {}, bad = [], tun = {}; const t0 = s.time;
    while (s.time - t0 < span && !s.over) {
      for (const b of s.lems) { if (!b.alive || b.state !== 'walk' || b.aim || b.turn > 0) continue;
        for (const job of JOBS) { const key = [job, Math.round(b.x / 4), Math.round(b.y / 8), b.dir].join(); if (seen.has(key) || s.counts[job] <= 0) continue; seen.add(key);
          const c = clone(s), before = JSON.stringify(c.counts), cb = c.lems.find((o) => o.id === b.id); const t = (T[job] ||= {refused: 0, ten: 0, nine: 0, eight: 0, bad: 0});
          if (!R.give(c, cb, job)) { t.refused++; if (JSON.stringify(c.counts) !== before) bad.push('REFUSED BUT SPENT ' + key); continue; }
          if (st !== 'B' && job === 'build' && b.y > 535 && b.x > 204) c.built = true;
          let r = rescue(c); if (r.home < 8 && c.built) { const d = clone(c); d.built = false; const r2 = rescue(d); if (r2.home > r.home) r = r2; }
          t[r.home >= 10 ? 'ten' : r.home === 9 ? 'nine' : r.home === 8 ? 'eight' : 'bad']++;
          if (r.home < 8) bad.push(`${job} x${b.x.toFixed(0)} y${b.y.toFixed(0)} ${b.dir > 0 ? '>' : '<'} t+${(s.time - t0).toFixed(1)} best ${r.home}`);
          if (job === 'tunnel' && b.dir > 0 && b.x < 204) { const d = clone(c); d.counts.tunnel = 0; until(d, (d) => d.lems.some((o) => o.alive && o.x > 206 && o.y > 530 && o.y < 560), 45); (tun[d.lems.some((o) => o.alive && o.x > 206 && o.y > 530) ? 'opens' : 'stops'] ||= []).push(Math.round(b.y)); }
        } }
      if (st === 'E' || st === 'D') policy({bx: st === 'D' ? 1e9 : 302})(s); R.step(s, 1 / 30);
    }
    console.log('stage', st, JSON.stringify(T), ((Date.now() - t00) / 1000).toFixed(0) + 's'); if (Object.keys(tun).length) console.log('  one tunnel > by y:', Object.entries(tun).map(([k, v]) => k + ' y ' + Math.min(...v) + '..' + Math.max(...v) + ' (' + v.length + ')').join(', ')); console.log('  cannot be won any more:', bad.length, bad.slice(0, 40).join(' ; '));
  }
}
