// A sensible player, state by state (my own, not demo.js). game({...}) plays one game; `extra(s, api)` may give the odd tap.
import {level, mask, createGame, step, give, release} from './lib.mjs';
export const walk = (b) => b.alive && b.state === 'walk' && !b.aim;
export const inHole = (b) => b.y > 296 && b.y < 407 && b.x > 172 && b.x < 264;     // in the pit or anything dug out of the patch
export const LAST = 660;
export const where = (b) => b.y <= 292 ? (b.x < 85 && b.y < 281 ? 'cave' : 'gallery') : inHole(b) ? 'pit' : b.y <= 410 && b.x < 342 ? 'ledge' :
  b.y > 690 ? 'hollow' : b.y > LAST ? 'last' : b.y > 575 && b.x < 226 ? 'room' : b.x < 336 ? 'shelf' : 'slope';
export function game(o = {}) {
  const fps = o.fps ?? 30, dt = 1 / fps, max = o.max ?? 300, told = [], lost = [];
  const c = {digId: 1, digX: 200, glideX: 120, buildX: 375, floorJob: 'slant', floorX: 145, guardX: 280, pit: true, guard: true, t0: 0, ...o};
  let s;
  s = createGame(o.jobs ? {...level, jobs: {...level.jobs, ...o.jobs}} : level, mask, (type, d) => {
    if (type === 'lost') lost.push({t: +s.time.toFixed(2), x: +d.x.toFixed(1), y: Math.round(d.y), how: d.how});
  });
  const tell = (b, job) => told.push(`${job} #${b.id} ${s.time.toFixed(2)}s (${b.x.toFixed(1)},${b.y.toFixed(1)}${b.dir > 0 ? '>' : '<'})`);
  const api = {told, give: (b, job) => { const ok = give(s, b, job); if (ok) tell(b, job); return ok; }, rel: (b) => { const ok = release(s, b); if (ok) tell(b, 'release'); return ok; }};
  let stuckAt = null, relAt = null;
  const st = {pitDug: !c.pit, stair: false, floor: false, tunnelAt: null, built: 0};
  api.st = st; api.c = c;
  while (!s.over && s.time < max) {
    if (c.extra) c.extra(s, api);
    if (s.time >= c.t0 && !c.noBot) {
      const L = s.lems;
      const ahead = L.filter((b) => b.alive && !['cave', 'gallery', 'pit'].includes(where(b)));
      if (s.counts.glide > 0 && !c.noGlide) { const b = L.find((q) => q.id === (c.glideId ?? 0) && q.alive && q.state !== 'dead' && (q.x >= c.glideX || q.y > 295)); if (b) api.give(b, 'glide'); }
      if (!st.pitDug) { const b = L.find((q) => q.id === c.digId && walk(q) && where(q) === 'gallery' && q.dir > 0 && q.x >= c.digX); if (b && !st.pitTried) { st.pitDug = api.give(b, 'dig'); if (!st.pitDug && c.once) st.pitTried = true; } }
      st.stair ||= s.grid.stair.some === undefined ? false : st.built > 0;
      if (!st.built && !c.noBuild) { const b = ahead.find((q) => walk(q) && where(q) === 'slope' && q.dir < 0 && q.x <= c.buildX && q.x > 348); if (b && api.give(b, 'build')) st.built = s.time; }
      if (!st.floor && !c.noFloor) { const b = ahead.find((q) => walk(q) && where(q) === 'shelf' && Math.abs(q.y - 570) < 2 && q.dir < 0 && q.x <= c.floorX && q.x > 106); if (b && (api.give(b, c.floorJob) || (s.counts[c.floorJob] <= 0 && (api.give(b, 'dig') || api.give(b, 'slant'))))) st.floor = s.time; }
      if (c.guard && s.counts.guard > 0) { const b = ahead.find((q) => walk(q) && where(q) === 'last' && q.dir > 0 && q.x >= c.guardX && q.x < 335); if (b && api.give(b, 'guard')) st.guardAt = s.time; }
      if (!c.noTunnel && (st.guardAt || c.early) && st.built && (!st.tunnelAt || (s.time > st.tunnelAt + 14 && !c.oneTunnel))) {
        const b = L.find((q) => walk(q) && inHole(q) && q.dir > 0 && q.turn <= 0 && q.land <= 0);
        if (b && s.counts.tunnel > 0 && api.give(b, 'tunnel')) st.tunnelAt = s.time;
      }
      const g = L.find((b) => b.alive && b.state === 'guard');
      if (g && s.spawned >= 10 && where(g) === 'last' && L.every((b) => b === g || !b.alive || b.state === 'exit' || b.state === 'dead' || where(b) === 'hollow' || (where(b) === 'last' && b.dir < 0))) { relAt ??= s.time; if (s.time > relAt + 0.5) api.rel(g); }
    }
    step(s, dt);
    if (s.stuck) { stuckAt ??= s.time; if (s.time > stuckAt + 3) break; } else stuckAt = null;
  }
  const left = s.lems.filter((b) => b.alive);
  return {home: s.home, lost: s.lost, out: left.length, stuck: s.stuck, t: +s.time.toFixed(1), told, deaths: lost, s, st,
    left: left.map((b) => `#${b.id} ${b.state} ${where(b)} ${b.x.toFixed(0)},${b.y.toFixed(0)}`).join('; ')};
}
export const word = (r) => `${r.home} home, ${r.lost} lost${r.out ? ', ' + r.out + ' left' : ''}${r.stuck ? ' STUCK' : ''}`;
// merge a list of [x, text] into stretches
export function stretches(rows) { const o = []; for (const [x, v] of rows) { const l = o.at(-1); if (l && l.v === v) l.b = x; else o.push({a: x, b: x, v}); } return o.map((l) => `   ${l.a}${l.b !== l.a ? '..' + l.b : ''}: ${l.v}`).join('\n'); }
