// A messy player in the simulator: random jobs on random lemmings at random times, jobs with none left, jobs on guards,
// fallers and lemmings going home, releases, bursts of many actions in one step, long stretches of nothing.
// Every third game starts from the level's own solution, tapped late, so that play gets deep into the level.
//
// Usage: node tests/fuzz_rules.mjs [--games 3000] [--level name] [--seed 1]
//        node tests/fuzz_rules.mjs --level name --replay SEED      (one game, printing its actions and first failure)
// Each game depends only on its level and seed, so any failure can be played again. Exit code 1 if anything failed.
// Among what is checked (R2, R1, R3): no walker is turned round by a stair, or on one by a low roof; a Dig, Tunnel or
// Slant that was spent removed ground, one that removed none was given back (R1, R3, told by the counts), and none takes
// stair pieces without ground close behind them (R1, judged at the cut, see ahead); no Tunnel ends short of its work (R3, see
// stoppedShort); a Build that was spent laid at least one piece; and a pending job is not given
// back while the way from its lemming to its place is plainly open (see plainlyOpen); and whoever follows a builder from
// the place it stood on does not fall before it is on the first piece of the stair (see fallsShort).
// R3 on a stair: a Tunnel's twig lies on no ground and a Tunnel starts from it (twigs), and none is refused for want of
// a wall that stands just across a crack from the stair's end (see wallAcross).
import fs from 'node:fs';
import {createGame, step, give, release, finish, isSolid, isStair, isGround, isHard, isWater, createRandom, JOB_KEYS, REFUSAL} from '../engine/rules.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const GAMES = +opt('games', 3000), SEED = +opt('seed', 1), replay = opt('replay', null);
const LEVELS = opt('level', null) ? [opt('level')] : ['level1', 'dig-down', 'stand-guard', 'soft-landing', 'turn-back'];
const LIMIT = 400, QUIET_FROM = 300;          // nothing is tapped after QUIET_FROM, so a game still running must be stuck
const CUTS = ['dig', 'tunnel', 'slant'];

// Does ground stand in the way of a walker with its feet at height y going on to nx? (Stair pieces are not ground.)
function wallAt(state, nx, y) {
  let up = 0;
  for (let k = 1; k <= 9; k++) if (isGround(state, nx, y - k + 0.5)) up = k;
  return up > 0 && ((up === 9 && isGround(state, nx, y - 9.5)) || isGround(state, nx, y - up - 17));
}

// R2. A walker at (x, y) turned back with no guard, builder or level limit to account for it. What was wrong, or null.
function badTurn(state, x, y, nx) {
  if (!isStair(state, x, y + 0.5)) return wallAt(state, nx, y) ? null : 'turned with no ground, guard or builder ahead';
  let low = y;                                      // on a stair: is there safe ground beneath, with the way on open?
  while (!isGround(state, x, low + 0.5)) { low++; if (low - y > 175 || isWater(state, x, low - 2)) return null; }
  return wallAt(state, nx, low) ? null : 'turned on a stair, though the way beneath it is open';
}

// R3. Is the way from `b` (walking, or dropping) to its place `aim` plainly open: flat ground all the way at about the
// height it set out for, room for its body, no stair piece low enough to be climbed, no water and not past the door?
// Deliberately narrow: where this says yes, a walker cannot fail to get there unless somebody stops it. So a job given
// back then was given back wrongly. (It says nothing of the ways that are not this simple.)
function plainlyOpen(state, b, aim) {
  let y = b.y;
  if (b.state === 'fall') {
    while (!isGround(state, b.x, y + 0.5)) { if (!b.through && isStair(state, b.x, y + 0.5)) return false; y++; }
    if (y - b.y > 100) return false;
    y = Math.floor(y + 0.5);
  } else if (b.state !== 'walk') return false;
  // within 3 of its spot it may have got there in this very step (a step carries it less) and walked on
  if (Math.abs(aim.x - b.x) <= 3 || Math.abs(y - aim.y) > 9) return false;
  const dir = Math.sign(aim.x - b.x), far = Math.abs(aim.x - b.x), {door} = state.level;
  for (let d = 0; d < far + 0.5; d += 0.5) {
    const x = b.x + dir * Math.min(d, far);      // up to its spot and not a hair past: the wall may begin there
    if (!isGround(state, x, y + 0.5) || isWater(state, x, y - 2)) return false;
    for (let k = 1; k <= 17; k++) if (isGround(state, x, y - k + 0.5)) return false;
    for (let k = 1; k <= 10; k++) if (isStair(state, x, y - k + 0.5)) return false;
    if (Math.abs(x - door.x) < 4 && Math.abs(y - door.y) < 12) return false;
  }
  return true;
}

// The rules do not say whose cut a 'dug' was, but the main cut of a job is followed at once by 'digging' or 'tunnelling'
// with its lemming. Is this box the one that lemming has just cut? (The boxes of dig() and tunnel(), as carve() trims them.)
function justCut(level, type, {lem: b, fx}, box) {
  const {w, h} = level.size, col = (x) => Math.max(0, Math.min(w - 1, Math.floor(x))), row = (y) => Math.max(0, Math.min(h - 1, Math.floor(y)));
  if (type === 'tunnelling')
    return box.i0 === col(Math.min(b.x, fx)) && box.i1 === col(Math.max(b.x, fx)) && box.j0 === row(b.y - 21) && box.j1 === row(b.y - 0.01);
  const hw = b.baked ? level.shaft.halfWidth : 6.5;
  return box.i0 === col(b.x - hw) && box.i1 === col(b.x + hw) && box.j1 === row(b.y + 1);
}

