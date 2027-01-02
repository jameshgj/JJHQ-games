// shared by the measuring scripts of Level 20. LEVEL_DIR: another copy of the level (default: the working copy's).
// Everything is measured from the burrow's side: at(b) 0..480, way(b) +1 away from the burrow, whichever way the level is drawn.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
export const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
const d = (process.env.LEVEL_DIR || C + 'levels/last-light') + '/';
export const level = JSON.parse(fs.readFileSync(d + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
export const script = (await import(pathToFileURL(d + 'demo.js').href)).default;
export const G = JSON.parse(fs.readFileSync(new URL('geo.json', import.meta.url)));
export const F = 1 / 30;
export const at = (b) => G.mirror ? 480 - b.x : b.x, way = (b) => G.mirror ? -b.dir : b.dir;
const emitter = (s) => (t, e) => {
  if (t === 'lost') s.deaths.push({how: e.how, x: Math.round(G.mirror ? 480 - e.x : e.x), y: Math.round(e.y), t: +s.time.toFixed(2)});
  if (t === 'landed' && !e.lem.gliding && e.drop > (s.longest || 0)) s.longest = e.drop;
};
export const fresh = (lv = level) => { const s = R.createGame(lv, cells); s.deaths = []; s.sent = {}; s.emit = emitter(s); return s; };
// a full copy of a game: a branch can be played on without touching the one it came from (the rules' random numbers are not used in play)
export function clone(s) {
  const c = {...s};
  c.grid = Object.fromEntries(Object.entries(s.grid).map(([k, v]) => [k, v.slice()]));
  c.lems = s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null}));
  c.counts = {...s.counts}; c.seen = new Set(s.seen); c.deaths = s.deaths.slice(); c.sent = {...s.sent};
  c.emit = emitter(c);
  return c;
}
// one frame of the demo, but for the keys in `held`. Returns the keys tapped now.
export function demo(s, held = []) {
  const now = [];
  for (const a of script) {
    if (s.sent[a.key] || held.includes(a.key)) continue;
    const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s));
    if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) { s.sent[a.key] = +s.time.toFixed(2); now.push(a.key); }
  }
  return now;
}
// play on with the demo to the end: nobody out, or hopeless, or stuck with nobody left to send walking, or the limit
export function play(s, {held = [], limit = 300, each = null, dt = F, free = true} = {}) {
  let freed = 0;
  while (!s.over && !s.hopeless && s.time < limit) {
    demo(s, held); each?.(s);
    R.step(s, dt);
    if (free && (s.guardsOnly || s.stuck)) {
      const g = s.lems.filter((b) => b.alive && b.state === 'guard');
      if (!g.length || freed++ > 3) break;
      for (const b of g) R.release(s, b);
    } else if (s.stuck) break;
  }
  return s;
}
export const verdict = (s) => s.home + ' home' + (s.lost ? ', ' + s.lost + ' lost' : '') + (s.over ? '' : s.hopeless ? ', hopeless' : s.stuck ? ', stuck' : ', not over');
export const room = (b) => b.y <= G.S + 2 ? 'run' : b.y <= G.H + 1 && at(b) < G.L2 ? 'hollow' : at(b) > G.X2 && b.y < G.F1 + 1 && at(b) >= G.B0 - 31 ? (at(b) < G.B1 ? 'ledge' : 'scout') :
  at(b) > G.E2 - 11 && b.y < G.F2 + 1 ? 'shaft' : b.y <= G.C + 1 ? 'ice' : b.y <= G.C + 60 ? 'slope' : b.y <= G.D + 1 ? 'last' : 'well';
// merge a list of {k: text, x, t} into runs of the same text
export function runs(rows, gap = 3) {
  const out = [];
  for (const r of rows) { const l = out[out.length - 1]; if (l && l.k === r.k && Math.abs(r.x - l.x1) <= gap) { l.x1 = r.x; l.t1 = r.t; l.n++; } else out.push({k: r.k, x0: r.x, x1: r.x, t0: r.t, t1: r.t, n: 1}); }
  return out;
}
export const tally = (list) => Object.entries(list.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => n + ' x ' + k).join(' | ');
