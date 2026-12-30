// Every rule of the game and nothing else: no DOM, no canvas, no window. Loads in the browser and in Node.
//
// Units: a lemming stands about 32 tall. y grows downward. A lemming's (x, y) is the point under its feet.
// `level` is the parsed level.json. `state` is a plain object holding the whole game.
//
// Whatever the drawing code needs to know is reported through state.emit(type, data), called at once, in order:
//   'say'          {}                       state.say changed (or the counts beside it)
//   'spawn'        {lem}                    a lemming arrived
//   'woodCleared'  {i, j}                   one cell of built step was dug away
//   'dug'          {i0, j0, i1, j1, baked}  cells inside this box were dug
//   'digging'      {lem, dt}                a digger is at work
//   'tunnelling'   {lem, fx, dt}            a tunneller or slant digger is at work; fx is its cutting face
//   'shaftThrough' {y}                      a digger in the baked shaft broke through
//   'landed'       {lem, drop}              a lemming landed safely
//   'step'         {x0, top, len, th, baked, q, i0, i1, j0}   a step was built into the grids
//   'stepPlaced'   {lem}                    the builder moved onto its new step
//   'lost'         {x, y, how}              a lemming was lost; how is 'water' or 'fall'
//   'released'     {lem, fell?}             a guard stopped being one: sent walking, or (fell: true) its ground was dug away
//   'stuck'        {}                       state.stuck became true: nobody can get anywhere new without help
//   'passed'       {}                       home reached need (state.passed); the level goes on until finish() or nobody is out
//   'guardsOnly'   {}                       every lemming still out is a guard (state.guardsOnly)
//   'over'         {won}                    the level ended; state.endReason says why

export const TURN = 0.13, WALK = 24, FALL = 150, GLIDE = 44, FATAL = 175, STEP = 9, DIG = 11, STEP_TIME = 0.85;
export const EXIT_TIME = 1.15;
export const STUCK_AFTER = 20;          // seconds of game time with no progress before state.stuck is set
const DOOR_LOOK = 2400;                 // how far ahead, in units walked, to look for a walker's way to the door
export const KIND_DEPTH = 12, KIND_REACH = 8;      // a dig that would clip something in its first cells may step aside first
export const BUILD_REACH = 24;          // Build given this far short of level.stair.from walks on to it
export const STAIR = {n: 12, run: 10, rise: 3, len: 14, th: 4.2};
export const JOB_KEYS = ['guard', 'dig', 'tunnel', 'slant', 'climb', 'glide', 'build'];
export const TIP = {
  guard: 'Guard: stands still and turns the others back.',
  dig: 'Dig: straight down, until it breaks through or meets ice or stone.',
  tunnel: 'Tunnel: straight ahead through snow or soil.',
  slant: 'Slant: digs down at a slope the others can walk.',
  climb: 'Climb: not in use yet.',
  glide: 'Glide: floats down any drop under a dandelion seed.',
  build: 'Build: lays twelve twig steps, up and ahead.'
};

// Why give() or release() said no: state.refusal = {code, text}. A success clears it.
export const REFUSAL = {
  over: 'The level is over.',
  nobody: 'There is nobody there.',
  job: 'That is not a job.',
  climb: 'Climb is not in the game yet.',
  none: 'None of those left.',
  gone: 'That one is gone.',
  leaving: 'It is going home.',
  guard: 'A guard stays put. Tap it to send it walking.',
  digging: 'It is busy digging.',
  building: 'It is busy building.',
  falling: 'It is busy falling.',
  heading: 'It is on its way to dig.',
  headingBuild: 'It is on its way to build.',
  hard: 'Ice and stone cannot be dug.',
  glider: 'It already has a glider.',
  notGuard: 'Only a guard can be sent walking.'
};

// The words shown for a job: the level's own, from its optional "tips", else the general ones above.
export function tip(level, job) { return level.tips?.[job] ?? TIP[job]; }

// A small seeded generator (mulberry32). Any randomness that affects play must come from state.random().
export function createRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ creating a level