// R3: a tunnel is never wasted. Judged where a Tunnel last cut, once it has ended of its own accord: with a floor under
// it (anything solid from its feet to 10 below) and ground it could have cut (not ice or stone) at chest height within
// its arm's reach, 8 units, it stopped short of its work. Not where the next bite holds stair pieces and no ground: a
// tunnel stops there so as to leave them (R1).
function stoppedShort(state, {x, y, dir}) {
  if (![...Array(11).keys()].some((k) => isSolid(state, x, y + k))) return false;
  let twigs = false, ground = false;
  for (let d = 0; d <= 7; d++) for (let k = 1; k <= 21; k++) {
    if (isStair(state, x + dir * d, y - k + 0.5)) twigs = true;
    else if (isSolid(state, x + dir * d, y - k + 0.5)) ground = true;
  }
  if (twigs && !ground) return false;
  for (let d = 1; d <= 8; d++) if (isGround(state, x + dir * d, y - 10.5) && !isHard(state, x + dir * d, y - 10.5)) return true;
  return false;
}

// R2. The foot of a stair. Whoever follows walks on from the place the builder stood on: does it fall, or come to water,
// before it stands on the first piece? The test's own follower, not the rules' reckoning. It keeps every height a walker
// could have, column by column, and says yes only where not one of them has anything within a step, up or down, to stand
// on or be stopped by. So it lets a doubtful place pass rather than blame the rules for it.
function fallsShort(state, from, dir, piece) {
  if (!isSolid(state, from.x, from.y + 0.5)) return false;          // nobody could stand there
  let at = [from.y];
  for (let i = Math.floor(from.x) + dir; i - dir !== (dir > 0 ? piece.i1 : piece.i0); i += dir) {
    const x = i + 0.5, next = new Set();
    let stopped = false;                        // something within a step: ground to turn it, if not a floor for it
    if (x < state.level.backLimit && dir < 0) return false;
    for (const h of at) for (let y = Math.floor(h) - 9; y <= Math.floor(h) + 9; y++) {
      if (!isSolid(state, x, y + 0.5)) continue;
      const wet = isWater(state, x, y - 2);
      if (!wet) stopped = true;
      if (wet || isSolid(state, x, y - 0.5)) continue;
      if (![...Array(17).keys()].some((k) => isGround(state, x, y - k - 0.5))) next.add(y);
    }
    for (const y of next) if (i >= piece.i0 && i <= piece.i1 && y <= piece.j0 && isStair(state, x, y + 0.5)) return false;
    // (water that stands higher than the piece is no hole in the stair: no first piece could keep anyone out of it)
    if (!next.size) return !stopped && !isWater(state, x, piece.j0 - 2);
    at = [...next];
  }
  return false;                                  // ground under it all along: it walks beneath
}

// R1: stair pieces go only with ground close behind them. The stretch a job has before it from where it has just cut: its
// own box carried on for a second's work (a dig 11 down, a tunnel 9 along, a slant 9 both ways), with the step's travel and
// a unit to spare. The test's own look ahead, not the rules' bite(). As [x0, y0, x1, y1] boxes; `under` is what holds up
// its feet on the way: the floor of a tunneller or slant digger, and for a dig the column under its middle, which tells it
// whether it has broken through.
function ahead(level, job, b, dt) {
  if (job === 'dig') {
    const hw = b.baked ? level.shaft.halfWidth : 6.5, m = 11 * dt + 1;
    return {work: [[b.x - hw, b.y - m, b.x + hw, b.y + 12 + m]], under: [[b.x, b.y, b.x, b.y + 18 + m]]};
  }
  const m = 9 * dt + 1, down = job === 'slant' ? 1 : 0, work = [], under = [];
  for (let k = 0; k <= 9; k += 0.5) {
    const x = b.x + b.dir * k, y = b.y + down * k, fx = x + b.dir * 7;
    work.push([Math.min(x, fx) - m, y - 21 - down * m, Math.max(x, fx) + m, y - 0.01]);
    under.push([x, y, x, y + 10]);
  }
  return {work, under};
}

const inBoxes = (boxes, i, j) => boxes.some(([x0, y0, x1, y1]) => i >= Math.floor(x0) && i <= Math.floor(x1) && j >= Math.floor(y0) && j <= Math.floor(y1));

// Is there ground in those boxes that a job could cut: no stair piece, and no ice or stone but under twigs?
function cuttableIn(state, boxes) {
  const {w, h} = state.level.size, {solid, stair, hard, wood} = state.grid;
  return boxes.some(([x0, y0, x1, y1]) => {
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(h - 1, Math.floor(y1)); j++)
      for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(w - 1, Math.floor(x1)); i++) {
        const c = j * w + i;
        if (solid[c] && !stair[c] && !(hard[c] && !wood[c])) return true;
      }
    return false;
  });
}

