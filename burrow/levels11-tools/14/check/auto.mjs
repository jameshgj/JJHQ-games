// A sensible player, written by the checker: whatever has happened so far, it goes on towards eight home. o changes its habits.
import {R, level, cells, W, F, fresh, watch} from './mine.mjs';
export const quiet = {has: () => true, add() {}};
export const quick = (lv = level) => { const s = fresh(lv); s.seen = quiet; return s; };
export function copy(s) {
  const c = {...s, lems: s.lems.map((b) => ({...b, aim: b.aim ? {...b.aim} : null})), counts: {...s.counts}, log: s.log.slice(), st: s.st ? {...s.st} : undefined};
  c.grid = {...s.grid}; for (const k of ['solid', 'hard', 'water', 'wood', 'dug', 'earth', 'stair']) c.grid[k] = s.grid[k].slice();
  c.seen = s.seen === quiet ? quiet : new Set(s.seen);
  return watch(c);
}
export const onRun = (b) => b.alive && b.y < 425 && b.x < 286 && b.state !== 'fall' && b.state !== 'dead';
export const under = (b) => b.alive && b.y > 440 && b.state !== 'dead';
export const stairUnderLip = (s) => { for (let y = 425; y < 594; y++) if (s.grid.stair[y * W + 286]) return y; return 0; };
const say = (s, t) => s.log.push(s.time.toFixed(2) + ' auto ' + t);
function tell(s, b, job) { const ok = R.give(s, b, job); if (ok) say(s, `${job} #${b.id} at ${b.x.toFixed(0)},${b.y.toFixed(0)}${b.dir > 0 ? '>' : '<'}`); return ok; }
// habits: gx guard given at x >= gx; gl glide given at x >= gl; bx build at x <= bx; wait: seconds after the stair stands before the guards are sent; tunnelFirst
export function auto(s, o = {}) {
  const q = {gx: 240, gl: 150, bx: 300, wait: 0.5, hands: 0.3, ...o}, st = s.st ??= {next: 0};
  if (s.time < st.next) return;
  const acted = () => { st.next = s.time + q.hands; };
  const L = s.lems, run = L.filter(onRun).sort((a, b) => b.x - a.x);
  let scout = L.find((b) => b.glide && b.alive);
  const safe = stairUnderLip(s);
  // glider: to the foremost on the run (a guard too), or to one falling with no stair below
  if (s.counts.glide > 0 && !safe) {
    const f = (q.air !== 0 && L.find((b) => b.alive && b.state === 'fall' && b.y > 402 && b.x >= 286)) || (run[0] && (run[0].x >= q.gl || run[0].state === 'guard') ? run[0] : null);
    if (f && tell(s, f, 'glide')) { acted(); return; }
  }
  scout = L.find((b) => b.glide && b.alive);
  // the upper band: whoever is free to reach the lip is stopped; a guard in the scout's way is sent walking once the rest is held
  const guards = run.filter((b) => b.state === 'guard'), walkers = run.filter((b) => b !== scout && b.state === 'walk');
  if (!safe && scout) {
    const up = onRun(scout), front = up && guards.find((g) => g === scout || g.x > scout.x);
    if (front) {
      const between = walkers.some((b) => b.x > scout.x && b.x < front.x);
      const near = walkers.find((b) => b.x < scout.x), holder = guards.find((g) => g !== front && g.x < scout.x && !walkers.some((b) => b.x > g.x && b.x < scout.x));
      if (!between && !holder && near && s.counts.guard > 0 && (scout.state === 'guard' || scout.dir > 0) && (near.x > 104 || s.spawned === 10) && tell(s, near, 'guard')) { acted(); return; }
      if (!between && holder && (holder.x > 104 || s.spawned === 10) && R.release(s, front)) { say(s, `sent walking #${front.id}`); acted(); return; }
    } else {
      const f = walkers.find((b) => !guards.some((g) => g.x > b.x) && (!up || b.x < scout.x));
      if (f && f.dir > 0 && f.x >= q.gx && s.counts.guard > 0 && tell(s, f, 'guard')) { acted(); return; }
    }
  }
  // below: a guard down there goes on; build; tunnel
  const low = L.filter(under);
  for (const g of low) if (g.state === 'guard') { st.lg ??= s.time; if (s.time > st.lg + 1) { R.release(s, g); say(s, `sent walking #${g.id} (below)`); st.lg = undefined; acted(); return; } }
  if (s.counts.build > 0) { const b = low.find((b) => b.state === 'walk' && !b.aim && b.dir < 0 && b.x <= q.bx && b.x > 255 && b.y > 500); if (b && tell(s, b, 'build')) { acted(); return; } }
  if (s.counts.tunnel > 0 && (safe || q.early)) { const b = low.find((b) => b.state === 'walk' && !b.aim && b.dir < 0 && b.x < (q.tx ?? 282)); if (b && tell(s, b, 'tunnel')) { acted(); return; } }
  if (safe) st.safe ??= s.time;
  const busy = L.some((b) => b.alive && b.state === 'build');
  if (safe && !busy && s.time > st.safe + q.wait) { const g = guards[0]; if (g) { R.release(s, g); say(s, `sent walking #${g.id}`); acted(); } }
}
export function go(s, o = {}, limit = 170, dt = F) {
  while (!s.over && !s.hopeless && s.time < limit) { auto(s, o); R.step(s, dt); }
  return s;
}