// Put a fresh game of `level` into `state` (which may already hold other fields, kept by the caller).
// `cells` is the collision map (mask.bin): one byte per cell, bit 0 solid, bit 1 hard, bit 2 water, bit 3 earth (soil or stone,
// as opposed to snow or ice; only the drawing code cares. state.hasEarth says whether the map uses it at all).
export function createGame(level, cells, emit = () => {}, state = {}) {
  const LW = level.size.w, LH = level.size.h, n = LW * LH;
  if (cells.length !== n) throw new Error('collision map is ' + cells.length + ' cells, expected ' + n);
  const grid = {
    solid: new Uint8Array(n), hard: new Uint8Array(n), water: new Uint8Array(n),
    wood: new Uint8Array(n), dug: new Uint8Array(n), earth: new Uint8Array(n)
  };
  let hasEarth = false;
  for (let k = 0; k < n; k++) {
    grid.solid[k] = cells[k] & 1 ? 1 : 0;
    grid.hard[k] = cells[k] & 2 ? 1 : 0;
    grid.water[k] = cells[k] & 4 ? 1 : 0;
    if (cells[k] & 8) { grid.earth[k] = 1; hasEarth = true; }
  }
  return Object.assign(state, {
    level, grid, hasEarth, emit, random: createRandom(level.seed ?? 1),
    time: 0, over: false, lems: [], spawned: 0, nextSpawn: level.spawn.first, home: 0, lost: 0,
    job: null, refusal: null, stuck: false, passed: false, guardsOnly: false, endReason: null, busyAt: 0, homeAt: 0, newAt: 0, stuckCheck: 0, seen: new Set(),      // seen: ground anyone has reached
    say: level.text.start, lastJob: 0, nudged: false, door: 0, doorHold: 0,
    counts: Object.fromEntries(JOB_KEYS.map((k) => [k, level.jobs[k] ?? 0]))
  });
}

// ------------------------------------------------------------------ reading the grids

export function isSolid(state, x, y) {
  const {w, h} = state.level.size, i = Math.floor(x), j = Math.floor(y);
  if (j >= h) return true;
  if (j < 0) return false;
  if (i < 0) return j >= (state.level.leftEdgeSolidFromY ?? 0);      // without it the left edge is a wall, as the right one is
  if (i >= w) return true;
  return state.grid.solid[j * w + i] === 1;
}

export function isHard(state, x, y) {
  const {w, h} = state.level.size, i = Math.floor(x), j = Math.floor(y);
  if (i < 0 || i >= w || j < 0 || j >= h) return true;
  return state.grid.hard[j * w + i] === 1;
}

export function isWater(state, x, y) {
  const {w, h} = state.level.size, i = Math.floor(x), j = Math.floor(y);
  if (i < 0 || i >= w || j < 0 || j >= h) return false;
  return state.grid.water[j * w + i] === 1;
}

// ------------------------------------------------------------------ changing the ground

// Take ground away in a box. Returns null if done, or why not ('hard' or 'edge'), removing nothing.
export function carve(state, x0, y0, x1, y1, baked) {
  const {w: LW, h: LH} = state.level.size, {solid, hard, wood, dug} = state.grid;
  if (x0 < 2 || x1 > LW - 2) return 'edge';
  const i0 = Math.max(0, Math.floor(x0)), i1 = Math.min(LW - 1, Math.floor(x1));
  const j0 = Math.max(0, Math.floor(y0)), j1 = Math.min(LH - 1, Math.floor(y1));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++)
      if (solid[j * LW + i] && hard[j * LW + i] && !wood[j * LW + i]) return 'hard';
  let any = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!solid[c]) continue;
      solid[c] = 0;
      any = true;
      if (wood[c]) { wood[c] = 0; state.emit('woodCleared', {i, j}); }
      else if (!baked) dug[c] = 1;
    }
  }
  if (any) state.emit('dug', {i0, j0, i1, j1, baked: !!baked});
  return null;
}

// How far the roof still reaches down over an opening, looking at most `max` cells.
function roofLeft(state, x0, x1, y, max) {
  let d = 0;
  for (let i = Math.floor(x0); i <= Math.floor(x1); i++) {
    if (isSolid(state, i + 0.5, y + max + 0.5)) continue;
    for (let k = 0; k < max; k++) if (isSolid(state, i + 0.5, y + k + 0.5)) d = Math.max(d, k + 1);
  }
  return d;
}

// Build one step into the grids. A baked step also gets the runners that reach the far bank on its last step.
function addStep(state, x0, top, len, th, baked, q) {
  const {w: LW, h: LH} = state.level.size, {solid, wood} = state.grid;
  const i0 = Math.floor(Math.min(x0, x0 + len)), i1 = Math.floor(Math.max(x0, x0 + len));
  const j0 = Math.floor(top), j1 = Math.floor(top + th);
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++)
      if (i >= 0 && i < LW && j >= 0 && j < LH) { solid[j * LW + i] = 1; wood[j * LW + i] = 1; }
  const r = baked && q === STAIR.n - 1 && state.level.stair.runners;
  if (r) {
    for (let j = j0; j <= j1; j++)
      for (let i = r.x0; i <= r.x1; i++) { solid[j * LW + i] = 1; wood[j * LW + i] = 1; }
  }
  state.emit('step', {x0, top, len, th, baked, q, i0, i1, j0});
}