// The boxes a lemming that has just cut is about to clear because it broke through (the tidying of dig() and tunnel()),
// as carve() trims them; none if it has not. Ground in such a box is gone before anyone else moves, so a cut of ground
// alone in one of them is its own, though the next one to work may stand just where the box is its own too.
function clearing(state, level, type, b) {
  const {w, h} = level.size, col = (x) => Math.max(0, Math.min(w - 1, Math.floor(x))), row = (y) => Math.max(0, Math.min(h - 1, Math.floor(y)));
  const box = (x0, y0, x1, y1) => ({i0: col(x0), j0: row(y0), i1: col(x1), j1: row(y1)});
  if (type === 'digging') {
    if (isSolid(state, b.x, b.y + 2.5) || isSolid(state, b.x, b.y + 5.5)) return [];
    const hw = b.baked ? level.shaft.halfWidth : 6.5;
    return [...Array(16).keys()].map((d) => box(b.x - hw, b.y, b.x + hw, b.y + d + 0.99));
  }
  const slope = b.state === 'slant' ? 1 : 0;
  if ([8, 12, 16].some((k) => isSolid(state, b.x + b.dir * k, b.y - 8 + slope * k))) return [];
  if (b.t <= 1 && (slope ? isSolid(state, b.x, b.y + 10) : [...Array(11).keys()].some((k) => isSolid(state, b.x, b.y + k)))) return [];
  return [0, 3, 6, 9, 12].map((k) => {
    const x = b.x + b.dir * k, y = b.y + slope * k;
    return box(Math.min(x, x + b.dir * 7), y - 21, Math.max(x, x + b.dir * 7), y - 0.01);
  });
}

// R3. Is there plainly a snow wall at the end of the stair `b` walks on, across a crack of 14 or less? The test's own
// follower, not the rules' reckoning: up or down the stair column by column with nothing else near its body, off its end
// over empty columns, then snow as high as a body and 8 thick on the same level. It answers yes only where all that is
// so, with no ice or stone about, nobody in the way and the level's sides well off: there a Tunnel must not be refused
// for want of a wall.
function wallAcross(state, b) {
  const {size: {w}, door} = state.level, dir = b.dir;
  if (b.state !== 'walk' || b.aim || !isStair(state, b.x, b.y + 0.5)) return false;
  if (state.lems.some((o) => o !== b && o.alive && (o.state === 'guard' || o.state === 'build') && (o.x - b.x) * dir > -2)) return false;
  const rows = (i, y0, y1, f) => { for (let y = y0; y <= y1; y++) if (f(state, i + 0.5, y + 0.5)) return true; return false; };
  const inside = (i) => i >= 30 && i < w - 30;
  let i = Math.floor(b.x), y = b.y;
  for (;; i += dir) {                                   // along the stair
    if (!inside(i) || rows(i, y - 21, y - 1, isGround) || rows(i, y - 21, y, isHard) || isWater(state, i + 0.5, y - 2) ||
      (Math.abs(i - door.x) < 8 && Math.abs(y - door.y) < 20)) return false;
    let next = null;
    for (let k = 9; k >= -9 && next === null; k--)
      if (isSolid(state, i + dir + 0.5, y - k + 0.5) && (k <= 0 || (isStair(state, i + dir + 0.5, y - k + 0.5) && !isSolid(state, i + dir + 0.5, y - k - 0.5)))) next = y - k;
    if (next === null) break;
    if (!isStair(state, i + dir + 0.5, next + 0.5)) break;        // ground: the wall itself, or a way off the stair
    y = next;
  }
  let crack = 0;
  for (i += dir; crack <= 14 && inside(i) && !rows(i, y, y + 9, isSolid); i += dir, crack++)
    if (rows(i, y - 21, y - 1, isSolid) || rows(i, y - 21, y, isHard) || isWater(state, i + 0.5, y - 2)) return false;
  if (crack > 14) return false;
  for (let k = 0; k < 24; k++, i += dir) {              // the wall
    if (!inside(i) || rows(i, y - 21, y, isHard)) return false;
    if (k < 8) for (let j = y - 17; j <= y - 1; j++) if (!isGround(state, i + 0.5, j + 0.5)) return false;
  }
  return true;
}

async function load(name) {
  const dir = new URL('../levels/' + name + '/', import.meta.url);
  return {name, level: JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8')),
    cells: new Uint8Array(fs.readFileSync(new URL('mask.bin', dir))),
    script: (await import(new URL('demo.js', dir).href)).default};
}

