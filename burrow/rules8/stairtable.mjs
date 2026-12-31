// Rules 8: stairs built left against the left wall of up-and-over, then a Tunnel at each place on each, and five followers.
// Usage: node stairtable.mjs <rules.js path> [--places]
import fs from 'node:fs';
import path from 'node:path';
const ROOT = '/home/claude/work/critter';
const R = await import(path.resolve(process.argv[2] ?? ROOT + '/engine/rules.js'));
const show = process.argv.includes('--places');
const d = ROOT + '/levels/up-and-over/';
const level = JSON.parse(fs.readFileSync(d + 'level.json')), cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
level.jobs = {...level.jobs, tunnel: 9, build: 9, glide: 0};
const DT = 1 / 30, W = level.size.w;
const ground = (s) => { let n = 0; for (let i = 0; i < s.grid.solid.length; i++) n += s.grid.solid[i] && !s.grid.stair[i]; return n; };
function clone(s) { const g = {}; for (const k in s.grid) g[k] = s.grid[k].slice();
  return {...s, grid: g, emit: () => {}, lems: s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null})), seen: new Set(s.seen), counts: {...s.counts}}; }
// a walker set down, state 'walk', facing the wall
function setDown(s, x, y) {
  const b = {id: s.lems.length, x, y, dir: -1, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false,
    through: false, alive: true, lane: 0, v: 24, aim: null};
  s.lems.push(b);
  return b;
}
const onTunnel = (q) => q.aim || q.state === 'tunnel';
const total = {stairs: 0, places: 0, followers: 0, of: 0}, classes = {};
for (let X = 108; X <= 200; X += 4) {
  const s = R.createGame(level, cells, () => {});
  const pieces = [];
  while (!s.lems[0]) R.step(s, DT);
  const b = s.lems[0]; s.spawned = 10; s.home = level.need; b.dir = -1; b.x = X; b.y = 560;
  s.emit = (type, data) => { if (type === 'step') pieces.push(data); };
  if (!R.give(s, b, 'build')) { console.log('X ' + X + ': build refused: ' + s.refusal.text); continue; }
  let k = 0; while (b.state === 'build' && k++ < 2000) R.step(s, DT);
  b.alive = false;                                  // the builder is out of the way
  if (!pieces.length) { console.log('X ' + X + ': no piece laid'); continue; }
  const lastTop = Math.floor(pieces.at(-1).top), low = pieces[0].i1, topLeft = pieces.at(-1).i0;
  let wall = null; for (let i = topLeft; i >= 0; i--) if (R.isGround(s, i + 0.5, lastTop - 10.5)) { wall = i + 1; break; }
  const gap = wall === null ? null : topLeft - wall;
  // the places: every 2 units along the top of every piece, low end to top end; and on the ground 10 and 30 before
  const places = new Map();
  for (const p of pieces) for (let x = p.i1 + 0.5; x >= p.i0; x -= 2) {
    let y = Math.floor(p.top) - 20;
    while (y < 600 && !(R.isSolid(s, x, y + 0.5) && !R.isSolid(s, x, y - 0.5))) y++;
    places.set(x + ',' + y, [x, y]);
  }
  for (const back of [10, 30]) places.set('g' + back, [low + back, 560]);
  const count = {};
  for (const [x, y] of places.values()) {
    const c = clone(s), q = setDown(c, x, y), g0 = ground(c), n0 = c.counts.tunnel;
    let cls, note = '';
    if (!R.give(c, q, 'tunnel')) cls = 'refused: ' + c.refusal.code;
    else {
      for (let i = 0; i < 1800 && (onTunnel(q) || i < 2); i++) R.step(c, DT);
      const dug = g0 - ground(c);
      note = dug + ' cells, ends ' + q.state + ' ' + q.x.toFixed(1) + ',' + q.y + (c.say ? ' "' + c.say + '"' : '');
      cls = c.counts.tunnel === n0 ? 'given back' : dug < 200 ? 'sliver' : dug >= 600 && q.alive && (q.x < wall || q.x < 16) ? 'full tunnel' : 'other (' + note + ')';
    }
    count[cls] = (count[cls] || 0) + 1; classes[cls] = (classes[cls] || 0) + 1; total.places++;
    if (show) console.log('     ' + x + ',' + y + ' ' + cls + ' ' + note);
  }
  // followers: after one full tunnel from the top, five walkers at the foot of the stair; how many get into the tunnel
  const c = clone(s), t = setDown(c, topLeft + 6, lastTop), g0 = ground(c);
  let got = 0, how = '';
  if (R.give(c, t, 'tunnel')) {
    for (let i = 0; i < 1800 && (onTunnel(t) || i < 2); i++) R.step(c, DT);
    if (g0 - ground(c) >= 600) {
      t.alive = false;
      const band = [0, 1, 2, 3, 4].map((n) => setDown(c, low + 8 + 4 * n, 560)), inside = new Set();
      for (let i = 0; i < 900 && inside.size < 5; i++) {
        R.step(c, DT);
        for (const q of band) if (q.alive && q.x < wall - 8 && q.y <= lastTop + 9 && q.state !== 'fall') inside.add(q);
      }
      got = inside.size;
    } else how = ' (no full tunnel from the top: ' + (g0 - ground(c)) + ' cells)';
  } else how = ' (refused from the top: ' + c.refusal.code + ')';
  total.stairs++; total.followers += got; total.of += 5;
  console.log('X ' + X + ': pieces ' + pieces.length + ', gap ' + gap + ', places ' + places.size + ', ' +
    Object.entries(count).map(([n, v]) => n + ' ' + v).join(', ') + '; followers through ' + got + ' of 5' + how);
}
console.log('TOTAL: ' + total.stairs + ' stairs, ' + total.places + ' places, ' + Object.entries(classes).map(([n, v]) => n + ' ' + v).join(', ') +
  '; followers through ' + total.followers + ' of ' + total.of);