// ------------------------------------------------------------------ jobs

export function say(state, text) {
  state.say = text;
  state.emit('say', {});
}

function refuse(state, code) {
  state.refusal = {code, text: REFUSAL[code]};
  return false;
}

// Why `b` cannot be given `job` now, as a key of REFUSAL; or null if it can.
function whyNot(state, b, job) {
  if (state.over) return 'over';
  if (job === 'climb') return 'climb';
  if (!JOB_KEYS.includes(job)) return 'job';
  if (state.counts[job] <= 0) return 'none';
  if (!b) return 'nobody';
  if (!b.alive || b.state === 'dead') return 'gone';
  if (b.state === 'exit') return 'leaving';
  if (job === 'glide') return b.glide ? 'glider' : null;
  if (b.state === 'guard') return 'guard';
  if (b.state === 'dig' || b.state === 'tunnel' || b.state === 'slant') return 'digging';
  if (b.state === 'build') return 'building';
  if (b.state === 'fall') return 'falling';
  return !b.aim ? null : b.aim.job === 'build' ? 'headingBuild' : 'heading';
}

// Something was done for the band: it is not stuck, and gets the full time again to make use of it.
function helped(state) {
  state.refusal = null;
  state.stuck = false;
  state.busyAt = state.time;
}

function startDig(b, baked, dir = b.dir) {
  b.state = 'dig'; b.t = 0; b.baked = baked; b.dir = dir; b.aim = null;
}

function startBuild(state, b, baked, dir = b.dir) {
  const {stair} = state.level;
  b.state = 'build'; b.t = STEP_TIME * 0.6; b.q = 0; b.dir = dir; b.baked = baked; b.aim = null;
  if (baked) { b.sx = stair.x; b.sy = stair.y; }
  else { b.sx = b.x + b.dir * 3; b.sy = b.y - STAIR.rise + STAIR.th; }
}

// The stair the picture knows starts inside level.stair.from. Given a little short of it, the builder walks on to it.
function giveBuild(state, b) {
  const {stair} = state.level, f = stair && stair.from;
  const band = !!f && b.dir > 0 && b.y > f.y0 && b.y < f.y1;
  if (band && b.x > f.x0 && b.x < f.x1) { startBuild(state, b, true); return; }
  // not once that stair stands: a later build here is an ordinary one
  if (band && b.x <= f.x0 && b.x >= f.x0 - BUILD_REACH &&
      !state.grid.wood[Math.floor(stair.y - STAIR.th + 1) * state.level.size.w + Math.floor(stair.x + 5)]) {
    if (b.x === f.x0) { startBuild(state, b, true); return; }
    if (walkTo(state, b, f.x0, true) !== null) { b.aim = {x: f.x0, dir: b.dir, baked: true, job: 'build'}; return; }
  }
  startBuild(state, b, false);
}

// The walk to a spot is over, there (baked as asked) or stopped short by something in the way (not).
function begin(state, b, arrived) {
  const {job, baked, dir} = b.aim;
  if (job === 'build') startBuild(state, b, arrived && baked, dir);
  else if ((arrived && baked) || canCut(state, b, 'dig')) startDig(b, arrived && baked, dir);
  else {
    // stopped short on ice or stone: nothing could be dug, so the dig is not spent
    b.aim = null;
    b.dir = dir;
    state.counts.dig++;
    say(state, REFUSAL.hard);
  }
}

// Where walking from `b` to x = tx would leave its feet. Null if a wall, a guard, a builder or water is in the way, or,
// unless `drops` is true, a drop.
function walkTo(state, b, tx, drops) {
  const dir = Math.sign(tx - b.x);
  let x = b.x, y = b.y;
  while (x !== tx) {
    const nx = Math.abs(tx - x) <= 0.5 ? tx : x + dir * 0.5;
    if (blockedBy(state, b, x, y, nx, dir)) return null;
    let up = 0;
    for (let k = 1; k <= STEP; k++) if (isSolid(state, nx, y - k + 0.5)) up = k;
    if (up > 0) {
      if ((up === STEP && isSolid(state, nx, y - STEP - 0.5)) || isSolid(state, nx, y - up - 17)) return null;
      y -= up;
    } else {
      let k = 0;
      while (k <= STEP && !isSolid(state, nx, y + k + 0.5)) k++;
      if (k > STEP) return drops ? y : null;
      y += k;
    }
    if (isWater(state, nx, y - 2)) return null;
    x = nx;
  }
  return y;
}