function play({level, cells, script}, seed) {
  const rnd2 = createRandom(seed ^ 0x5a5a), rnd = createRandom(seed), int = (n) => Math.floor(rnd() * n), pick = (a) => a[int(a.length)];
  const events = {stuck: 0, passed: 0, guardsOnly: 0, hopeless: 0, digStopped: 0, over: 0};
  const cutting = new Map();                     // each Dig, Tunnel or Slant spent: has it taken anything yet?
  const builds = [];                             // each Build taken: has it laid a piece yet, or has it ended?
  const pending = new Map();                     // as the step began: who was on its way to a job, and the counts
  let had = {}, piece = null, twigsLaid = false;      // piece: the stair piece laid last; twigsLaid: one went in during this step
  let bare = [];                                 // pieces laid that no builder has stepped on to: a Tunnel's twigs
  let held = [], named = null, tidy = [];        // cuts not yet known to be anyone's, who the rules named last and what it clears
  // What went in one cut, charged to the one lemming whose cut it was. A job that owes ground for pieces it has cut is
  // excused only where ANOTHER lemming has since taken ground from its stretch, or what held it up there: its own cuts
  // never count, so a lemming alone is never excused.
  const charge = (b, {ground, twigs, cells}) => {
    for (const [o, q] of cutting) if (o !== b && b && q.owes != null && !q.robbed)
      q.robbed = cells.some(([i, j, what]) => (what === 1 && inBoxes(q.stretch.work, i, j)) || inBoxes(q.stretch.under, i, j));
    const c = b && cutting.get(b);
    if (!c) { if (twigs && !ground) fail('stair pieces went with no job and no ground', ''); return; }
    if (ground) { c.took = true; c.owes = null; c.robbed = false; } else if (twigs) c.owes ??= state.time;
  };
  // Whatever is still held is the tidying after a break through, by the lemming named last.
  const settle = () => { for (const cut of held) charge(named, cut); held = []; };
  const state = createGame(level, cells, (type, data) => {
    if (type in events) events[type]++;
    if (type === 'digging' || type === 'tunnelling') {
      const latest = held.at(-1), same = (q) => ['i0', 'j0', 'i1', 'j1'].every((k) => q[k] === latest.box[k]);
      const main = latest && justCut(level, type, data, latest.box) && !(!latest.twigs && tidy.some(same)) ? held.pop() : null;
      settle();
      named = data.lem;
      tidy = clearing(state, level, type, named);
      const c = cutting.get(named);
      if (c && type === 'tunnelling') c.end = {x: named.x, y: named.y, dir: named.dir};     // where it last cut, so far
      if (main?.twigs && !main.ground) {          // nothing else has moved since that cut
        const stretch = ahead(level, named.state, named, data.dt);
        if (!cuttableIn(state, stretch.work))
          fail('stair pieces went with no ground close behind them', named.state + ' at ' + named.x.toFixed(1) + ',' + named.y.toFixed(1) + ', lemming ' + named.id);
        if (c && c.owes == null) c.stretch = stretch;
      }
      if (main) charge(named, main);
    }
    if (type === 'step') {                       // R3: how much of it lies on ground, before the shadow learns of it
      let over = 0;
      for (let j = data.j0; j <= Math.floor(data.top + data.th); j++) for (let i = Math.max(0, data.i0); i <= Math.min(level.size.w - 1, data.i1); i++)
        over += shadow[j * level.size.w + i] === 1;
      bare.push({data, over});
    }
    if (type === 'step') { piece = data; twigsLaid = true; note(data.i0 - 1, data.j0, Math.max(data.i1 + 1, level.stair?.runners?.x1 ?? 0), data.j0 + 12); }
    if (type === 'dug') {                        // what went: ground, stair pieces or both (shadow holds what was there)
      let ground = 0, twigs = 0;
      const cells = [];                          // [i, j, what went: 1 ground, 2 stair piece]
      for (let j = data.j0; j <= data.j1; j++) for (let i = data.i0; i <= data.i1; i++) {
        const c = j * level.size.w + i;
        if (!shadow[c] || state.grid.solid[c]) continue;
        if (shadow[c] === 2) twigs++; else ground++;
        cells.push([i, j, shadow[c]]);
        shadow[c] = 0;
      }
      held.push({box: data, ground, twigs, cells});     // whose it was is known when the rules name somebody
    }
    if (type === 'digStopped' && cutting.has(data.lem)) cutting.get(data.lem).stopped = true;
    if (type === 'stepPlaced') {
      bare.pop();                                // the builder's own
      const r = builds.findLast((q) => q.b === data.lem); if (r) r.laid = true;
      // R2: its first piece is down (the pictured stair apart). stood: where it stood as the step began, and till now
      const from = data.lem.q === 1 && !data.lem.baked && stood.get(data.lem);
      if (from && fallsShort(state, from, data.lem.dir, piece))
        fail('whoever follows a builder falls before its stair', 'lemming ' + data.lem.id + ' built from ' + from.x.toFixed(1) + ',' + from.y + ' heading ' + data.lem.dir);
    }
    if (type === 'digStopped' && !(data.lem.state === 'walk' && (data.why === 'hard' || data.why === 'edge')))
      fail('digStopped is wrong', data.why + ' ' + data.lem.state);
    if (type === 'released' && data.fell) { out.fell++; if (data.lem.state !== 'fall') fail('a fallen guard is not falling', data.lem.state); }
  });
  const shadow = new Uint8Array(level.size.w * level.size.h);        // 1: ground, 2: stair piece
  const note = (i0, j0, i1, j1) => {
    for (let j = Math.max(0, j0); j <= Math.min(level.size.h - 1, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(level.size.w - 1, i1); i++) {
        const c = j * level.size.w + i;
        shadow[c] = !state.grid.solid[c] ? 0 : state.grid.stair[c] ? 2 : 1;
      }
  };
  const sent = new Map(), dirs = new Map();       // the way each guard should walk when released; walkers' last directions
  const stood = new Map();                        // each guard and builder as the step began: {x, y}
  const aired = new Map();                        // since when a guard has had nothing under it
  const met = new Set();                        // lemmings seen at least once: a new one may be turned in its first step
  note(0, 0, level.size.w - 1, level.size.h - 1);
  const {w, h} = level.size, has = JOB_KEYS.filter((j) => (level.jobs[j] ?? 0) > 0);
  const out = {actions: [], fails: [], done: '', refused: {}, released: 0, taken: 0, fell: 0, finished: false, stuckEver: false, falsePrompt: false};
  const fail = (kind, detail) => { if (!out.fails.some((f) => f.kind === kind)) out.fails.push({kind, detail, at: +state.time.toFixed(2)}); };
  const guided = seed % 3 === 0, late = rnd() * 3, used = new Set(), due = new Map();
  const jitter = rnd() < 0.5, fixed = pick([1 / 60, 1 / 30, 1 / 30, 1 / 20]);
  const rate = pick([0.02, 0.08, 0.25, 0.8, 2]) * (guided ? 0.15 : 1);      // actions a second
  const stopAt = rnd() < 0.5 ? QUIET_FROM : 10 + rnd() * 120;
  let quietUntil = 0;
  const inSolid = new Map();
  const last = new Map();                        // each lemming as it was at the last check: state and place
  let steps = 0, lastHome = 0, prompted = false;      // prompted: flagged stuck and not helped since

  // R3: what is left in `bare` is a Tunnel's: it lies on no ground, and a Tunnel starts from it (that one then takes
  // ground or is given back: see the check on every spent job)
  const twigs = () => {
    for (const {data, over} of bare) {
      if (over) fail('a Tunnel laid its twig over ground', over + ' cells, columns ' + data.i0 + ' to ' + data.i1 + ' at ' + data.top);
      if (![...cutting].some(([b, c]) => c.job === 'tunnel' && b.y === data.top && (b.state === 'tunnel' || c.stopped)))
        fail('a twig was laid and no Tunnel started from it', 'columns ' + data.i0 + ' to ' + data.i1 + ' at ' + data.top);
    }
    bare = [];
  };

  const act = (kind, b, job) => {
    if (kind === 'finish') {
      out.actions.push([steps, +state.time.toFixed(2), kind]);
      const was = state.over, ok = finish(state);
      if (ok === was || !state.over) fail('finish did not end the level', '');
      else if (ok) { out.finished = true; if (state.stuck || state.guardsOnly || !state.endReason) fail('finish left the state wrong', ''); }
      return;
    }
    const id = b ? b.id : null, before = b && b.state, counts = JSON.stringify(state.counts);
    out.actions.push([steps, +state.time.toFixed(2), kind, id, ...(job ? [job] : [])]);
    if (kind === 'give') {
      state.job = rnd2() < 0.5 ? job : null;
      const armed = state.job;
      const across = job === 'tunnel' && !!b && b.alive && state.counts.tunnel > 0 && !state.over && wallAcross(state, b);
      const ok = give(state, b, job);
      if (across && !ok && state.refusal?.code !== 'hard' && state.refusal?.code !== 'headingTunnel')
        fail('a Tunnel on a stair refused with its wall just across a crack', state.refusal?.code + ', lemming ' + b.id + ' at ' + b.x.toFixed(1) + ',' + b.y);
      if (state.job !== (ok && armed && state.counts[job] === 0 ? null : armed)) fail('the armed job was not kept or put away', job);
      if (ok && job === 'build') builds.push({b, laid: false, ended: false});
      if (ok && CUTS.includes(job)) cutting.set(b, {job, took: false, at: b.x.toFixed(0) + ',' + b.y.toFixed(0)});
      twigs();
      if (ok) { out.taken++; prompted = false; if (state.refusal !== null) fail('refusal not cleared', job); return; }
      const r = state.refusal;
      if (!r || REFUSAL[r.code] !== r.text) fail('refused without a reason', job + ' ' + before);
      else out.refused[r.code] = (out.refused[r.code] || 0) + 1;
      if (JSON.stringify(state.counts) !== counts || (b && b.state !== before)) fail('a refusal changed the game', job + ' ' + before);
    } else {
      const should = !state.over && !!b && b.alive && before === 'guard';
      const way = should ? sent.get(b) ?? b.dir : 0;
      const ok = release(state, b);
      if (ok !== should) fail('release answered ' + ok, 'on ' + before);
      if (ok) {
        out.released++; prompted = false;
        if (b.state !== 'walk') fail('released guard does not walk', b.state);
        if (way && b.dir !== way) fail('released guard walks the wrong way', b.dir + ' not ' + way);
        if (state.guardsOnly) fail('guardsOnly not cleared by a release', '');
        sent.delete(b);
      }
      if (ok) dirs.set(b, b.dir);
      if (JSON.stringify(state.counts) !== counts) fail('release changed a count', '');
    }
  };

  const random = () => {
    const lems = state.lems, r = rnd();
    const of = (...states) => { const l = lems.filter((b) => b.alive && states.includes(b.state)); return l.length ? pick(l) : null; };
    const any = lems.length && rnd() > 0.02 ? pick(lems) : undefined;
    const job = () => (rnd() < 0.85 && has.length ? pick(has) : rnd() < 0.97 ? pick(JOB_KEYS) : 'nonsense');
    if (r < 0.50) act('give', of('walk') || any, job());
    else if (r < 0.62) act('give', any, job());
    else if (r < 0.70) act('give', of('guard') || any, job());
    else if (r < 0.76) act('give', of('fall', 'dig', 'tunnel', 'slant', 'build') || any, job());
    else if (r < 0.80) act('give', of('exit', 'dead') || any, job());
    else if (r < 0.95) act('release', of('guard') || any);
    else if (r < 0.997 || rnd() < 0.8) act('release', any);
    else act('finish');
  };

  const check = (sub = 0.02) => {
    for (const k in state.counts) if (!(state.counts[k] >= 0)) fail('count below zero', k + ' ' + state.counts[k]);
    let alive = 0;
    for (const b of state.lems) {
      if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) { fail('position is not a number', 'lemming ' + b.id); continue; }
      if (!b.alive) continue;
      if (b.state !== 'dead') alive++;
      if (b.x < Math.min(level.spawn.x, level.backLimit) - 1 || b.x > w || b.y < 0 || b.y > h)
        fail('outside the level', b.state + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1));
      // inside: the body is in solid ground, and stays there. Stair pieces alone do not count: a lemming may be under
      // one or pass through it (R2). Earth, snow, ice and stone still do.
      if (b.state !== 'dead' && b.x >= 0 && isGround(state, b.x, b.y - 2) && isGround(state, b.x, b.y - 11)) {
        if (!inSolid.has(b)) inSolid.set(b, state.time);
        else if (state.time - inSolid.get(b) > 1) fail('stays inside solid ground', b.state + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1));
      } else inSolid.delete(b);
    }
    // who turned whom: a walker that reversed with a guard just ahead was sent that way by the first such blocker
    const now = new Map();                        // this step's turns, per guard; 0: both ways at once, order unknown
    for (const b of state.lems) {
      // one whose pending job ended in this very step (something turned it: given back, then turned round) faced as its
      // aim says when the walker's turn was made
      const was = met.has(b) ? dirs.get(b) ?? (b.aim ? undefined : pending.get(b)?.dir) : level.spawn.dir;
      met.add(b);
      // (the left limit turns a walker before any guard does: walk() looks at it first)
      const limit = was < 0 && b.x + was * b.v * sub < level.backLimit;
      if (b.alive && b.state === 'walk' && !b.aim && was && b.dir === -was && !limit) {
        // turned by something other than a guard or builder? (either of those, as it was or as it is, accounts for it;
        // ground being cut away close by may have changed what it met)
        const nx = b.x + was * b.v * sub;
        const excused = state.lems.some((o) => {
          if (o === b) return false;
          const seen = [o, last.get(o) ?? o];
          if (seen.some((q) => q.state === 'guard' || q.state === 'build') &&
              seen.some((q) => Math.abs(q.y - b.y) < 28 && Math.abs(q.x - nx) < 13)) return true;
          return seen.some((q) => CUTS.includes(q.state)) && Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 60;
        });
        // (one that landed during this step was not walking on this ground before, so it is not judged)
        const wrong = excused || (last.get(b)?.state ?? 'walk') !== 'walk' ? null : badTurn(state, b.x, b.y, nx);
        if (wrong) fail('a walker is turned round by a stair or a low roof over one', wrong + ', lemming ' + b.id + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1));
        // A guard or builder can move during the step (a guard settles on dug ground, a builder goes on to its next
        // piece, ten units along, or finishes), so where it was when the walker met it is where it was as the step began,
        // or is now, or a height between. In reach at both: it was the blocker. In reach at only one: it may have been,
        // so who turned at that guard last is not known until its next turn.
        let unsure = false;
        for (const o of state.lems) {
          if (o === b) continue;
          const reach = (q) => !!q && Math.abs(q.y - b.y) < 16 &&
            (q.x - b.x) * was > 0 && Math.abs(q.x - (b.x + was * b.v * sub)) < 8;          // as walk() looks: one substep ahead
          const before = reach(stood.get(o)), after = o.alive && (o.state === 'guard' || o.state === 'build') && reach(o);
          if (!before && !after) continue;
          const sure = before && after && !unsure;
          if (o.state === 'guard') {
            now.set(o, !sure || (now.has(o) && now.get(o) !== b.dir) ? 0 : b.dir);
            sent.set(o, now.get(o));
          }
          if (before && after) break;
          unsure = true;
        }
      }
      if (!b.aim) dirs.set(b, b.dir); else dirs.delete(b);
      if (b.state !== 'guard') sent.delete(b);
    }
    for (const o of state.lems) last.set(o, {state: o.alive ? o.state : 'gone', x: o.x, y: o.y});
    // R1, R3: a Dig, Tunnel or Slant that is over (not merely walking to its spot) took ground and stays spent, or took
    // none and was given back. Told by the counts: of each job, as many came back in this step as ended with nothing.
    const none = {dig: [], tunnel: [], slant: []};
    for (const [b, c] of cutting) {
      if (b.state === c.job) {
        // stair rows lying on ground go a moment before it does; longer than that with none is cutting pieces alone
        if (c.owes != null && !c.robbed && state.time - c.owes > 1.5) fail('stair pieces went with no ground for over a second', c.job + ' given at ' + c.at + ', lemming ' + b.id);
        continue;
      }
      if (b.aim?.job === c.job) continue;
      if (!c.took) none[c.job].push(c.job + ' given at ' + c.at + ', lemming ' + b.id);
      // (handed back, it is not judged; twigs laid under it since it ended would make a floor it did not have)
      if (c.job === 'tunnel' && c.end && c.took && !c.stopped && !twigsLaid && stoppedShort(state, c.end))
        fail('a Tunnel stopped short of its work', 'given at ' + c.at + ', ended at ' + c.end.x.toFixed(1) + ',' + c.end.y.toFixed(1) + ', lemming ' + b.id);
      if (c.owes != null && !c.robbed) fail('stair pieces went and no ground with them or after', c.job + ' given at ' + c.at + ', lemming ' + b.id);
      cutting.delete(b);
    }
    for (const job of CUTS) {
      const back = state.counts[job] - had[job];
      if (none[job].length > back) fail('a spent Dig, Tunnel or Slant removed no ground', none[job].join('; '));
      if (none[job].length < back) fail('a Dig, Tunnel or Slant that took ground was given back', job + ': ' + back + ' back, ' + none[job].length + ' with nothing taken');
    }
    // R1: a Build that is spent has laid a piece, or may yet; one that ended without any has been given back
    for (const r of builds) if (!r.laid && !r.ended) r.ended = !(r.b.alive && (r.b.state === 'build' || r.b.aim?.job === 'build'));
    const held = builds.filter((r) => r.laid || !r.ended).length, gone = (level.jobs.build ?? 0) - state.counts.build;
    if (gone !== held) fail('a spent Build laid no piece', gone + ' spent, ' + held + ' laid or waiting to');
    // R3: nobody lost a pending job while the way to its place was plainly open
    for (const [b, aim] of pending) {
      if (b.aim || !b.alive || !(state.counts[aim.job] > had[aim.job]) || !plainlyOpen(state, b, aim)) continue;
      // somebody in the way, then or now, or ground being cut close by, accounts for it
      const near = (q) => !!q && Math.abs(q.y - b.y) < 40 && q.x > Math.min(b.x, aim.x) - 16 && q.x < Math.max(b.x, aim.x) + 16;
      if (state.lems.some((o) => o !== b && (near(stood.get(o)) || (o.alive && (o.state === 'guard' || o.state === 'build') && near(o)) ||
          (CUTS.includes(o.state) && near(o))))) continue;
      fail('a pending job was given back with the way to its place open', aim.job + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1) + ' for ' + aim.x.toFixed(1) + ',' + aim.y);
    }
    const onlyGuards = state.spawned >= level.total && alive > 0 && state.lems.every((b) => !b.alive || b.state === 'dead' || b.state === 'guard');
    if (state.guardsOnly !== (onlyGuards && !state.over)) fail('guardsOnly is wrong', state.guardsOnly + ' when ' + onlyGuards);
    if (state.passed !== (state.home >= level.need) || events.passed !== (state.passed ? 1 : 0)) fail('passed is wrong', state.passed + ' ' + events.passed);
    const can = state.home + state.lems.filter((b) => b.alive).length + level.total - state.spawned;
    if (events.hopeless !== (state.hopeless ? 1 : 0) || !!state.hopelessReason !== state.hopeless || (state.hopeless && state.passed) ||
        (!out.finished && state.hopeless !== (can < level.need)))
      fail('hopeless is wrong', state.hopeless + ' ' + events.hopeless + ', ' + can + ' possible of ' + level.need);
    if (state.over && !out.finished) {
      // only step() can have ended it here, and only with nobody left out or to come
      if (!(state.spawned >= level.total && !state.lems.some((b) => b.alive)))
        fail('ended with lemmings out or still to come', state.home + ' home, ' + state.spawned + ' released');
      if (!state.endReason) fail('ended without a reason', '');
      else if (!state.passed && state.endReason !== 'Too many lost. ' + level.need + ' needed, only ' + state.home + ' home.')
        fail('lost without the reason and the count as it ended', state.endReason);
    }
    if (state.home + state.lost + alive !== state.spawned)
      fail('home + lost + out is not the number released', state.home + '+' + state.lost + '+' + alive + ' != ' + state.spawned);
    if (state.stuck) {
      out.stuckEver = true;
      if (state.over) fail('stuck and over at once', '');
      if (state.lems.some((b) => b.alive && ['dig', 'tunnel', 'slant', 'build', 'exit'].includes(b.state)))
        fail('stuck while somebody is busy', '');
    }
    // told the player nobody could get anywhere, then, untouched, somebody did
    if (prompted && (!state.stuck || state.home > lastHome) && !state.over) { out.falsePrompt = true; prompted = false; }
    if (state.stuck) prompted = true;
    lastHome = state.home;
    if (state.lems.some((b) => b.alive && b.state === 'guard' && ![...Array(12).keys()].some((k) => isSolid(state, b.x, b.y + k + 0.5))))
      { if (!aired.has(state.lems.length)) aired.set(state.lems.length, state.time); else if (state.time - aired.get(state.lems.length) > 0.25) fail('guard left in mid-air', ''); }
    else aired.clear();
  };

  try {
    while (!state.over && state.time < LIMIT) {
      if (guided) {
        for (const [i, a] of script.entries()) {
          if (used.has(i)) continue;
          if (!due.has(i)) { const b = state.lems.find((x) => x.alive && (!a.release || x.state === 'guard') && a.when(x, state)); if (b) due.set(i, {b, t: state.time + rnd() * late}); }
          const d = due.get(i);
          if (d && state.time >= d.t && state.time < QUIET_FROM) { used.add(i); act(a.release ? 'release' : 'give', d.b, a.job); }
        }
      }
      const dt = jitter ? 1 / 60 + rnd() * (0.1 - 1 / 60) : fixed;
      if (state.time < stopAt && state.time >= quietUntil) {
        if (rnd() < rate * dt) random();
        if (rnd() < 0.01 * dt) for (let i = 3 + int(30); i > 0; i--) random();      // a burst in one step
        if (rnd() < 0.02 * dt) quietUntil = state.time + 10 + rnd() * 90;
      }
      stood.clear();
      for (const o of state.lems) if (o.alive && (o.state === 'guard' || o.state === 'build')) stood.set(o, {x: o.x, y: o.y});
      pending.clear();
      for (const o of state.lems) if (o.alive && o.aim) pending.set(o, o.aim);
      had = {...state.counts};
      twigsLaid = false;
      step(state, dt);
      steps++;
      settle();
      twigs();
      named = null;
      tidy = [];
      check(dt / Math.max(1, Math.ceil(dt / 0.02)));
    }
    if (state.over) {
      const frozen = () => JSON.stringify([state.passed, state.hopeless, state.guardsOnly, state.stuck, state.home, events, state.endReason]);
      const then = frozen();
      for (let i = 0; i < 100; i++) step(state, 0.05);
      act('finish');
      if (frozen() !== then || state.stuck || state.guardsOnly || events.over !== 1) fail('something changed after the level was over', frozen());
      const won = state.home >= level.need;
      out.done = won ? 'won' : 'lost';
      const alive = state.lems.filter((b) => b.alive && b.state !== 'dead').length;
      if (!won && !out.finished && state.home + alive + level.total - state.spawned >= level.need) fail('lost while it could still be won', state.home + ' home, ' + alive + ' alive');
      act('give', state.lems[0], 'glide');
      act('release', state.lems.find((b) => b.alive && b.state === 'guard'));
    } else {
      out.done = 'stuck';
      if (!out.stuckEver) fail('ran 400 s and was never flagged stuck', describe(state));
      else if (!state.stuck) fail('nothing tapped for 100 s, not over, not flagged stuck', describe(state));
    }
  } catch (e) {
    fail('exception', e.stack.split('\n').slice(0, 3).join(' | '));
    out.done = 'crash';
  }
  out.passed = state.passed;
  return out;
}

