// Proof 2: at every place (every half unit of every floor of every level, both ways) lay a Build with the old rules and
// with the new. Same first piece (bit for bit) and same cells where the piece does not reach back; where it differs, walk a
// real lemming (the rules' own walk) from the builder's place over each finished stair: does it fall before it is on the stair?
// Usage: node places.mjs [level ...]
import fs from 'node:fs';
const BASE = '/home/claude/work/out/rules8';
const OLD = await import(BASE + '/game_before/engine/rules.js'), NEW = await import(BASE + '/brink/critter/engine/rules.js');
const ALL = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const names = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const total = {places: 0, takenOld: 0, takenNew: 0, same: 0, refusedBoth: 0, differ: 0, differReach: 0, newRefuses: 0, newTakes: 0, oldFalls: 0, newFalls: 0, onGround: 0, badZero: 0};
const reachHist = {}, fates = {}, worse = {};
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
  const n = {places: 0, differ: 0, newRefuses: 0, takenOld: 0, newTakes: 0};
  const probe = make(NEW);
  for (let x = 0.5; x < W; x += 0.5) for (let y = 19; y < H - 1; y++) {
    if (!NEW.isGround(probe, x, y + 0.5) || NEW.isGround(probe, x, y - 0.5) || NEW.isWater(probe, x, y - 2)) continue;
    let room = true; for (let k = 1; k <= 17; k++) if (NEW.isGround(probe, x, y - k + 0.5)) { room = false; break; }
    if (!room) continue;
    for (const d of [1, -1]) {
      n.places++; total.places++;
      const o = lay(sides[0], x, y, d), w = lay(sides[1], x, y, d);
      for (const c of w.cells) if (sides[1].s.g0.solid[c]) { total.onGround++; break; }
      if (o.code === 'taken') { total.takenOld++; n.takenOld++; }
      if (w.code === 'taken') total.takenNew++;
      const same = o.code === w.code && JSON.stringify(o.cells) === JSON.stringify(w.cells);
      // did it reach back? the first piece says
      const reach = w.code === 'taken' && w.pieces.length && !w.pieces[0][4] ? Math.round(Math.abs(w.pieces[0][1]) - 14) : 0;
      if (reach) reachHist[reach] = (reachHist[reach] || 0) + 1;
      if (same) {
        if (o.code === 'taken') total.same++; else total.refusedBoth++;
        // nothing reached back: the calls themselves must be the same, to the last bit
        if (!reach && JSON.stringify(o.pieces) !== JSON.stringify(w.pieces)) { total.badZero++; bad.push([name, x, y, d, 'same cells, pieces differ']); }
        if (reach) { total.sameButReach = (total.sameButReach || 0) + 1; }
        continue;
      }
      total.differ++; n.differ++;
      if (o.code !== 'taken') { total.newTakes++; bad.push([name, x, y, d, 'old refused, new ' + w.code]); continue; }
      const fate = ({R, s}) => {
        const q = lem(x, y, d); s.lems = [q]; s.lost = 0;
        for (let m = 0; m < 1500 && q.alive && q.state !== 'dead' && q.state !== 'exit'; m++) R.step(s, 0.02);
        return q.state === 'dead' || (!q.alive && s.lost > 0);
      };
      if (w.code === 'taken') {
        const was = fate(sides[0]), now = fate(sides[1]), k = (was ? 'dies' : 'lives') + '>' + (now ? 'dies' : 'lives');
        fates[k] = (fates[k] || 0) + 1;
        if (!was && now) (worse[name] ??= []).push(x + ',' + y + (d > 0 ? '>' : '<') + '+' + reach);
      }
      const oldFell = falls(sides[0], x, y, d);
      if (oldFell) total.oldFalls++; else bad.push([name, x, y, d, 'differs, but nobody falls through the old stair', reach, w.code]);
      if (w.code === 'taken') {
        total.differReach++;
        if (!reach) { total.badZero++; bad.push([name, x, y, d, 'differs with no reach back']); }
        if (falls(sides[1], x, y, d)) { total.newFalls++; bad.push([name, x, y, d, 'falls through the new stair']); }
      } else {
        total.newRefuses++; n.newRefuses++;
        (examples[name + ' refused'] ??= []).push(x + ',' + y + (d > 0 ? '>' : '<'));
      }
      (examples[name] ??= []).push(x + ',' + y + (d > 0 ? '>' : '<') + (reach ? '+' + reach : ''));
    }
  }
  console.log(name, JSON.stringify(n));
}
console.log('TOTAL', JSON.stringify(total), 'reach', JSON.stringify(reachHist));
for (const k in examples) console.log(k, examples[k].length, examples[k].filter((_, i) => i % Math.ceil(examples[k].length / 8) === 0).join(' '));
console.log('follower over 30 s, old>new', JSON.stringify(fates));
for (const k in worse) console.log('  worse', k, worse[k].length, worse[k].join(' '));
console.log('not as claimed:', bad.length);
const kinds = {}; for (const r of bad) (kinds[r[0] + ' ' + r[4]] ??= []).push(r);
for (const k in kinds) console.log(' ', k, kinds[k].length, JSON.stringify(kinds[k].slice(0, 5)));
