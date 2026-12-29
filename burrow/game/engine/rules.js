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
//   'over'         {won}                    the level ended

export const TURN = 0.13, WALK = 24, FALL = 150, GLIDE = 44, FATAL = 175, STEP = 9, DIG = 11, STEP_TIME = 0.85;
export const EXIT_TIME = 1.15;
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
    job: null, say: level.text.start, lastJob: 0, nudged: false, door: 0, doorHold: 0,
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

// Give lemming `b` a job. Returns false, and changes nothing, if it cannot take it.
export function give(state, b, job) {
  if (!b || !b.alive || state.counts[job] <= 0 || b.state === 'exit' || b.state === 'dead') return false;
  const {shaft, stair} = state.level;
  if (job === 'glide') {
    if (b.glide) return false;
    b.glide = true;
  } else if (job === 'guard') {
    if (b.state !== 'walk') return false;
    b.state = 'guard';
  } else if (job === 'dig' || job === 'tunnel' || job === 'slant') {
    if (b.state !== 'walk') return false;
    b.state = job; b.t = 0; b.baked = false;
    // close enough to the shaft the picture knows: use it
    if (job === 'dig' && shaft && Math.abs(b.x - shaft.x) < shaft.snap && b.y > shaft.fromY && b.y < shaft.toY) {
      b.x = shaft.x; b.baked = true;
    }
  } else if (job === 'build') {
    if (b.state !== 'walk') return false;
    b.state = 'build'; b.t = STEP_TIME * 0.6; b.q = 0;
    const f = stair && stair.from;
    b.baked = !!f && b.dir > 0 && b.x > f.x0 && b.x < f.x1 && b.y > f.y0 && b.y < f.y1;
    if (b.baked) { b.sx = stair.x; b.sy = stair.y; }
    else { b.sx = b.x + b.dir * 3; b.sy = b.y - STAIR.rise + STAIR.th; }
  } else return false;
  state.counts[job]--; state.job = null; state.lastJob = state.time; state.nudged = false;
  say(state, tip(state.level, job));    // one tap on a job, one tap on a lemming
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

function walk(state, b, dt) {
  if (b.turn > 0 || b.land > 0) { b.turn -= dt; b.land -= dt; return; }          // facing us mid-turn, or crouched after a drop
  const {door, need, backLimit} = state.level;
  const nx = b.x + b.dir * b.v * dt;
  b.ph = (b.ph + b.v * dt / 14.5) % 1;
  if (nx < backLimit && b.dir < 0) { b.dir = 1; b.turn = TURN; return; }          // nobody wanders back out the way they came in
  for (const g of state.lems) {
    if (g !== b && g.alive && (g.state === 'guard' || g.state === 'build') && Math.abs(g.y - b.y) < 16 &&
        (g.x - b.x) * b.dir > 0 && Math.abs(g.x - nx) < 8) { turnRound(b); return; }
  }
  // the top of whatever stands in the way within stepping height: a ledge, or a stair step
  let up = 0;
  for (let k = 1; k <= STEP; k++) if (isSolid(state, nx, b.y - k + 0.5)) up = k;
  if (up > 0) {
    if ((up === STEP && isSolid(state, nx, b.y - STEP - 0.5)) || isSolid(state, nx, b.y - up - 17)) { turnRound(b); return; }
    b.x = nx; b.y -= up;
  } else {
    b.x = nx;
    let k = 0;
    while (k <= STEP && !isSolid(state, nx, b.y + k + 0.5)) k++;
    if (k > STEP) { b.state = 'fall'; b.fall = 0; b.gliding = false; }
    else b.y += k;
  }
  if (isWater(state, b.x, b.y - 2)) { die(state, b, 'water'); return; }          // the dead are never counted home
  if (Math.abs(b.x - door.x) < 4 && Math.abs(b.y - door.y) < 12) {
    b.state = 'exit'; b.t = 0;
    b.wave = state.home + state.lems.filter((o) => o.alive && o.state === 'exit').length === need - 1 ? 0.85 : 0;
  }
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
  say(state, state.home >= need ? text.allHome : state.home + ' home. ' + (need - state.home) + ' to go.');
}

function stepLem(state, b, dt) {
  b.t += dt;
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
    v: WALK * (0.93 + 0.14 * ((state.spawned * 0.618) % 1))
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

function checkEnd(state) {
  const {total, need} = state.level;
  const left = state.lems.filter((b) => b.alive && b.state !== 'guard').length;
  if (state.home >= need ||
      (state.spawned >= total && state.home + state.lems.filter((b) => b.alive).length < need) ||
      (state.spawned >= total && left === 0)) {
    state.over = true;
    state.emit('over', {won: state.home >= need});
  }
}

// Move the game on by `dt` seconds of game time.
export function step(state, dt) {
  if (state.over) return;
  state.time += dt;
  spawn(state);
  const n = Math.max(1, Math.ceil(dt / 0.02));
  for (let i = 0; i < n; i++) for (const b of state.lems) if (b.alive) stepLem(state, b, dt / n);
  moveDoor(state, dt);
  checkEnd(state);
}