const describe = (s) => s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + '@' + b.x.toFixed(0) + ',' + b.y.toFixed(0)).join(' ');

let bad = 0;
for (const name of LEVELS) {
  const lv = await load(name);
  if (replay !== null) {
    const r = play(lv, +replay);
    console.log(name, 'seed', replay, r.done, JSON.stringify(r.fails, null, 1));
    console.log('actions [step, time, kind, lemming, job]:', JSON.stringify(r.actions));
    bad += r.fails.length;
    continue;
  }
  const t = {won: 0, lost: 0, stuck: 0, crash: 0}, kinds = new Map(), refused = {};
  let failedGames = 0, taken = 0, released = 0, actions = 0, finished = 0, passed = 0, falsePrompts = 0, fell = 0;
  for (let g = 0; g < GAMES; g++) {
    const seed = SEED * 100000 + g, r = play(lv, seed);
    t[r.done]++;
    taken += r.taken; released += r.released; actions += r.actions.length; finished += r.finished; passed += r.passed; falsePrompts += r.falsePrompt; fell += r.fell;
    for (const k in r.refused) refused[k] = (refused[k] || 0) + r.refused[k];
    if (r.fails.length) failedGames++;
    for (const f of r.fails) {
      const k = kinds.get(f.kind) || {n: 0, first: null};
      k.n++;
      if (!k.first || r.actions.length < k.first.actions.length) k.first = {seed, f, actions: r.actions};
      kinds.set(f.kind, k);
    }
  }
  console.log(name + ': ' + GAMES + ' games, won ' + t.won + ', lost ' + t.lost + ', stuck at 400 s ' + t.stuck +
    (t.crash ? ', crashed ' + t.crash : '') + ' (passed ' + passed + ', finish() ' + finished + ')' + '; ' + actions + ' actions (' + taken + ' jobs taken, ' + released + ' releases)' +
    '; stuck flag withdrawn without help in ' + falsePrompts + ' games; guards that fell ' + fell + '; failed games ' + failedGames);
  console.log('  refusals: ' + Object.entries(refused).map(([k, v]) => k + ' ' + v).join(', '));
  for (const [kind, k] of kinds) {
    console.log('  FAIL ' + kind + ' in ' + k.n + ' games; shortest: seed ' + k.first.seed + ' at ' + k.first.f.at + ' s: ' + k.first.f.detail);
    console.log('    actions (' + k.first.actions.length + '): ' + JSON.stringify(k.first.actions.slice(0, 40)));
  }
  bad += failedGames;
}
process.exit(bad ? 1 : 0);