// Would a fresh dig at (x, y) meet ice or stone within its first KIND_DEPTH units, before breaking through?
function digClips(state, x, y) {
  const {w, h} = state.level.size, {solid, hard, wood} = state.grid;
  const i0 = Math.max(0, Math.floor(x - 6.5)), i1 = Math.min(w - 1, Math.floor(x + 6.5));
  for (let j = Math.max(0, Math.floor(y)); j <= Math.min(h - 1, Math.floor(y + KIND_DEPTH)); j++) {
    for (let i = i0; i <= i1; i++) {
      const c = j * w + i;
      if (solid[c] && hard[c] && !wood[c]) return true;
    }
    if (j > y && !isSolid(state, x, j + 2.5) && !isSolid(state, x, j + 5.5)) return false;
  }
  return false;
}

// A spot close by where a dig clears what the hole's edge would clip here, or null. Only when the ground straight
// under the lemming is diggable: a dig begun on top of ice or stone stays where it was asked for.
function clearSpot(state, b) {
  if (!digClips(state, b.x, b.y)) return null;
  for (let j = Math.floor(b.y); j <= Math.floor(b.y + KIND_DEPTH); j++)
    if (isSolid(state, b.x, j) && isHard(state, b.x, j)) return null;
  for (let off = 1; off <= KIND_REACH; off++) {
    for (const x of [b.x + b.dir * off, b.x - b.dir * off]) {
      if (x - 6.5 < 2 || x + 6.5 > state.level.size.w - 2) continue;
      const y = walkTo(state, b, x, false);
      if (y !== null && isSolid(state, x, y + 2.5) && !digClips(state, x, y)) return x;
    }
  }
  return null;
}

// Would a dig, tunnel or slant begun where `b` stands take anything away before it meets ice or stone? A dry run of
// dig() and tunnel(), in the same small steps and with the same boxes as their first carves.
function canCut(state, b, job) {
  const {w, h} = state.level.size, {solid, hard, wood} = state.grid;
  const dt = 0.02;
  let x = b.x, y = b.y;
  for (let t = dt; t < 8; t += dt) {
    let x0, x1, y0, y1;
    if (job === 'dig') {
      x0 = x - 6.5; x1 = x + 6.5; y0 = y; y1 = y + DIG * dt + 1;
    } else {
      const nx = x + b.dir * 9 * dt, ny = y + (job === 'slant' ? 9 * dt : 0), fx = nx + b.dir * 7;
      x0 = Math.min(nx, fx); x1 = Math.max(nx, fx); y0 = ny - 21; y1 = ny - 0.01;
    }
    if (x0 < 2 || x1 > w - 2) return true;             // the edge of the level says so itself
    let any = false;
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(h - 1, Math.floor(y1)); j++)
      for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(w - 1, Math.floor(x1)); i++) {
        const c = j * w + i;
        if (!solid[c]) continue;
        if (hard[c] && !wood[c]) return false;
        any = true;
      }
    if (any) return true;
    if (job === 'dig') {
      y += DIG * dt;
      if (!isSolid(state, x, y + 2.5) && !isSolid(state, x, y + 5.5)) return true;
    } else {
      x += b.dir * 9 * dt;
      if (job === 'slant') y += 9 * dt;
      let open = true;
      for (let k = 8; k <= 16; k += 4)
        if (isSolid(state, x + b.dir * k, y - 8 + (job === 'slant' ? k : 0))) open = false;
      if ((open && t > 1) || !isSolid(state, x, y + STEP + 1)) return true;
    }
  }
  return true;
}

// False, with nothing changed, if a dig where it stands could remove nothing.
function giveDig(state, b) {
  const {shaft} = state.level;
  // close enough to the shaft the picture knows: walk to it and use it. The window may reach further to one side.
  if (shaft && b.y > shaft.fromY && b.y < shaft.toY) {
    const d = b.x - shaft.x;
    if (d < shaft.snap && (shaft.snapLeft === undefined ? d > -shaft.snap : d >= -shaft.snapLeft)) {
      if (d === 0) { startDig(b, true); return true; }
      if (walkTo(state, b, shaft.x, true) !== null) { b.aim = {x: shaft.x, dir: b.dir, baked: true, job: 'dig'}; return true; }
      if (!canCut(state, b, 'dig')) return false;
      startDig(b, false);
      return true;
    }
  }
  const x = clearSpot(state, b);
  if (x !== null) b.aim = {x, dir: b.dir, baked: false, job: 'dig'};
  else if (canCut(state, b, 'dig')) startDig(b, false);
  else return false;
  return true;
}

