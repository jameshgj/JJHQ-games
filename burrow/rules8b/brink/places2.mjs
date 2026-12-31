// Proof 2: at every place (every half unit of every floor of every level, both ways) lay a Build with the old rules and
// with the new. Same first piece (bit for bit) and same cells where the piece does not reach back; where it differs, walk a
// real lemming (the rules' own walk) from the builder's place over each finished stair: does it fall before it is on the stair?
// This one: second Builds, on the end of a first stair. Usage: node places2.mjs [level ...]
import fs from 'node:fs';
const BASE = '/home/claude/work/out/rules8';
const OLD = await import(BASE + '/game_before/engine/rules.js'), NEW = await import(BASE + '/brink/critter/engine/rules.js');
const ALL = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const names = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const total = {places: 0, takenOld: 0, takenNew: 0, same: 0, refusedBoth: 0, differ: 0, differReach: 0, newRefuses: 0, newTakes: 0, oldFalls: 0, newFalls: 0, onGround: 0, badZero: 0};
const reachHist = {};
const bad = [], examples = {};
for (const name of names) {
  const dir = BASE + '/game_before/levels/' + name + '/';
  const level = JSON.parse(fs.readFileSync(dir + 'level.json')); level.jobs = {...level.jobs, build: 9};
  const cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
  const W = level.size.w, H = level.size.h;
  const make = (R) => {
    const s = R.createGame(level, cells);
    s.g0 = {solid: s.grid.solid.slice(), stair: s.grid.stair.slice(), wood: s.grid.wood.slice()};
    s.steps = []; s.emit = (t, d) => { if (t === 'step') s.steps.push(d); };
    return s;
  };
  const sides = [{R: OLD, s: make(OLD)}, {R: NEW, s: make(NEW)}];
  const reset = (s) => {
    for (const d of s.steps) {
      const x1 = d.baked ? Math.max(d.i1, level.stair.runners?.x1 ?? 0) : d.i1;
      for (let j = d.j0; j <= d.j0 + 6; j++) for (let i = Math.max(0, d.i0); i <= Math.min(W - 1, x1); i++) {
        const c = j * W + i;
        s.grid.solid[c] = s.g0.solid[c]; s.grid.stair[c] = s.g0.stair[c]; s.grid.wood[c] = s.g0.wood[c];
      }
    }
    s.steps.length = 0; s.counts.build = 9; s.lems = []; s.time = 0; s.spawned = level.total; s.over = false; s.stuck = false;
    s.hopeless = false; s.passed = true; s.home = level.need; s.seen.clear(); s.stuckCheck = 1e9;
  };
  const lem = (x, y, d) => ({id: 0, x, y, dir: d, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false,
    through: false, alive: true, lane: 0, v: 24, aim: null});
  const lay = ({R, s}, x, y, d) => {
    reset(s);
    const b = lem(x, y, d); s.lems = [b];
    if (!R.give(s, b, 'build')) return {code: s.refusal.code, cells: [], pieces: []};
    for (let k = 0; k < 600 && b.aim; k++) R.step(s, 1 / 30);
    for (let k = 0; k < 40 && b.state === 'build'; k++) { b.t = 1; R.step(s, 0.001); }
    const got = new Set();
    for (const p of s.steps) for (let j = p.j0; j <= p.j0 + 6; j++) for (let i = Math.max(0, p.i0); i <= Math.min(W - 1, p.baked ? W - 1 : p.i1); i++) {
      const c = j * W + i; if (s.grid.stair[c] && !s.g0.stair[c]) got.add(c);
    }
    return {code: 'taken', cells: [...got].sort((a, b) => a - b), pieces: s.steps.map((p) => [p.x0, p.len, p.top, p.q, p.baked, p.i0, p.i1])};
  };
  // the stair as laid stays in s; a real follower from the builder's place. True: it fell (or died) before it stood on a stair.
  const falls = ({R, s}, x, y, d) => {
    const first = s.steps[0], q = lem(x, y, d); s.lems = [q]; s.lost = 0;
    for (let k = 0; k < 400; k++) {
      R.step(s, 0.02);
      if (q.state === 'fall' || q.state === 'dead' || !q.alive) return true;
      // on the new first piece: standing on a stair, within its columns, at its top or higher
      if (R.isStair(s, q.x, q.y + 0.5) && q.y <= first.j0 && Math.floor(q.x) >= first.i0 && Math.floor(q.x) <= first.i1) return false;
      if (q.dir !== d || q.state === 'exit' || Math.abs(q.x - x) > 24) return false;
    }
    return false;
  };
  // a first stair from every 4th unit of every floor, then a second Build from each half unit of its last 9 columns
  const n = {stairs: 0, places: 0, differ: 0, newRefuses: 0};
  const probe = make(NEW), first = make(NEW);
  for (let x = 4.5; x < W; x += 4) for (let y = 19; y < H - 1; y++) {
    if (!NEW.isGround(probe, x, y + 0.5) || NEW.isGround(probe, x, y - 0.5) || NEW.isWater(probe, x, y - 2)) continue;
    let room = true; for (let k = 1; k <= 17; k++) if (NEW.isGround(probe, x, y - k + 0.5)) { room = false; break; }
    if (!room) continue;
    for (const d0 of [1, -1]) {
      const f = lay({R: NEW, s: first}, x, y, d0);
      if (!f.cells.length) continue;
      n.stairs++;
      for (const {s} of sides) { reset(s); for (const c of f.cells) s.grid.solid[c] = s.grid.stair[c] = s.grid.wood[c] = s.g0.solid[c] = s.g0.stair[c] = s.g0.wood[c] = 1; }
      const cols = f.cells.map((c) => c % W), tip = d0 > 0 ? Math.max(...cols) + 1 : Math.min(...cols);
      for (let k = 0; k < 18; k++) {
        const x2 = tip - d0 * (0.25 + k / 2);
        if (x2 < 0 || x2 >= W) continue;
        // the highest stair cell of that column: where one stands who has walked up it
        const col = f.cells.filter((c) => c % W === Math.floor(x2));
        if (!col.length) continue;
        const y2 = Math.floor(Math.min(...col) / W);
        reset(sides[0].s);
        if (OLD.isGround(sides[0].s, x2, y2 - 2) || OLD.isWater(sides[0].s, x2, y2 - 2)) continue;
        for (const d of [1, -1]) {
          n.places++; total.places++;
          const o = lay(sides[0], x2, y2, d), w = lay(sides[1], x2, y2, d);
          const same = o.code === w.code && JSON.stringify(o.cells) === JSON.stringify(w.cells);
          const reach = w.code === 'taken' && w.pieces.length && !w.pieces[0][4] ? Math.round(Math.abs(w.pieces[0][1]) - 14) : 0;
          if (reach) reachHist[reach] = (reachHist[reach] || 0) + 1;
          for (const c of w.cells) if (sides[1].s.g0.solid[c]) { total.onGround++; break; }
          if (same) {
            if (o.code === 'taken') total.same++; else total.refusedBoth++;
            if (!reach && JSON.stringify(o.pieces) !== JSON.stringify(w.pieces)) { total.badZero++; bad.push([name, x2, y2, d, 'same cells, pieces differ']); }
            continue;
          }
          total.differ++; n.differ++;
          if (o.code !== 'taken') { total.newTakes++; bad.push([name, x2, y2, d, 'old refused, new ' + w.code]); continue; }
          if (falls(sides[0], x2, y2, d)) total.oldFalls++; else bad.push([name, x2, y2, d, 'differs, but nobody falls through the old stair', reach, w.code]);
          if (w.code === 'taken') {
            total.differReach++;
            if (!reach) { total.badZero++; bad.push([name, x2, y2, d, 'differs with no reach back']); }
            if (falls(sides[1], x2, y2, d)) { total.newFalls++; bad.push([name, x2, y2, d, 'falls through the new stair']); }
          } else { total.newRefuses++; n.newRefuses++; }
          (examples[name] ??= []).push(x2 + ',' + y2 + (d > 0 ? '>' : '<') + (reach ? '+' + reach : '') + ' (first ' + x + ',' + y + (d0 > 0 ? '>' : '<') + ')');
        }
      }
      for (const {s} of sides) { reset(s); for (const c of f.cells) s.grid.solid[c] = s.grid.stair[c] = s.grid.wood[c] = s.g0.solid[c] = s.g0.stair[c] = s.g0.wood[c] = 0; }
    }
  }
  console.log(name, JSON.stringify(n));
}
console.log('TOTAL', JSON.stringify(total), 'reach', JSON.stringify(reachHist));
for (const k in examples) console.log(k, examples[k].length, examples[k].filter((_, i) => i % Math.ceil(examples[k].length / 8) === 0).join(' '));
console.log('not as claimed:', bad.length);
const kinds = {}; for (const r of bad) (kinds[r[0] + ' ' + r[4]] ??= []).push(r);
for (const k in kinds) console.log(' ', k, kinds[k].length, JSON.stringify(kinds[k].slice(0, 5)));
