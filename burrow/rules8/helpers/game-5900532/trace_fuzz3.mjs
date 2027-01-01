// A messy player in the simulator: random jobs on random lemmings at random times, jobs with none left, jobs on guards,
// fallers and lemmings going home, releases, bursts of many actions in one step, long stretches of nothing.
// Every third game starts from the level's own solution, tapped late, so that play gets deep into the level.
//
// Usage: node tests/fuzz_rules.mjs [--games 3000] [--level name] [--seed 1]
//        node tests/fuzz_rules.mjs --level name --replay SEED      (one game, printing its actions and first failure)
// Each game depends only on its level and seed, so any failure can be played again. Exit code 1 if anything failed.
// Among what is checked (R2, R1, R3): no walker is turned round by a stair, or on one by a low roof; a Dig, Tunnel or
// Slant that was spent removed ground, and none takes stair pieces without ground (R1); a Build that was spent laid at least one piece; and a pending job is not given
// back while the way from its lemming to its place is plainly open (see plainlyOpen).
import fs from 'node:fs';
import {createGame, step, give, release, finish, isSolid, isStair, isGround, isWater, createRandom, JOB_KEYS, REFUSAL} from '/home/claude/work/out/rules8/t2/rules_traced.js';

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

async function load(name) {
  const dir = new URL('file:///home/claude/work/out/rules8/t2/critter/levels/' + name + '/');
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
  let had = {};
  const state = createGame(level, cells, (type, data) => {
    if (type in events) events[type]++;
    if (W.on) {
      const b = state.lems[6];
      if (type === 'dug') { let g = 0, s = 0; for (let j = data.j0; j <= data.j1; j++) for (let i = data.i0; i <= data.i1; i++) { const c = j * level.size.w + i; if (shadow[c] && !state.grid.solid[c]) shadow[c] === 2 ? s++ : g++; } console.log('  dug @' + state.time.toFixed(3), JSON.stringify(data), 'ground', g, 'stair', s, 'lem6', b.state, b.x.toFixed(2), b.y.toFixed(2)); }
      if (type === 'say') console.log('  say @' + state.time.toFixed(3), state.say);
      if (type === 'digStopped') console.log('  digStopped', data.why, data.lem.id);
    }
    if (type === 'say' && /given back/.test(state.say))     // under way but with nothing taken yet, then handed back (R1)
      for (const [b, c] of cutting) if (!c.took && b.state !== c.job && state.say.includes('the ' + c.job + ' is')) c.back = true;
    if (type === 'step') note(data.i0 - 1, data.j0, Math.max(data.i1 + 1, level.stair?.runners?.x1 ?? 0), data.j0 + 12);
    if (type === 'dug') {                        // what went: ground, stair pieces or both (shadow holds what was there)
      let ground = 0, twigs = 0;
      for (let j = data.j0; j <= data.j1; j++) for (let i = data.i0; i <= data.i1; i++) {
        const c = j * level.size.w + i;
        if (!shadow[c] || state.grid.solid[c]) continue;
        if (shadow[c] === 2) twigs++; else ground++;
        shadow[c] = 0;
      }
      let whose = 0;                             // count it for whoever is cutting right there
      for (const [b, c] of cutting)
        if (b.state === c.job && b.x >= data.i0 - 22 && b.x <= data.i1 + 22 && b.y >= data.j0 - 14 && b.y <= data.j1 + 6) {
          whose++;
          if (ground) { c.took = true; c.owes = null; } else if (twigs) c.owes ??= state.time;
        }
      // (the first bite of a job begun and ended in one step is made before the job is in the list)
      if (twigs && !ground && !whose && !state.lems.some((b) => CUTS.includes(b.state))) fail('stair pieces went with no job and no ground', '');
    }
    if (type === 'digStopped' && cutting.has(data.lem)) cutting.get(data.lem).began = true;      // begun and over in one step
    if (type === 'stepPlaced') { const r = builds.findLast((q) => q.b === data.lem); if (r) r.laid = true; }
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
  const W = {on: false, last: '',
    cell: (i, j) => i < 0 || j < 0 || i >= level.size.w || j >= level.size.h ? '|' : state.grid.water[j * level.size.w + i] ? '~' : state.grid.stair[j * level.size.w + i] ? '=' : state.grid.solid[j * level.size.w + i] ? (state.grid.hard[j * level.size.w + i] ? 'H' : '#') : '.',
    pic(title) {
      const b = state.lems[6], X = Math.floor(b.x), Y = Math.floor(b.y);
      console.log('--- picture ' + title + ' t=' + state.time.toFixed(3) + ' lem6 x=' + b.x + ' y=' + b.y + ' dir=' + b.dir + ' state=' + b.state + '; cols ' + (X - 25) + '..' + (X + 34) + ', rows ' + (Y - 30) + '..' + (Y + 19));
      for (let j = Y - 30; j < Y + 20; j++) { let s = ''; for (let i = X - 25; i < X + 35; i++) s += i === X && j === Y - 1 ? 'L' : i === X && j < Y && j >= Y - 16 ? '!' : this.cell(i, j); console.log(String(j).padStart(4) + ' ' + s); }
      console.log('column x=' + X + ' rows ' + Y + '..' + (Y + 29) + ' below feet: ' + [...Array(30).keys()].map((k) => this.cell(X, Y + k)).join(''));
      for (const [n, dy] of [['feet(y-1)', 1], ['chest(y-10.5)', 10.5], ['head(y-17)', 17]]) console.log('ahead ' + n.padEnd(14) + [...Array(30).keys()].map((k) => this.cell(Math.floor(b.x + b.dir * (k + 1)), Math.floor(b.y - dy))).join(''));
      console.log('others near: ' + state.lems.filter((o) => o !== b && o.alive && Math.abs(o.x - b.x) < 60 && Math.abs(o.y - b.y) < 60).map((o) => o.id + ':' + o.state + '@' + o.x.toFixed(1) + ',' + o.y.toFixed(1) + ' dir ' + o.dir).join('  '));
    },
    after() {
      const b = state.lems[6];
      const s = 'state ' + b.state + ' x ' + b.x.toFixed(2) + ' y ' + b.y.toFixed(2) + ' dir ' + b.dir + ' t ' + b.t.toFixed(3) + ' bit ' + b.bit + ' counts.tunnel ' + state.counts.tunnel + ' aim ' + JSON.stringify(b.aim);
      console.log('step ' + steps + ' @' + state.time.toFixed(3) + ' ' + s);
      if (W.was === 'tunnel' && b.state !== 'tunnel') W.pic('tunnel ended');
      W.was = b.state;
    }};
  globalThis.TR = (st, b, where, info) => { if (st === state && (b.id === 6 || b.id === 3) && steps >= 1594 && steps < 1900) console.log('  TR', b.id, where, JSON.stringify({x: b.x, y: b.y, t: b.t, bit: b.bit, ...info})); };
  const fail = (kind, detail) => { if (!out.fails.some((f) => f.kind === kind)) out.fails.push({kind, detail, at: +state.time.toFixed(2)}); };
  const guided = seed % 3 === 0, late = rnd() * 3, used = new Set(), due = new Map();
  const jitter = rnd() < 0.5, fixed = pick([1 / 60, 1 / 30, 1 / 30, 1 / 20]);
  const rate = pick([0.02, 0.08, 0.25, 0.8, 2]) * (guided ? 0.15 : 1);      // actions a second
  const stopAt = rnd() < 0.5 ? QUIET_FROM : 10 + rnd() * 120;
  let quietUntil = 0;
  const inSolid = new Map();
  const last = new Map();                        // each lemming as it was at the last check: state and place
  let steps = 0, lastHome = 0, prompted = false;      // prompted: flagged stuck and not helped since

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
      const pre = b && {x: b.x, y: b.y, dir: b.dir, st: b.state, aim: b.aim && {...b.aim}};
      const watch = steps >= 1594 && steps <= 1594;
      if (watch) console.log('GIVE', steps, state.time.toFixed(3), 'lem', id, job, 'before', JSON.stringify(pre), 'counts.tunnel', state.counts.tunnel);
      if (watch && id === 6 && job === 'tunnel') W.pic('at the give');
      const ok = give(state, b, job);
      if (watch) console.log('  ->', ok, ok ? '' : JSON.stringify(state.refusal), b ? 'state ' + b.state + ' aim ' + JSON.stringify(b.aim) : '', 'counts.tunnel', state.counts.tunnel);
      if (state.job !== (ok && armed && state.counts[job] === 0 ? null : armed)) fail('the armed job was not kept or put away', job);
      if (ok && job === 'build') builds.push({b, laid: false, ended: false});
      if (ok && CUTS.includes(job)) cutting.set(b, {job, took: false, began: b.state === job, at: b.x.toFixed(0) + ',' + b.y.toFixed(0)});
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
    // R1: a Dig, Tunnel or Slant that is over (not merely walking to its spot, and not handed back unstarted) took something
    if (W.on) { W.after(); const o = state.lems[3]; console.log('  lem3', o.state, o.x.toFixed(2), o.y, o.dir, o.t.toFixed(3), o.bit); }
    for (const [b, c] of cutting) {
      if (b.id === 6 && W.on) console.log('  check: cutting', JSON.stringify(c), 'state', b.state);
      if (b.state === c.job) {
        c.began = true;
        // stair rows lying on ground go a moment before it does; longer than that with none is cutting pieces alone
        if (c.owes != null && state.time - c.owes > 1.5) fail('stair pieces went with no ground for over a second', c.job + ' given at ' + c.at + ', lemming ' + b.id);
        continue;
      }
      if (b.aim?.job === c.job) continue;
      if (c.began && !c.took && !c.back) fail('a spent Dig, Tunnel or Slant removed no ground', c.job + ' given at ' + c.at + ', lemming ' + b.id);
      if (c.owes !== undefined && c.owes !== null) fail('stair pieces went and no ground with them or after', c.job + ' given at ' + c.at + ', lemming ' + b.id);
      cutting.delete(b);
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
      if (steps === 1594) { W.on = true; W.was = state.lems[6].state; }
      step(state, dt);
      steps++;
      check(dt / Math.max(1, Math.ceil(dt / 0.02)));
      if (W.on && (out.fails.length || steps > 1900)) { console.log('FAILS', JSON.stringify(out.fails)); process.exit(0); }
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