// Give lemming `b` a job. Returns false, and changes nothing but state.refusal, if it cannot take it.
// A dig or a build may first walk a little: the lemming stays in state 'walk', with b.aim = {x, dir, baked, job} until it
// gets there. The armed job (state.job) stays armed while any of it are left.
export function give(state, b, job) {
  const no = whyNot(state, b, job);
  if (no) return refuse(state, no);
  if (job === 'glide') {
    b.glide = true;
  } else if (job === 'guard') {
    b.state = 'guard'; b.sent = null;      // sent: the way it last turned a walker
  } else if (job === 'dig') {
    if (!giveDig(state, b)) return refuse(state, 'hard');
  } else if (job === 'tunnel' || job === 'slant') {
    if (!canCut(state, b, job)) return refuse(state, 'hard');
    b.state = job; b.t = 0; b.baked = false;
  } else {
    giveBuild(state, b);
  }
  state.counts[job]--;
  if (state.job === job && state.counts[job] <= 0) state.job = null;
  state.lastJob = state.time; state.nudged = false;
  helped(state);
  say(state, tip(state.level, job));    // one tap on a job, one tap on a lemming
  return true;
}

// Send a guard walking again, after the band: the way it last turned a walker, or, if it turned nobody, the way it was
// walking before it stood guard. It costs nothing and gives no job back.
export function release(state, b) {
  if (state.over) return refuse(state, 'over');
  if (!b || !b.alive || b.state !== 'guard') return refuse(state, 'notGuard');
  b.state = 'walk'; b.t = 0; b.turn = 0; b.land = 0;
  b.dir = b.sent ?? b.dir;
  helped(state);
  state.guardsOnly = false;
  state.emit('released', {lem: b});
  say(state, 'Walking on.');
  return true;
}

// ------------------------------------------------------------------ each lemming, each state

function die(state, b, how) {
  if (!b.alive) return;
  b.state = 'dead'; b.t = 0; b.how = how;
  state.lost++;
  state.emit('lost', {x: b.x, y: b.y, how});
  say(state, how === 'water' ? 'Splash. One went into the pool.' : 'Poof. That drop was too far without a seed to glide on.');
}

function turnRound(b) {
  b.dir = -b.dir;
  b.turn = TURN;
}

// The guard or builder in the way of a step from (x, y) to nx, if any.
function blockedBy(state, b, x, y, nx, dir) {
  for (const g of state.lems) {
    if (g !== b && g.alive && (g.state === 'guard' || g.state === 'build') && Math.abs(g.y - y) < 16 &&
        (g.x - x) * dir > 0 && Math.abs(g.x - nx) < 8) return g;
  }
  return null;
}

// The walk to a spot ended early: the lemming fell or went home, so the job was never begun and is given back.
function dropAim(state, b) {
  const {job, dir} = b.aim;
  b.dir = dir;
  b.aim = null;
  state.counts[job]++;
  say(state, 'It never reached the spot, so the ' + job + ' is given back.');
}

// Something is in the way: a lemming on its way to a spot starts its dig or build where it stands.
function bump(state, b) {
  if (b.aim) begin(state, b, false);
  else turnRound(b);
}

function walk(state, b, dt) {
  if (b.turn > 0 || b.land > 0) { b.turn -= dt; b.land -= dt; return; }          // facing us mid-turn, or crouched after a drop
  const {door, need, backLimit} = state.level;
  let nx = b.x + b.dir * b.v * dt;
  if (b.aim) {
    const d = b.aim.x - b.x, to = Math.sign(d) || b.dir;
    if (to !== b.dir) { b.dir = to; b.turn = TURN; return; }
    if (Math.abs(d) <= b.v * dt) nx = b.aim.x;
  }
  b.ph = (b.ph + b.v * dt / 14.5) % 1;
  if (nx < backLimit && b.dir < 0) { b.dir = 1; b.turn = TURN; return; }          // nobody wanders back out the way they came in
  const block = blockedBy(state, b, b.x, b.y, nx, b.dir);
  if (block) {
    if (!b.aim && block.state === 'guard') block.sent = -b.dir;
    bump(state, b);
    return;
  }
  // the top of whatever stands in the way within stepping height: a ledge, or a stair step
  let up = 0;
  for (let k = 1; k <= STEP; k++) if (isSolid(state, nx, b.y - k + 0.5)) up = k;
  if (up > 0) {
    if ((up === STEP && isSolid(state, nx, b.y - STEP - 0.5)) || isSolid(state, nx, b.y - up - 17)) { bump(state, b); return; }
    b.x = nx; b.y -= up;
  } else {
    b.x = nx;
    let k = 0;
    while (k <= STEP && !isSolid(state, nx, b.y + k + 0.5)) k++;
    if (k > STEP) { if (b.aim) dropAim(state, b); b.state = 'fall'; b.fall = 0; b.gliding = false; }
    else b.y += k;
  }
  if (isWater(state, b.x, b.y - 2)) { die(state, b, 'water'); return; }          // the dead are never counted home
  if (Math.abs(b.x - door.x) < 4 && Math.abs(b.y - door.y) < 12) {
    if (b.aim) dropAim(state, b);
    b.state = 'exit'; b.t = 0;
    state.stuck = false;
    b.wave = state.home + state.lems.filter((o) => o.alive && o.state === 'exit').length === need - 1 ? 0.85 : 0;
  } else if (b.aim && b.x === b.aim.x) begin(state, b, true);
}

