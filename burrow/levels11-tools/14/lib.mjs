// shared by the measuring scripts of Level 14. LEVEL_DIR: another copy of the level (default: the working copy's)
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
const d = (process.env.LEVEL_DIR || C + 'levels/the-scout') + '/';
export const level = JSON.parse(fs.readFileSync(d + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
export const bp = JSON.parse(fs.readFileSync(d + 'blueprint.json', 'utf8'));
export const F = 1 / 30;
export const fresh = (lv = level) => {
  const s = R.createGame(lv, cells);
  s.deaths = [];
  s.emit = emitter(s);
  return s;
};
const emitter = (s) => (t, e) => { if (t === 'lost') s.deaths.push({how: e.how, x: +e.x.toFixed(1), y: Math.round(e.y), t: +s.time.toFixed(2)}); if (t === 'landed' && !e.lem.gliding && e.drop > (s.longest || 0)) s.longest = e.drop; };
// a full copy of a game: a branch can be played on without touching the one it came from
export function clone(s) {
  const c = {...s};
  c.grid = Object.fromEntries(Object.entries(s.grid).map(([k, v]) => [k, v.slice()]));
  c.lems = s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null}));
  c.counts = {...s.counts}; c.seen = new Set(s.seen); c.deaths = s.deaths.slice();
  if (s.did) c.did = {...s.did};
  // the seeded generator is not used by the rules of play today; a copy shares it
  c.emit = emitter(c);
  return c;
}
// where things are, from the blueprint's own numbers
export const lip = Number(process.env.LIP || 286), S = Number(process.env.RUN || 400);
export const onRun = (b) => b.state === 'walk' && b.y > S - 14 && b.y < S + 4 && b.x < lip;
export const below = (b) => b.y > S + 60;
// The rest of the solution, played by whoever comes: glider to #g (if free), guard to #k at x >= gx, build by the scout at
// its first chance going left at x <= bx, tunnel to the first one going left for which it is taken, the guard(s) sent walking
// when the stair is finished. Every part can be switched off in `o`.
export function auto(s, o = {}) {
  const did = s.did ??= {};
  const q = {g: 0, k: 1, gx: lip - 40, bx: 352, ...o};
  if (!did.glide && s.counts.glide && q.g !== null) { const b = s.lems[q.g]; if (b?.alive && !b.glide && (b.state === 'walk' || b.state === 'guard') && b.x > 150) did.glide = R.give(s, b, 'glide'); }
  if (!did.guard && s.counts.guard && q.k !== null) { const b = s.lems[q.k]; if (b && onRun(b) && b.dir > 0 && b.x >= q.gx) did.guard = R.give(s, b, 'guard'); }
  if (!did.build && s.counts.build && q.bx !== null) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && below(l) && l.dir < 0 && l.x <= q.bx && l.x > q.bx - 40); if (b) did.build = R.give(s, b, 'build'); }
  if (!did.tunnel && s.counts.tunnel && did.build && q.tn !== false) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && below(l) && l.dir < 0); if (b) did.tunnel = R.give(s, b, 'tunnel'); }
  if (did.build && !did.built && !s.lems.some((l) => l.alive && l.state === 'build')) did.built = s.time;
  if (did.built && s.time > did.built + 0.5 && !q.hold) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
}
// play on to the end: nobody out, or hopeless, or stuck with nothing more to release, or the limit
export function play(s, o = {}, limit = 240, dt = F) {
  while (!s.over && !s.hopeless && s.time < limit) {
    auto(s, o); o.each?.(s);
    R.step(s, dt);
    if (s.stuck && !o.patient?.(s)) { const g = s.lems.filter((b) => b.alive && b.state === 'guard'); if (!g.length || s.did.freed > 2) break; s.did.freed = (s.did.freed || 0) + 1; for (const b of g) R.release(s, b); }
  }
  return s;
}
export const verdict = (s) => s.home + ' home' + (s.lost ? ', ' + s.lost + ' lost' : '') + (s.over || s.hopeless ? '' : s.stuck ? ', stuck' : ', not over');
// merge a list of {k: text, x, t} into runs of the same text
export function runs(rows, gap = 3) {
  const out = [];
  for (const r of rows) { const l = out[out.length - 1]; if (l && l.k === r.k && Math.abs(r.x - l.x1) <= gap) { l.x1 = r.x; l.t1 = r.t; l.n++; } else out.push({k: r.k, x0: r.x, x1: r.x, t0: r.t, t1: r.t, n: 1}); }
  return out;
}
