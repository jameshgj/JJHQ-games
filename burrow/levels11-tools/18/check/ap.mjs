// A sensible player who looks at the level every 0.4 s and does the next plain thing. Used after any slip.
import {R, fresh, top, W, slope, alive, onTop, built, edge} from './kit.mjs';
export function adapt({stray = [], dt = 1 / 50, until = 300, answers = true, on = null, no = {}, passive = false} = {}) {
  const died = [], T = []; let s; s = fresh((t, d) => { if (t === 'lost') died.push({t: +s.time.toFixed(1), x: d.x, y: d.y, w: edge(d)}); on?.(t, d, s); });
  let next = 0, rs = null, ls = null, t0 = null, lastSend = -9, pend = null; const st = stray.map((e) => ({...e}));
  const act = (k, f, b) => { const at = [k, b.id, +b.x.toFixed(0), Math.round(b.y), +s.time.toFixed(1)]; const ok = f(); if (ok) { T.push(at); next = s.time + 0.4; } return ok; };
  const give = (b, j) => act(j, () => R.give(s, b, j), b), send = (b) => act('send', () => R.release(s, b), b);
  while (!s.over && s.time < until) {
    for (const e of st) if (!e.done && s.time >= (e.t ?? 0)) { const b = s.lems.find((b) => b.alive && b.state !== 'dead' && (e.id === undefined || b.id === e.id) && (!e.when || e.when(b, s))); if (b) { e.done = true; e.ok = e.rel ? R.release(s, b) : R.give(s, b, e.job); e.at = [e.job ?? 'send', b.id, +b.x.toFixed(0), Math.round(b.y), b.dir, +s.time.toFixed(1)]; e.b = b.id; if (e.ok) next = Math.max(next, s.time + (e.pause ?? 0.4)); } else if (e.t !== undefined && !e.when) e.done = true; }
    if (!passive && s.time >= next) { const tp = onTop(s), a = alive(s), G = tp.filter((b) => b.state === 'guard').sort((p, q) => p.x - q.x), wl = tp.filter((b) => top(b) && b.dir < 0).sort((p, q) => p.x - q.x), wr = tp.filter((b) => top(b) && b.dir > 0).sort((p, q) => q.x - p.x), c = s.counts;
      rs = a.find((b) => b.glide && b.x > 421) ?? a.find((b) => b.glide && b.id === rs?.id) ?? (rs && s.home ? rs : rs); ls = a.find((b) => b.glide && b.x < 157 && b.y > 331) ?? ls;
      const gone = s.counts.build === 0 || (ls && ls.y > 331), rGone = rs && (rs.y > 331 || !rs.alive);
      do {
        const tun = a.find((b) => b.glide && W(b) && b.y === 610 && b.dir < 0 && b.x < 400 && b.x > 244 && !b.aim); if (tun && c.tunnel && !no.tunnel && give(tun, 'tunnel')) break;
        const bl = a.find((b) => slope(b) && b.dir > 0 && b.x > 60 && b.x < 140); if (bl && c.build && give(bl, 'build')) break;
        // a Guard standing with a seed on: another behind him, then send him
        const sg = answers && G.find((g) => g.glide && ((g.x > 240 && !rGone) || (g.x <= 240 && !gone))); if (sg) { const side = sg.x > 240 ? -1 : 1, other = G.find((g) => g !== sg && (g.x - sg.x) * side > 0 && !tp.some((l) => l !== g && l !== sg && (l.x - sg.x) * side > 0 && (g.x - l.x) * side > 0)); if (other) { send(sg); break; } const near = tp.filter((b) => top(b) && !b.glide && (b.x - sg.x) * side > -1).sort((p, q) => Math.abs(p.x - sg.x) - Math.abs(q.x - sg.x))[0]; if (near && c.guard && give(near, 'guard')) break; }
        if (!rGone && !tp.some((b) => b.glide && b.dir > 0 && b !== ls) && c.glide > (gone ? 0 : 1) - (G.some((g) => g.x > 240) ? 9 : 0) && !G.some((g) => g.x > 240)) { const b = wr.find((b) => b.x > 300 && !b.glide); if (b && c.glide && give(b, 'glide')) { rs = b; break; } }
        if (c.guard && !G.some((g) => g.x > 240) && s.time < 60 && !built(s)) { const b = wr.find((b) => b.x > 395 && !b.glide); if (b && give(b, 'guard')) break; }
        if (!gone && c.glide && !tp.some((b) => b.glide && b.dir < 0) && !a.some((b) => b.glide && b.x < 157)) { const lg = G.find((g) => g.x < 240 && !g.glide); if (!lg) { const b = wl.find((b) => b.x < 236 && !b.glide); if (b && give(b, 'glide')) { ls = b; break; } } else if (answers && c.guard) { const b = wl.find((b) => b.x > lg.x); if (b && b.x - lg.x < 50 && b.x - lg.x > 12 && send(lg)) { pend = b.id; break; } } }
        if (pend !== null) { const b = s.lems[pend]; if (b?.alive && !b.glide && c.glide) { give(b, 'glide'); ls = b; } pend = null; break; }
        if (c.guard && !G.some((g) => g.x < 240) && !built(s) && s.time < 90) { const b = wl.find((b) => b.x < 205 && !b.glide); if (b && (tp.some((l) => l.glide && l.dir < 0 && l.x < b.x + 3) || gone || !c.glide) && give(b, 'guard')) break; }
        if (built(s) && gone) { t0 ??= s.time; if (s.time > t0 + 1 && G.length) { const need = !rGone && c.glide > 0, lone = tp.find((l) => l.glide && l.dir > 0 && top(l));
          if (G.length === 1 && lone && !rGone && !(answers === false)) { if (wr.length === 1) send(G[0]); break; }
          if (G.length === 1 && need) { if (wr.length === 1 && !wr[0].glide && G[0].x - wr[0].x > 20 && give(wr[0], 'glide')) { rs = wr[0]; break; } }
          if (s.time > lastSend + 1.5 && (G.length > 1 || (tp.length === 1))) { if (send(G[0])) lastSend = s.time; break; } } }
      } while (false); }
    R.step(s, dt); }
  return {s, home: s.home, lost: s.lost, out: alive(s).length, died, T, stray: st, sum: `${s.home}h/${s.lost}L/${alive(s).length}out`};
}