function fall(state, b, dt) {
  if (b.glide && b.fall > 14) b.gliding = true;
  let dy = (b.gliding ? GLIDE : FALL) * dt;
  while (dy > 0) {
    const s = Math.min(1, dy);
    if (isSolid(state, b.x, b.y + 0.5)) {
      b.y = Math.floor(b.y + 0.5);
      if (!b.gliding && b.fall > FATAL) die(state, b, 'fall');
      else {
        b.state = 'walk';
        state.emit('landed', {lem: b, drop: b.fall});
        if (b.fall > 30 && !b.gliding) b.land = 0.2;
      }
      break;
    }
    b.y += s; b.fall += s; dy -= s;
  }
  if (b.alive && b.state === 'fall' && isWater(state, b.x, b.y - 2)) die(state, b, 'water');
}

// A digger or tunneller met something it cannot cut: back to walking, and say why.
function stopDigging(state, b, why) {
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? 'That is the edge of the level.' : 'Ice and stone cannot be dug.');
}

function dig(state, b, dt) {
  const y1 = b.y + DIG * dt;
  const hw = b.baked ? state.level.shaft.halfWidth : 6.5;
  const why = carve(state, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why) { stopDigging(state, b, why); return; }
  b.y = y1;
  state.emit('digging', {lem: b, dt});
  if (!isSolid(state, b.x, b.y + 2.5) && !isSolid(state, b.x, b.y + 5.5)) {          // through into open air
    const d = roofLeft(state, b.x - hw, b.x + hw, b.y, 16);
    if (d > 0) carve(state, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked);
    if (b.baked) state.emit('shaftThrough', {y: b.y});
    b.state = 'fall'; b.fall = 0; b.gliding = false;
  }
}

function tunnel(state, b, dt) {
  const adv = 9 * dt, nx = b.x + b.dir * adv, ny = b.y + (b.state === 'slant' ? adv : 0), fx = nx + b.dir * 7;
  const why = carve(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);
  if (why) { stopDigging(state, b, why); return; }
  b.x = nx; b.y = ny;
  state.emit('tunnelling', {lem: b, fx, dt});
  let open = true;
  for (let k = 8; k <= 16; k += 4)
    if (isSolid(state, b.x + b.dir * k, b.y - 8 + (b.state === 'slant' ? k : 0))) open = false;
  if ((open && b.t > 1) || !isSolid(state, b.x, b.y + STEP + 1)) {
    if (open) {
      for (let k = 0; k <= 12; k += 3) {
        const sx = b.x + b.dir * k, sy = b.y + (b.state === 'slant' ? k : 0);
        carve(state, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01);
      }
    }
    b.y = Math.floor(b.y);
    b.state = isSolid(state, b.x, b.y + STEP + 1) ? 'walk' : 'fall';
    b.fall = 0; b.gliding = false;
  }
}

function build(state, b) {
  if (b.t < STEP_TIME) return;
  b.t = 0;
  const x0 = b.sx + b.dir * b.q * STAIR.run, top = b.sy - b.q * STAIR.rise - STAIR.th;
  if (isSolid(state, x0 + b.dir * 9, top - 3) || isSolid(state, x0 + b.dir * 9, top - 18)) { b.state = 'walk'; return; }
  if (b.dir < 0 && x0 - 8 < 0) { b.state = 'walk'; say(state, 'That is the edge of the level.'); return; }   // the left side has no wall
  addStep(state, x0, top, b.dir * STAIR.len, STAIR.th, b.baked, b.q);
  b.x = x0 + b.dir * 8; b.y = Math.floor(top); b.q++;
  state.emit('stepPlaced', {lem: b});
  if (b.q >= STAIR.n) { b.state = 'walk'; say(state, 'The stair is finished.'); }
}

function leave(state, b) {
  if (b.t <= b.wave + EXIT_TIME) return;
  const {need, text} = state.level;
  b.alive = false;
  state.home++;
  state.homeAt = state.time;
  state.stuck = false;
  say(state, state.home === state.level.total ? 'Every one is home.' : state.home === need ? text.allHome :
    state.home > need ? state.home + ' home.' : state.home + ' home. ' + (need - state.home) + ' to go.');
}

// A guard stands on ground like anyone else: it settles with it, and when it has gone it is no longer a guard.
function footing(state, b) {
  let k = 0;
  while (k <= STEP && !isSolid(state, b.x, b.y + k + 0.5)) k++;
  if (k <= STEP) b.y += k;
  else {
    b.state = 'fall'; b.t = 0; b.fall = 0; b.gliding = false;
    b.dir = b.sent ?? b.dir;                    // it walks on after the band, as a released guard does
    state.stuck = false;
    state.emit('released', {lem: b, fell: true});
    return;
  }
  if (isWater(state, b.x, b.y - 2)) die(state, b, 'water');
}

// Twig steps built on top of a walker, a guard or another builder would bury it: it scrambles up on to them.
function unbury(state, b) {
  const {w, h} = state.level.size, i = Math.floor(b.x);
  const twigs = (y) => y >= 0 && y < h && i >= 0 && i < w && state.grid.wood[Math.floor(y) * w + i] === 1;
  if (!isSolid(state, b.x, b.y - 2) || !isSolid(state, b.x, b.y - 11) || !(twigs(b.y - 2) || twigs(b.y - 11))) return;
  while (b.y > 0 && isSolid(state, b.x, b.y - 0.5)) b.y = Math.ceil(b.y) - 1;
}

function stepLem(state, b, dt) {
  b.t += dt;
  if (b.state === 'walk' || b.state === 'guard' || b.state === 'build') unbury(state, b);
  if (b.state === 'guard') footing(state, b);
  if (b.state === 'walk') walk(state, b, dt);
  else if (b.state === 'fall') fall(state, b, dt);
  else if (b.state === 'dig') dig(state, b, dt);
  else if (b.state === 'tunnel' || b.state === 'slant') tunnel(state, b, dt);
  else if (b.state === 'build') build(state, b);
  else if (b.state === 'exit') leave(state, b);
  else if (b.state === 'dead') { if (b.t > 0.42) b.alive = false; }
}

// ------------------------------------------------------------------ one step of the whole game

function spawn(state) {
  const {total, spawn: at} = state.level;
  if (state.spawned >= total || state.time < state.nextSpawn) return;
  // each walks at its own pace, so a crowd strings out. ph is only the walk-cycle phase; the drawing code may set it.
  const lem = {
    id: state.spawned, x: at.x, y: at.y, dir: at.dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0,
    glide: false, gliding: false, alive: true, lane: (state.spawned * 0.37) % 1,
    v: WALK * (0.93 + 0.14 * ((state.spawned * 0.618) % 1)),
    aim: null                    // a digging spot it is walking to
  };
  state.lems.push(lem);
  state.spawned++;
  state.nextSpawn += at.every;
  state.emit('spawn', {lem});
}

// How far open the door is, 0 to 1: it opens for anyone near and lingers a moment.
function moveDoor(state, dt) {
  const {door} = state.level;
  const near = state.lems.some((b) => b.alive &&
    (b.state === 'exit' || (b.state === 'walk' && Math.abs(b.x - door.x) < 36 && Math.abs(b.y - door.y) < 14)));
  if (near) state.doorHold = 0.45; else state.doorHold -= dt;
  state.door = Math.min(1, Math.max(0, state.door + (state.doorHold > 0 ? dt / 0.3 : -dt / 0.4)));
}

function end(state, reason) {
  const won = state.home >= state.level.need;
  state.over = true;
  state.stuck = false;
  state.guardsOnly = false;
  state.endReason = reason;
  state.emit('over', {won});
}

// Reaching `need` does not end a level: the player may bring everyone home. It is lost as soon as `need` is out of reach
// (a guard counts, it can be released), and won once nobody is left out.
function checkEnd(state) {
  const {total, need} = state.level;
  if (!state.passed && state.home >= need) {
    state.passed = true;
    state.emit('passed', {});
  }
  const out = state.lems.filter((b) => b.alive).length, can = state.home + out + (total - state.spawned);
  if (can < need) end(state, 'Too many lost. ' + need + ' needed, only ' + can + ' left.');
  else if (state.passed && state.spawned >= total && out === 0)
    end(state, state.home === total ? 'Every one is home.' : state.home + ' home, ' + state.lost + ' lost.');
}

// End the level now with the result so far: won if `need` are home, otherwise lost.
export function finish(state) {
  if (state.over) return refuse(state, 'over');
  const {need} = state.level;
  state.refusal = null;
  end(state, state.home >= need ? 'Finished with ' + state.home + ' home.' :
    'Finished early. ' + need + ' needed, only ' + state.home + ' home.');
  return true;
}

// Is every lemming still out a guard?
function checkGuards(state) {
  if (state.over) return;
  const out = state.lems.filter((b) => b.alive && b.state !== 'dead');
  const only = state.spawned >= state.level.total && out.length > 0 && out.every((b) => b.state === 'guard');
  if (only === state.guardsOnly) return;
  state.guardsOnly = only;
  if (only) state.emit('guardsOnly', {});
}

// The cell of ground at (x, y), for telling whether anyone has been there.
const groundKey = (x, y) => Math.floor(x / 6) + 1000 * Math.floor(y / 12);

// Has this lemming reached ground that nobody had stood on or passed before?
function noteGround(state, b) {
  if (b.state === 'walk' || b.state === 'fall') {
    const k = groundKey(b.x, b.y);
    if (state.seen.has(k)) return;
    state.seen.add(k);
    state.newAt = state.time;
    state.stuck = false;
  } else if (b.state === 'dig' || b.state === 'tunnel' || b.state === 'slant' || b.state === 'build') {
    state.busyAt = state.time;
    state.stuck = false;
  }
}

// Would this walker (or faller), left alone on the ground as it is now, get to the red door or to ground nobody has
// reached? Walked ahead unit by unit. A cell next above or below a known one counts as known: the look ahead is rough.
function headingSomewhere(state, b) {
  const {door, backLimit} = state.level;
  let x = b.x, y = b.y, dir = b.dir;
  if (b.state === 'fall') {
    while (!isSolid(state, x, y + 0.5)) y++;
    if (!b.glide && b.fall + y - b.y > FATAL) return false;
    y = Math.floor(y + 0.5);
  }
  // in half units, about a walker's own stride: a whole unit can step over an edge that the walker cannot get past
  for (let n = 0; n < DOOR_LOOK * 2; n++) {
    if (Math.abs(x - door.x) < 4 && Math.abs(y - door.y) < 12) return true;
    const k = groundKey(x, y);
    if (!state.seen.has(k) && !state.seen.has(k - 1000) && !state.seen.has(k + 1000)) return true;
    const nx = x + dir * 0.5;
    let up = 0, turn = (nx < backLimit && dir < 0) || blockedBy(state, b, x, y, nx, dir) !== null;
    if (!turn) {
      for (let k = 1; k <= STEP; k++) if (isSolid(state, nx, y - k + 0.5)) up = k;
      turn = up > 0 && ((up === STEP && isSolid(state, nx, y - STEP - 0.5)) || isSolid(state, nx, y - up - 17));
    }
    if (turn) { dir = -dir; continue; }
    x = nx;
    if (up > 0) y -= up;
    else {
      let k = 0;
      while (k <= STEP && !isSolid(state, x, y + k + 0.5)) k++;
      if (k <= STEP) y += k;
      else {
        const top = y;
        while (!isSolid(state, x, y + 0.5)) y++;
        y = Math.floor(y + 0.5);
        if (!b.glide && y - top > FATAL) return false;
      }
    }
    if (isWater(state, x, y - 2)) return false;
  }
  return false;
}

// Once a second: is everyone who is not a guard only pacing ground the band already knows? A prompt, never a loss.
// A lemming falling somewhere new has just found new ground; one dropping off a ledge it goes round past does not count.
function checkStuck(state) {
  if (state.over || state.time < state.stuckCheck) return;
  state.stuckCheck = state.time + 1;
  const since = state.time - STUCK_AFTER;
  if (state.stuck || state.spawned < state.level.total) return;
  if (state.newAt > since || state.busyAt > since || state.homeAt > since) return;
  // somebody on a long way over known ground, to the door or to somewhere new, is getting somewhere
  if (state.lems.some((b) => b.alive && (b.state === 'exit' || ((b.state === 'walk' || b.state === 'fall') && headingSomewhere(state, b))))) return;
  state.stuck = true;
  state.emit('stuck', {});
}

// Move the game on by `dt` seconds of game time.
export function step(state, dt) {
  if (state.over) return;
  state.time += dt;
  spawn(state);
  const n = Math.max(1, Math.ceil(dt / 0.02));
  for (let i = 0; i < n; i++) for (const b of state.lems) if (b.alive) { stepLem(state, b, dt / n); noteGround(state, b); }
  moveDoor(state, dt);
  checkEnd(state);
  checkGuards(state);
  checkStuck(state);
}
