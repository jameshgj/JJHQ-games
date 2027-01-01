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
//   'hopeless'     {}                       once: `need` can no longer be reached (state.hopeless, state.hopelessReason);
//                                           the level goes on until finish() or nobody is out
//   'digStopped'   {lem, why}               a dig, tunnel or slant stopped on ice or stone ('hard') or the level's edge ('edge')
//   'over'         {won}                    the level ended; state.endReason says why

export const TURN = 0.13, WALK = 24, FALL = 150, GLIDE = 44, FATAL = 175, STEP = 9, DIG = 11, STEP_TIME = 0.85;
export const EXIT_TIME = 1.15;
export const STUCK_AFTER = 20;          // seconds of game time with no progress before state.stuck is set
const DOOR_LOOK = 2400;                 // how far ahead, in units walked, to look for a walker's way to the door
export const KIND_DEPTH = 12, KIND_REACH = 8;      // a dig that would clip something in its first cells may step aside first
export const BUILD_REACH = 24;          // Build given this far short of level.stair.from walks on to it
export const STAIR = {n: 12, run: 10, rise: 3, len: 14, th: 4.2};
const SILL = STAIR.run;       // the most a builder leaves between its last piece and a wall it has no headroom to build into (R3)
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
const GUARD_EDGE = 24;      // G6: a guard stands at least this far inside the level's sides, where it and its mark can be seen and tapped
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
  headingTunnel: 'It is on its way to tunnel.',
  noWall: 'No wall ahead to tunnel.',
  hard: 'Ice and stone cannot be dug.',
  edge: 'That is the edge of the level.',
  nothing: 'There is nothing there to dig.',
  noRoom: 'No room to build here.',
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
    wood: new Uint8Array(n), dug: new Uint8Array(n), earth: new Uint8Array(n),
    stair: new Uint8Array(n)      // the wood that was laid on open air: a floor, never a wall (R2)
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
    job: null, refusal: null, stuck: false, passed: false, guardsOnly: false, hopeless: false, hopelessReason: null, endReason: null, busyAt: 0, homeAt: 0, newAt: 0, stuckCheck: 0, seen: new Set(),      // seen: ground anyone has reached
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

// R2. A stair piece laid on open air holds up whoever is on top of it and does nothing else: it turns nobody and boxes
// nobody in. isSolid() still counts it; these tell it apart from earth, snow, ice and stone.
export function isStair(state, x, y) {
  const {w, h} = state.level.size, i = Math.floor(x), j = Math.floor(y);
  if (i < 0 || i >= w || j < 0 || j >= h) return false;
  return state.grid.stair[j * w + i] === 1;
}

// Ground that can stand in the way: solid, and not a stair piece.
export function isGround(state, x, y) { return isSolid(state, x, y) && !isStair(state, x, y); }

// Is there something to come to rest on with the feet at (x, y)? Ground, or the top of a stair piece.
function isFloor(state, x, y) {
  return isGround(state, x, y + 0.5) || (isStair(state, x, y + 0.5) && !isSolid(state, x, y - 0.5));
}

const THROUGH = 'through';          // stride(): down through the stair under its feet

// R2. On a stair, something overhead is in the way of the next step. If it is only a roof, the walker goes down through
// the stair to the ground beneath and on the same way: returns that step's height, or THROUGH where the ground is more
// than a step down. Null, and it turns, where there is no safe ground under it or the way is blocked down there too.
function underStair(state, x, y, nx) {
  let low = y;
  while (!isGround(state, x, low + 0.5)) {
    low++;
    if (low - y > FATAL || isWater(state, x, low - 2)) return null;     // as fall() would judge it
  }
  const ny = stride(state, x, low, nx);             // low is on ground, not on a stair: no further down from there
  if (ny === null) return null;
  return low - y <= STEP && ny !== undefined ? ny : THROUGH;
}

// Is there room for the whole body with the feet at (x, y)? Every row counts: a thin roof is as much in the way as a thick one.
function hasRoom(state, x, y) {
  for (let k = 1; k <= 17; k++) if (isGround(state, x, y - k)) return false;
  return true;
}

// One small step along from (x, y) to nx: the new height of the feet, null where ground stands in the way, undefined
// where there is nothing within a step below, or THROUGH (see underStair). Walking, the walk to a spot and the look ahead
// all go by this.
function stride(state, x, y, nx) {
  const on = isStair(state, x, y + 0.5);                 // standing on a stair now
  let up = 0;
  for (let k = 1; k <= STEP; k++) if (isGround(state, nx, y - k + 0.5)) up = k;
  if (up > 0 && ((up === STEP && isGround(state, nx, y - STEP - 0.5)) || isGround(state, nx, y - up - 17)))
    return on ? underStair(state, x, y, nx) : null;
  // a stair top within a step: up on to it
  for (let k = STEP; k > up; k--) {
    if (!isStair(state, nx, y - k + 0.5) || isSolid(state, nx, y - k - 0.5)) continue;
    if (hasRoom(state, nx, y - k)) return y - k;
    if (on) return underStair(state, x, y, nx);          // on the stair, and the roof leaves no room: down through it
    break;                                               // under the stair: it goes on beneath
  }
  if (up > 0) return y - up;
  for (let k = 0; k <= STEP; k++)
    if (isFloor(state, nx, y + k) || (k === 0 && on && isStair(state, nx, y + 0.5))) return y + k;
  return undefined;
}

// ------------------------------------------------------------------ changing the ground

// What is in this box of carve()'s: 'ground' (perhaps with stair pieces), 'stair' pieces and no ground, or null. A bite
// of stair pieces alone is nothing to dig (R1).
function inBox(state, x0, y0, x1, y1) {
  const {w: LW, h: LH} = state.level.size, {solid, stair} = state.grid;
  let found = null;
  for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(LH - 1, Math.floor(y1)); j++)
    for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(LW - 1, Math.floor(x1)); i++) {
      const c = j * LW + i;
      if (!solid[c]) continue;
      if (!stair[c]) return 'ground';
      found = 'stair';
    }
  return found;
}

// Take ground away in a box. Returns null if done, or why not ('hard' or 'edge'), removing nothing. With `keep`, stair
// pieces stay: the tidying after a break through takes ground only. `held`: cells of stair pieces a job has left standing
// (see cut()); where the box holds ground, those still there go in this same carve, and the set is emptied.
export function carve(state, x0, y0, x1, y1, baked, keep, held) {
  const {w: LW, h: LH} = state.level.size, {solid, hard, wood, dug} = state.grid;
  if (x0 < 2 || x1 > LW - 2) return 'edge';
  const i0 = Math.max(0, Math.floor(x0)), i1 = Math.min(LW - 1, Math.floor(x1));
  const j0 = Math.max(0, Math.floor(y0)), j1 = Math.min(LH - 1, Math.floor(y1));
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++)
      if (solid[j * LW + i] && hard[j * LW + i] && !wood[j * LW + i]) return 'hard';
  let any = false, a0 = i0, a1 = i1, c0 = j0, c1 = j1;       // a0..c1: the box to report
  if (held?.size && inBox(state, x0, y0, x1, y1) === 'ground') {
    for (const c of held) {
      if (!solid[c] || !state.grid.stair[c]) continue;                  // gone meanwhile
      const i = c % LW, j = (c - i) / LW;
      solid[c] = 0; state.grid.stair[c] = 0; wood[c] = 0;
      any = true; state.emit('woodCleared', {i, j});
      a0 = Math.min(a0, i); a1 = Math.max(a1, i); c0 = Math.min(c0, j); c1 = Math.max(c1, j);
    }
    held.clear();
  }
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!solid[c] || (keep && state.grid.stair[c])) continue;
      solid[c] = 0;
      state.grid.stair[c] = 0;
      any = true;
      if (wood[c]) { wood[c] = 0; state.emit('woodCleared', {i, j}); }
      else if (!baked) dug[c] = 1;
    }
  }
  if (any) state.emit('dug', {i0: a0, j0: c0, i1: a1, j1: c1, baked: !!baked});
  return null;
}

// carve() for lemming b's own job, noting on b whether the job has taken any ground yet (b.bit): stair pieces alone are not ground.
// R1: a cut never takes stair pieces on a promise of ground, which another lemming's cut may take first. Where the job's own
// bite (not its tidying, `keep`) holds pieces and no ground, they are left standing and remembered in b.held, and go with
// the first ground the job takes after them, in the very same carve. A job that ends without taking ground leaves them.
function cut(state, b, x0, y0, x1, y1, baked, keep) {
  const found = inBox(state, x0, y0, x1, y1);
  if (found === 'stair' && !keep) {
    const {w: LW, h: LH} = state.level.size;
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(LH - 1, Math.floor(y1)); j++)
      for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(LW - 1, Math.floor(x1)); i++)
        if (state.grid.stair[j * LW + i]) (b.held ||= new Set()).add(j * LW + i);
    return carve(state, x0, y0, x1, y1, baked, true);        // nothing goes; the answer ('edge', or null) is the same
  }
  const why = carve(state, x0, y0, x1, y1, baked, keep, keep ? undefined : b.held);
  if (!why && found === 'ground') b.bit = true;
  return why;
}

// How far the roof still reaches down over an opening, looking at most `max` cells.
function roofLeft(state, x0, x1, y, max) {
  let d = 0;
  for (let i = Math.floor(x0); i <= Math.floor(x1); i++) {
    if (isGround(state, i + 0.5, y + max + 0.5)) continue;
    for (let k = 0; k < max; k++) if (isGround(state, i + 0.5, y + k + 0.5)) d = Math.max(d, k + 1);
  }
  return d;
}

// R2. Would a lemming standing on a piece laid at (x0, top) have no room under the roof, anywhere along it? (The level's
// own sides are not a roof: build() looks at those.)
function noHeadroom(state, x0, len, top) {
  const w = state.level.size.w;
  for (let d = 0; d <= Math.abs(len); d++) {
    const x = x0 + Math.sign(len) * d;
    if (x >= 0 && x < w && isGround(state, x, top - 18)) return true;
  }
  return false;
}

// Build one step into the grids. A baked step also gets the runners that reach the far bank on its last step.
function addStep(state, x0, top, len, th, baked, q, bare) {
  const {w: LW, h: LH} = state.level.size, {solid, wood, stair} = state.grid;
  // where the piece lies over earth, snow, ice or stone, that stays what it was to a walker
  // (and with `bare`, to everything: the last piece across to a wall leaves the ground under it as it is)
  const lay = (c) => { if (!solid[c]) stair[c] = 1; else if (bare) return; solid[c] = 1; wood[c] = 1; };
  const i0 = Math.floor(Math.min(x0, x0 + len)), i1 = Math.floor(Math.max(x0, x0 + len));
  const j0 = Math.floor(top), j1 = Math.floor(top + th);
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++)
      if (i >= 0 && i < LW && j >= 0 && j < LH) lay(j * LW + i);
  const r = baked && q === STAIR.n - 1 && state.level.stair.runners;
  if (r) {
    for (let j = j0; j <= j1; j++)
      for (let i = r.x0; i <= r.x1; i++) lay(j * LW + i);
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
  if (b.aim?.job === 'tunnel') return 'headingTunnel';      // R3: any job, a glider too, also while a stair drops it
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
  b.state = 'dig'; b.t = 0; b.bit = false; b.held = null; b.baked = baked; b.dir = dir; b.aim = null;
}

function startBuild(state, b, baked, dir = b.dir) {
  b.state = 'build'; b.t = STEP_TIME * 0.6; b.q = 0; b.dir = dir; b.baked = baked; b.aim = null;
  Object.assign(b, stairStart(state, b, baked, dir));
}

// Where a stair begun by `b` as it stands would start from.
function stairStart(state, b, baked, dir) {
  const {stair} = state.level;
  return baked ? {sx: stair.x, sy: stair.y} : {sx: b.x + dir * 3, sy: b.y - STAIR.rise + STAIR.th};
}

// R1: could a Build begun here lay even its first piece? A dry run of build()'s first turn.
function roomToBuild(state, b, baked, dir = b.dir) {
  return !nextPiece(state, {...b, dir, q: 0, ...stairStart(state, b, baked, dir)}).why;
}

// The stair the picture knows starts inside level.stair.from. Given a little short of it, the builder walks on to it.
// Null if the build is taken (begun, or the lemming is on its way to the spot); else why not, with nothing changed.
function giveBuild(state, b) {
  const {stair} = state.level, f = stair && stair.from;
  const band = !!f && b.dir > 0 && b.y > f.y0 && b.y < f.y1;
  const lay = (baked) => {
    if (!roomToBuild(state, b, baked)) return 'noRoom';
    startBuild(state, b, baked);
    return null;
  };
  if (band && b.x > f.x0 && b.x < f.x1) return lay(true);
  // not once that stair stands: a later build here is an ordinary one
  if (band && b.x <= f.x0 && b.x >= f.x0 - BUILD_REACH &&
      !state.grid.wood[Math.floor(stair.y - STAIR.th + 1) * state.level.size.w + Math.floor(stair.x + 5)]) {
    if (b.x === f.x0) return lay(true);
    const y = walkTo(state, b, f.x0, true);
    if (y !== null) { b.aim = {x: f.x0, y, dir: b.dir, baked: true, job: 'build'}; return null; }
  }
  return lay(false);
}

// The walk to a spot is over, there (baked as asked) or stopped short by something in the way (not).
function begin(state, b, arrived) {
  const {job, baked, dir} = b.aim;
  // R3: only a stair can have it higher than it set out for. Carried up and away from its place, it gives the job back;
  // a tunneller that the stair has taken up to the very wall tunnels there.
  if (b.aim.y - b.y > STEP && !(job === 'tunnel' && wallClose(state, b, dir))) { dropAim(state, b); return; }
  if (job === 'tunnel') {
    b.dir = dir;
    let found;
    if (arrived && b.aim.sill) {
      // R3: at the end of a stair that stops short of the wall it lays one more piece, level, across to the wall, and walks on to it
      const far = sillTo(state, b.x, b.y, dir);
      found = far ? bite(state, b, 'tunnel', far.x, far.y) : 'none';
      if (found === 'cut' && getsIn(state, b, far.x, far.y, wallColumn(far, dir))) {
        laySill(state, b.x, b.y, dir, far);
        b.aim = {x: far.x, y: far.y, dir, baked: false, job: 'tunnel'};
        return;
      }
      // no piece to be laid, or no wall to be had beyond it: it does not start from the stair's end instead
      b.aim = null;
    } else {
      // come to the wall, or stopped short of it by something in its way: it starts where it stands, if it gets going there
      b.aim = null;
      found = bite(state, b, 'tunnel');
      if (found === 'cut' && getsIn(state, b, b.x, b.y)) { startTunnel(b, 'tunnel'); return; }
    }
    // the wall is not there to be had: nothing could be dug, so the tunnel is not spent. (It does not look for another
    // wall further on: that could be far from where the player tapped.)
    state.counts.tunnel++;
    say(state, found === 'hard' ? REFUSAL.hard : 'It never reached the wall, so the tunnel is given back.');
  } else if (job === 'build') {
    if (roomToBuild(state, b, arrived && baked, dir)) startBuild(state, b, arrived && baked, dir);
    else dropAim(state, b);                  // R1: no piece could be laid here, so the build is not spent
  } else {
    // (the shaft the picture knows is taken on trust, but not where only stair pieces are under its feet)
    const no = arrived && baked && bite(state, b, 'dig') !== 'stair' ? null : whyNoBite(state, b, 'dig');
    if (!no) { startDig(b, arrived && baked, dir); return; }
    // stopped short where nothing could be dug, so the dig is not spent
    b.aim = null;
    b.dir = dir;
    state.counts.dig++;
    say(state, no === 'hard' ? REFUSAL.hard : 'It never reached the spot, so the dig is given back.');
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
    const ny = stride(state, x, y, nx);
    if (ny === null) return null;
    if (ny === undefined || ny === THROUGH) return drops ? y : null;
    y = ny;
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

// A spot close by ({x, y}) where a dig clears what the hole's edge would clip here, or null. Only when the ground straight
// under the lemming is diggable: a dig begun on top of ice or stone stays where it was asked for.
function clearSpot(state, b) {
  if (!digClips(state, b.x, b.y)) return null;
  for (let j = Math.floor(b.y); j <= Math.floor(b.y + KIND_DEPTH); j++)
    if (isSolid(state, b.x, j) && isHard(state, b.x, j)) return null;
  for (let off = 1; off <= KIND_REACH; off++) {
    for (const x of [b.x + b.dir * off, b.x - b.dir * off]) {
      if (x - 6.5 < 2 || x + 6.5 > state.level.size.w - 2) continue;
      const y = walkTo(state, b, x, false);
      if (y !== null && isSolid(state, x, y + 2.5) && !digClips(state, x, y)) return {x, y};
    }
  }
  return null;
}

// What would a dig, tunnel or slant begun by `b` at (x, y) take away first? 'cut': ground (stair pieces on the way are held
// and go with it, see cut()). Else it holds no ground and is not to be had (R1): 'hard' (ice or stone stops it), 'edge'
// (the level's edge does), 'stair' (stair pieces and air) or 'none' (open air). A dry run of dig() and tunnel(), in the same
// small steps and with the same boxes. Ground must come within a second's work of the first stair piece: further off, the pieces are alone.
// The game's own steps fall anywhere within 0.02 s of these, so a cell counts as taken only if every one of their boxes
// near it would hold it: the trailing edge of each box is drawn in by that much travel. (A slant running down along a
// slope clips only single corners, which one frame rate takes and another steps over.) For the same reason ice, stone and
// the edge are looked for in a tunnel's or slant's box stretched by that much both ways: a shorter step than these still
// has the column it is leaving.
function bite(state, b, job, x = b.x, y = b.y) {
  const {w, h} = state.level.size, {solid, hard, wood, stair} = state.grid;
  const dt = 0.02, run = 9 * dt, drop = (job === 'dig' ? DIG : job === 'slant' ? 9 : 0) * dt;
  let twigs = 0;                            // when the first stair piece was met
  for (let t = dt; t < 8 && !(twigs && t - twigs > 1); t += dt) {
    let x0, x1, y0, y1, low = 0, high = 0, deep = 0;       // low, high, deep: the stretch, for what stops a carve
    if (job === 'dig') {
      x0 = x - 6.5; x1 = x + 6.5; y0 = y; y1 = y + DIG * dt + 1;
    } else {
      const nx = x + b.dir * run, ny = y + drop, fx = nx + b.dir * 7;
      x0 = Math.min(nx, fx); x1 = Math.max(nx, fx); y0 = ny - 21; y1 = ny - 0.01;
      // Where pieces are in the way, a job is taken only for ground had with a unit to spare: the job under way looks
      // again with none, so its slightly different steps cannot lose the ground it was taken for, and be given back.
      const spare = twigs && b.state !== job ? 1 : 0;
      low = high = run + spare; deep = drop + (drop ? spare : 0);
    }
    if (x0 - low < 2 || x1 + high > w - 2) return 'edge';
    let ground = false, here = false;
    for (let j = Math.max(0, Math.floor(y0 - deep)); j <= Math.min(h - 1, Math.floor(y1 + deep)); j++)
      for (let i = Math.max(0, Math.floor(x0 - low)); i <= Math.min(w - 1, Math.floor(x1 + high)); i++) {
        const c = j * w + i;
        if (!solid[c]) continue;
        if (hard[c] && !wood[c]) return 'hard';
        // only what every such box holds counts as taken
        if (j < Math.floor(y0 + drop) || j > Math.floor(y1) || i < Math.floor(x0) || i > Math.floor(x1)) continue;
        if (job !== 'dig' && (b.dir > 0 ? i < Math.floor(x0 + run) : i > Math.floor(x1 - run))) continue;
        if (stair[c]) here = true; else ground = true;
      }
    if (ground) return 'cut';
    if (here) twigs ||= t;
    if (job === 'dig') {
      y += DIG * dt;
      if (!isSolid(state, x, y + 2.5) && !isSolid(state, x, y + 5.5)) break;
    } else {
      x += b.dir * 9 * dt;
      if (job === 'slant') y += 9 * dt;
      let open = true;
      for (let k = 8; k <= 16; k += 4)
        if (isSolid(state, x + b.dir * k, y - 8 + (job === 'slant' ? k : 0))) open = false;
      if ((open && t > 1) || !(job === 'tunnel' ? floored(state, x, y) : isSolid(state, x, y + STEP + 1))) break;
    }
  }
  return twigs ? 'stair' : 'none';
}

// R1: why a dig or slant begun here could remove nothing at all, as a key of REFUSAL; or null if it would take something.
function whyNoBite(state, b, job) {
  return {hard: 'hard', edge: 'edge', stair: 'nothing', none: 'nothing'}[bite(state, b, job)] ?? null;
}

// ------------------------------------------------------------------ R3: a tunnel is never wasted

const TUNNEL_REACH = 24;          // about as far as a tunnel begun here gets before it gives up in open air

// Is there ground at chest height close ahead, on unbroken floor, for a tunnel begun here to get into? A ledge low
// enough to step on to, or a lump in the roof, is not enough.
function atHand(state, b) {
  for (let d = 0; d <= TUNNEL_REACH; d++) {
    const x = b.x + b.dir * d;
    if (isGround(state, x, b.y - STEP - 1.5)) return true;
    let floor = false;
    for (let k = 0; k <= STEP && !floor; k++) floor = isSolid(state, x, b.y + k + 0.5);
    if (!floor) return false;
  }
  return false;
}

// Is there ice or stone in this box, which carve() would answer 'hard' for?
function hardIn(state, x0, y0, x1, y1) {
  const {w: LW, h: LH} = state.level.size, {solid, hard, wood} = state.grid;
  for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(LH - 1, Math.floor(y1)); j++)
    for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(LW - 1, Math.floor(x1)); i++)
      if (solid[j * LW + i] && hard[j * LW + i] && !wood[j * LW + i]) return true;
  return false;
}

// R3: would a tunnel begun at (x, y) get going? A dry run of tunnel()'s own walk, in its steps. It does if, after its
// first ground, it is stopped by ice, stone or the level's edge (those say why), or ends at stair pieces with no ground
// close behind them, or comes out into the open, or keeps a floor under it until it stands 9 columns (a second's work)
// inside the wall. Where it would lose its floor sooner, it is right only if the wall it was boring is cut through by
// then (a thin wall before a shaft or a pit). If the wall goes on unbroken beyond what it has cut (it leans out over open
// space, hangs in the air, or stands on too thin a ledge), it would take a bite and stop: a sliver, and it is not taken.
// `w0`: the first column of the wall that a last piece is still to be laid across to; short of it, that piece is the
// floor where nothing lies there already.
function getsIn(state, b, x, y, w0) {
  const dt = 0.02, dir = b.dir, LW = state.level.size.w;
  let face = null, lump = null;      // the first column that is a wall to a walker here: the face of the wall it bores; and the first that held any ground
  const clear = (i) => inBox(state, i, y - 17, i, y - 0.01) !== 'ground';      // room for a body in column i (the rows above that the tunnel takes as it goes)
  // the last piece will be a stair only where it lies on open air (addStep): over ground it changes nothing
  const floorAt = (x) => floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0 && !isSolid(state, x, y + 0.5));
  // It stops at x, having cut as far as `reach` ahead. Is the wall it was boring cut through by then: somewhere from
  // the wall's face to one column beyond what it has cut, is there room for a body?
  const through = (x, reach) => {
    for (let i = face ?? lump, last = Math.floor(x + dir * reach) + dir; (last - i) * dir >= 0; i += dir) if (clear(i)) return true;
    return false;
  };
  for (let t = dt; t < 8; t += dt) {
    const nx = x + dir * 9 * dt, fx = nx + dir * 7, x0 = Math.min(nx, fx), x1 = Math.max(nx, fx);
    const found = inBox(state, x0, y - 21, x1, y - 0.01);
    if (found === 'stair' && lump !== null && bite(state, {...b, state: 'tunnel'}, 'tunnel', x, y) !== 'cut') return true;   // as endsAtStair() would
    if (x0 < 2 || x1 > LW - 2) return lump !== null;                      // the edge stops it, as carve() would
    if (found === 'ground') {
      if (hardIn(state, x0, y - 21, x1, y - 0.01)) return lump !== null;  // ice or stone stops it
      for (let i = Math.floor(nx); face === null && (Math.floor(fx) - i) * dir >= 0; i += dir) {
        if (walled(state, i + 0.5, y)) face = i;
        else if (lump === null && inBox(state, i, y - 21, i, y - 0.01) === 'ground') lump = i;
      }
      if (face !== null && lump === null) lump = face;
    }
    x = nx;
    let open = true;
    for (let k = 8; k <= 16; k += 4) if (isSolid(state, x + dir * k, y - 8)) open = false;
    // It stops here, out in the open by tunnel()'s test (one row, 8 up), and its tidying takes what stands within 19.
    // Right if the wall is cut through by then; a low lintel that goes on over good floor is taken as it always was.
    if (open && t > 1) return lump !== null && (through(x, 19) || floorAt(x + dir * 8));
    if (!floorAt(x)) {
      // Nothing under it: it stops here, having cut as far as its reach (7) ahead; with nothing at chest height ahead
      // (open) its tidying takes what stands within 19. Right, if by then the wall is cut through (a thin wall before a
      // shaft or a pit). A sliver, if the wall goes on unbroken beyond what it has cut. (Once it has taken a step on a
      // floor, the real tunnel loses its floor at the same column's edge as this run, and has cut to the same column.
      // With no floor from its very first step, on a ledge too thin to be one, the length of the game's own step decides
      // by a column: there it can leave a skin one column thick that this run did not see.)
      return lump !== null && through(x, open ? 19 : 7);
    }
    if (lump !== null && (Math.floor(x) - (face ?? lump)) * dir >= 9) return true;
  }
  return false;
}

// Has a tunneller something under its feet at (x, y)? Ground a step and a row down, the test there has always been, or
// a stair piece right under its feet: a stair is a floor (R2). (Until rules 8 a stair did not count, so a tunnel begun on
// top of one took its first bite and stopped.) Plain ground thinner than that over open space is still no floor to a
// tunnel: it stops there, and one that would stop so at once is not taken (getsIn). (Any ground within that depth,
// `for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k + 0.5)) return true;`, would carry a tunnel on over a
// thin floor: on Level 8 a misplaced tunnel then runs on into the deep cave. That is for the level makers to decide.)
function floored(state, x, y) {
  return isSolid(state, x, y + STEP + 1) || isStair(state, x, y + 0.5);
}

// Does ground stand in the way of a step on to nx with the feet at y: too high to step up on to, or leaving no room
// above it? (The test stride() makes first.)
function walled(state, nx, y) {
  let up = 0;
  for (let k = 1; k <= STEP; k++) if (isGround(state, nx, y - k + 0.5)) up = k;
  return up > 0 && ((up === STEP && isGround(state, nx, y - STEP - 0.5)) || isGround(state, nx, y - up - 17));
}

// R3: from the end of a stair at (x, y), is there a wall within a last piece's reach across open air? Returns where the
// lemming would stand to tunnel it, {x, y}, or null. Every column between must be clear from head to a step below the
// feet: a ledge, a lump or another stair in between is not this. The one exception is the wall's own face where it is not
// quite upright (up-and-over's left wall): ground below the feet, or above the chest, that runs unbroken into the wall.
function sillTo(state, x, y, dir) {
  let foot = false, brow = false;
  for (let d = 0.5; d <= SILL + 0.5; d += 0.5) {
    const nx = x + dir * d;
    if (walled(state, nx, y)) return d > 0.5 ? {x: nx - dir * 0.5, y} : null;
    let under = false, over = false;
    for (let k = -17; k <= STEP; k++) {
      if (!isSolid(state, nx, y + k + 0.5)) continue;
      if (isStair(state, nx, y + k + 0.5) || (k < 0 && k >= -STEP)) return null;
      if (k < 0) over = true; else under = true;
    }
    if ((foot && !under) || (brow && !over)) return null;
    foot = under; brow = over;
  }
  return null;
}

// The wall's first column, given the place `far` that sillTo() found in front of it.
const wallColumn = (far, dir) => Math.floor(far.x + dir * 0.5);

// R3: the last piece across to the wall, level with the last one: from the column next to the wall back to the lemming's
// own, and on back only over the piece already there, up to a whole piece's width. It takes nothing cut away with it and
// changes no ground.
function laySill(state, x, y, dir, far) {
  const near = wallColumn(far, dir) - dir;                   // the column next to the wall
  let back = Math.floor(x);
  while ((near - back) * dir + 1 < STAIR.len + 1 && isStair(state, back - dir + 0.5, y + 0.5)) back -= dir;
  addStep(state, back, y, near - back, STAIR.th, false, 0, true);
}

// Where `b`, walking on as it is, would be turned back by ground: {x, y}, with `sill` true where it is the end of a
// stair that stops short of the wall. Null if a drop, water, a guard, a builder, the way in or the red door comes first.
function wallAhead(state, b) {
  const {door, backLimit, size} = state.level, dir = b.dir;
  let x = b.x, y = b.y;
  for (let n = 0; n < size.w * 4; n++) {
    const nx = x + dir * 0.5;
    if ((nx < backLimit && dir < 0) || blockedBy(state, b, x, y, nx, dir)) return null;
    const on = isStair(state, x, y + 0.5);
    // R3: on a stair, ground in the way at its own height is a wall to tunnel, also where a walker would drop through the stair and go on beneath
    if (on && walled(state, nx, y)) return {x, y};
    const ny = stride(state, x, y, nx);
    if (ny === null) return {x, y};
    // the end of a stair that stops short of a wall: the place is the stair's end, and the last piece is laid from there
    if (ny === undefined && on) return sillTo(state, x, y, dir) ? {x, y, sill: true} : null;
    if (ny === undefined || ny === THROUGH || isWater(state, nx, ny - 2)) return null;
    x = nx; y = ny;
    if (Math.abs(x - door.x) < 4 && Math.abs(y - door.y) < 12) return null;
  }
  return null;
}

function startTunnel(b, job) { b.state = job; b.t = 0; b.bit = false; b.held = null; b.baked = false; b.aim = null; }

// R3: is there ground at chest height within a tunneller's first reach?
function wallClose(state, b, dir) {
  for (let d = 1; d <= 8; d++) if (isGround(state, b.x + dir * d, b.y - STEP - 1.5)) return true;
  return false;
}

// R3: a stair is about to drop `b` (through it, or off its end) on its way to its place. Walking on over the ground as
// it is now, does it still come there, to within a step of the height it set out for? Other drops end the walk. Guards
// and builders are left to be met when they are met.
function stillReaches(state, b) {
  const {x: tx, y: ty} = b.aim, dir = Math.sign(tx - b.x);
  let x = b.x, y = b.y;
  while (x !== tx) {
    const nx = Math.abs(tx - x) <= 0.5 ? tx : x + dir * 0.5;
    const ny = stride(state, x, y, nx);
    if (ny === null) return false;
    if (ny === undefined || ny === THROUGH) {
      if (!isStair(state, x, y + 0.5)) return false;
      const top = y, through = ny === THROUGH;          // as walk() and fall() do it
      if (!through) x = nx;
      while (!(through ? isGround(state, x, y + 0.5) : isFloor(state, x, y))) y++;
      y = Math.floor(y + 0.5);
      if (!b.glide && y - top > FATAL) return false;
    } else { x = nx; y = ny; }
    if (isWater(state, x, y - 2)) return false;
  }
  return Math.abs(y - ty) <= STEP;
}

// Null if the tunnel is taken (begun, or the lemming is on its way to the wall); else why not, with nothing changed.
function giveTunnel(state, b) {
  const here = bite(state, b, 'tunnel');
  // R1: ice or stone in its bite here refuses it. Not yet on a stair: there its height here is not the height it will
  // have at the wall its way leads to (down to the floor, or up to snow above an icy foot), so that wall is asked first.
  if (here === 'hard' && !isStair(state, b.x, b.y + 0.5)) return 'hard';
  // R3: a tunnel is taken only where it gets going, here or at the wall it walks on to
  if (here === 'cut' && atHand(state, b) && getsIn(state, b, b.x, b.y)) { startTunnel(b, 'tunnel'); return null; }
  const wall = wallAhead(state, b);
  if (wall) {
    const place = wall.sill ? sillTo(state, wall.x, wall.y, b.dir) : wall;      // where the tunnel itself will begin
    const there = bite(state, b, 'tunnel', place.x, place.y);
    if (there === 'hard') return 'hard';
    if (there === 'cut' && getsIn(state, b, place.x, place.y, wall.sill ? wallColumn(place, b.dir) : undefined)) {
      if (wall.sill) b.aim = {x: wall.x, y: wall.y, dir: b.dir, baked: false, job: 'tunnel', sill: true};
      else if (wall.x === b.x) startTunnel(b, 'tunnel');
      else b.aim = {x: wall.x, y: wall.y, dir: b.dir, baked: false, job: 'tunnel'};
      return null;
    }
  }
  if (here === 'hard') return 'hard';                        // on a stair, and no wall to be had by walking on
  if (here === 'stair') return 'nothing';                    // R1: stair pieces alone, and no wall to walk on to
  // given right at the side of the level, facing out of it
  if (here === 'edge' && (b.x - state.level.size.w / 2) * b.dir > 0) return 'edge';
  return 'noWall';
}



// Null if the dig is taken (begun, or the lemming is on its way to the spot); else why not, with nothing changed.
function giveDig(state, b) {
  const {shaft} = state.level;
  // close enough to the shaft the picture knows: walk to it and use it. The window may reach further to one side.
  if (shaft && b.y > shaft.fromY && b.y < shaft.toY) {
    const d = b.x - shaft.x;
    if (d < shaft.snap && (shaft.snapLeft === undefined ? d > -shaft.snap : d >= -shaft.snapLeft)) {
      if (d === 0) {
        if (bite(state, b, 'dig') === 'stair') return 'nothing';
        startDig(b, true); return null;
      }
      const y = walkTo(state, b, shaft.x, true);
      if (y !== null) { b.aim = {x: shaft.x, y, dir: b.dir, baked: true, job: 'dig'}; return null; }
      const no = whyNoBite(state, b, 'dig');
      if (!no) startDig(b, false);
      return no;
    }
  }
  const spot = clearSpot(state, b);
  if (spot) { b.aim = {...spot, dir: b.dir, baked: false, job: 'dig'}; return null; }
  const no = whyNoBite(state, b, 'dig');
  if (!no) startDig(b, false);
  return no;
}

// Give lemming `b` a job. Returns false, and changes nothing but state.refusal, if it cannot take it.
// A dig, a tunnel or a build may first walk: the lemming stays in state 'walk', with b.aim = {x, y, dir, baked, job} until it
// gets there (y: the height it expects to be at there). A drop that a stair causes on the way is part of that walk (R3).
// The armed job (state.job) stays armed while any of it are left.
export function give(state, b, job) {
  const no = whyNot(state, b, job);
  if (no) return refuse(state, no);
  if (job === 'glide') {
    b.glide = true;
  } else if (job === 'guard') {
    if (b.x < GUARD_EDGE || b.x > state.level.size.w - GUARD_EDGE) return refuse(state, 'edge');      // G6: never out of the picture
    b.state = 'guard'; b.sent = null;      // sent: the way it last turned a walker
  } else if (job === 'dig') {
    const why = giveDig(state, b);
    if (why) return refuse(state, why);
  } else if (job === 'tunnel') {
    const why = giveTunnel(state, b);
    if (why) return refuse(state, why);
  } else if (job === 'slant') {
    const why = whyNoBite(state, b, job);
    if (why) return refuse(state, why);
    startTunnel(b, job);
  } else {
    const why = giveBuild(state, b);
    if (why) return refuse(state, why);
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
  if (b.aim) dropAim(state, b);                  // a job it never began goes back; the line below is the one that stays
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
  // on, up a ledge or a stair step, or down
  const ny = stride(state, b.x, b.y, nx);
  if (ny === null) { bump(state, b); return; }
  // R3: a drop takes a pending job with it, unless a stair causes the drop and the lemming still comes to its place
  if (b.aim && (ny === undefined || ny === THROUGH) && !(isStair(state, b.x, b.y + 0.5) && stillReaches(state, b))) dropAim(state, b);
  if (ny === THROUGH) {                                   // R2: it drops from where it stands, past every stair piece
    b.state = 'fall'; b.fall = 0; b.gliding = false; b.through = true;
    return;
  }
  b.x = nx;
  if (ny === undefined) { b.state = 'fall'; b.fall = 0; b.gliding = false; }
  else b.y = ny;
  if (isWater(state, b.x, b.y - 2)) { die(state, b, 'water'); return; }          // the dead are never counted home
  if (Math.abs(b.x - door.x) < 4 && Math.abs(b.y - door.y) < 12) {
    if (b.aim) dropAim(state, b);
    b.state = 'exit'; b.t = 0;
    state.stuck = false;
    b.wave = state.home + state.lems.filter((o) => o.alive && o.state === 'exit').length === need - 1 ? 0.85 : 0;
  } else if (b.aim && b.state === 'walk' && b.x === b.aim.x) begin(state, b, true);
}

function fall(state, b, dt) {
  if (b.glide && b.fall > 14) b.gliding = true;
  let dy = (b.gliding ? GLIDE : FALL) * dt;
  while (dy > 0) {
    const s = Math.min(1, dy);
    if (b.through ? isGround(state, b.x, b.y + 0.5) : isFloor(state, b.x, b.y)) {
      b.y = Math.floor(b.y + 0.5);
      b.through = false;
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
  const job = b.state;
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? REFUSAL.edge : REFUSAL.hard);
  state.emit('digStopped', {lem: b, why});
  jobOver(state, b, job);                  // the given-back line is the one that stays
}

// R1, R3: a Dig, Tunnel or Slant is over. One that took no ground at all was spent for nothing: it is given back, and the line says so.
function jobOver(state, b, job) {
  b.held = null;                                  // pieces it never took ground after are left standing
  if (b.bit) return;
  b.bit = true;                                   // once
  state.counts[job]++;
  say(state, 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.');
}

function dig(state, b, dt) {
  const y1 = b.y + DIG * dt;
  const hw = b.baked ? state.level.shaft.halfWidth : 6.5;
  if (endsAtStair(state, b, b.x - hw, b.y, b.x + hw, y1 + 1)) return;
  const why = cut(state, b, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why) { stopDigging(state, b, why); return; }
  b.y = y1;
  state.emit('digging', {lem: b, dt});
  if (!isSolid(state, b.x, b.y + 2.5) && !isSolid(state, b.x, b.y + 5.5)) {          // through into open air
    const d = roofLeft(state, b.x - hw, b.x + hw, b.y, 16);
    if (d > 0) cut(state, b, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked, true);
    breakThrough(state, b);
  }
}

function breakThrough(state, b) {
  if (b.baked) state.emit('shaftThrough', {y: b.y});
  b.state = 'fall'; b.fall = 0; b.gliding = false;
  jobOver(state, b, 'dig');
}

// R1: a dig already under way that comes to stair pieces, with no ground in them or close behind, ends there and they
// stay: stopped as at ice or the level's edge if that is what lies behind, else out into the open. One that has taken no
// ground yet (pieces laid across it before its first bite) is given back. True if it ended.
function endsAtStair(state, b, x0, y0, x1, y1) {
  if (inBox(state, x0, y0, x1, y1) !== 'stair') return false;
  const found = bite(state, b, b.state);
  if (found === 'cut') return false;
  const job = b.state, why = found === 'hard' || found === 'edge' ? found : null;
  if (why) stopDigging(state, b, why);
  else if (job === 'dig') breakThrough(state, b);
  else {
    b.y = Math.floor(b.y);
    b.state = isSolid(state, b.x, b.y + STEP + 1) ? 'walk' : 'fall';
    b.fall = 0; b.gliding = false;
  }
  jobOver(state, b, job);
  return true;
}

// R4. The floor under (x, y), if it is a crust with open space below: a step thick (one row over, for rounding) or
// less. Returns how far below y it reaches, else 0. The feet of a slant are a fraction of a row above the floor, so the
// first row may be air already.
function crust(state, x, y) {
  let top = 0;
  while (top < 2 && !isSolid(state, x, y + top + 0.5)) top++;
  let k = top;
  while (k - top <= STEP + 1 && isGround(state, x, y + k + 0.5)) k++;
  return k > top && k - top <= STEP + 1 ? k : 0;
}

// Take away the thin floor under a slant at (x, y), column by column. True if the column it stands on went.
function breakCrust(state, b, x, y) {
  let broke = false;
  for (let i = Math.floor(x - 6.5); i <= Math.floor(x + 6.5); i++) {
    const k = crust(state, i + 0.5, y);
    if (k && !cut(state, b, i, y, i, y + k - 0.01, false, true) && i === Math.floor(x)) broke = true;
  }
  return broke;
}

function tunnel(state, b, dt) {
  const adv = 9 * dt, nx = b.x + b.dir * adv, ny = b.y + (b.state === 'slant' ? adv : 0), fx = nx + b.dir * 7;
  if (endsAtStair(state, b, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01)) return;
  const why = cut(state, b, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);
  if (why) { stopDigging(state, b, why); return; }
  b.x = nx; b.y = ny;
  state.emit('tunnelling', {lem: b, fx, dt});
  let open = true;
  for (let k = 8; k <= 16; k += 4)
    if (isSolid(state, b.x + b.dir * k, b.y - 8 + (b.state === 'slant' ? k : 0))) open = false;
  if ((open && b.t > 1) || !(b.state === 'tunnel' ? floored(state, b.x, b.y) : isSolid(state, b.x, b.y + STEP + 1))) {
    const job = b.state;
    if (open) {
      for (let k = 0; k <= 12; k += 3) {
        const sx = b.x + b.dir * k, sy = b.y + (b.state === 'slant' ? k : 0);
        cut(state, b, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01, false, true);
      }
    }
    b.y = Math.floor(b.y);
    let through = false;
    if (b.state === 'slant') {                 // R4: it never stops on a thin crust
      if (crust(state, b.x, b.y)) through = breakCrust(state, b, b.x, b.y);
      for (let d = 1; open && d <= 19; d++) {      // nor leaves one along the last of the slope (carved in threes, above)
        const x = b.x + b.dir * d, y = b.y + Math.min(d - d % 3, 12), k = crust(state, x, y);
        if (k) cut(state, b, Math.floor(x), y, Math.floor(x), y + k - 0.01, false, true);
      }
    }
    b.state = !through && isSolid(state, b.x, b.y + STEP + 1) ? 'walk' : 'fall';
    b.fall = 0; b.gliding = false;
    jobOver(state, b, job);
  }
}

// Does ground stand anywhere between the builder and its place on a piece laid at (x0, top)? It is moved there in one go,
// so every column on the way counts, its new place among them: a thin wall stops it as a thick one does. What is low
// enough to step over does not. Short of the piece it has not risen yet, so its head is a step of the stair lower there.
function wayBlocked(state, b, x0, top) {
  const last = Math.floor(x0 + b.dir * 8);
  for (let i = Math.floor(b.x) + b.dir; (last - i) * b.dir >= 0; i += b.dir) {
    const head = (i + 0.5 - x0) * b.dir < 0 ? 17 - STAIR.rise : 17;
    for (let k = STEP - STAIR.rise + 1; k <= head; k++) if (isGround(state, i + 0.5, top - k + 0.5)) return true;
  }
  return false;
}

// The builder's next piece, and why it cannot be laid ('ground' or 'edge'), or null if it can.
function nextPiece(state, b) {
  const x0 = b.sx + b.dir * b.q * STAIR.run, top = b.sy - b.q * STAIR.rise - STAIR.th;
  // ground stops a builder; another stair does not, it is no wall to anyone (R2)
  // and it stops before a piece that would leave no room to stand on it, looked at along the whole piece
  let why = null;
  if (isGround(state, x0 + b.dir * 9, top - 3) || isGround(state, x0 + b.dir * 9, top - 18) || wayBlocked(state, b, x0, top) ||
      noHeadroom(state, x0, b.dir * STAIR.len, top)) why = 'ground';
  else if (b.dir < 0 && x0 - 8 < 0) why = 'edge';          // the left side has no wall
  return {x0, top, why};
}

function build(state, b) {
  if (b.t < STEP_TIME) return;
  b.t = 0;
  const {x0, top, why} = nextPiece(state, b);
  if (why) { b.state = 'walk'; if (why === 'edge') say(state, REFUSAL.edge); return; }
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

function stepLem(state, b, dt) {
  b.t += dt;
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
    glide: false, gliding: false, through: false, alive: true, lane: (state.spawned * 0.37) % 1,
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

// A level ends only when every lemming has come out and none is left out: won if `need` are home, otherwise lost.
// Reaching `need` does not end it, and neither does losing the chance of it (state.hopeless): the player may still bring
// home whoever is left (a guard counts, it can be released). R5.
function checkEnd(state) {
  const {total, need} = state.level;
  if (!state.passed && state.home >= need) {
    state.passed = true;
    state.emit('passed', {});
  }
  const out = state.lems.filter((b) => b.alive).length, can = state.home + out + (total - state.spawned);
  if (!state.hopeless && can < need) {
    state.hopeless = true;
    state.hopelessReason = 'Too many lost. ' + need + ' needed, only ' + can + ' left.';
    state.emit('hopeless', {});
  }
  if (state.spawned >= total && out === 0)
    // R5: a lost level's reason gives the count as it ended, not what could still have got home when hope went
    end(state, !state.passed ? 'Too many lost. ' + need + ' needed, only ' + state.home + ' home.' : state.home === total ? 'Every one is home.' : state.home + ' home, ' + state.lost + ' lost.');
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
    while (!(b.through ? isGround(state, x, y + 0.5) : isFloor(state, x, y))) y++;
    if (!b.glide && b.fall + y - b.y > FATAL) return false;
    y = Math.floor(y + 0.5);
  }
  // in half units, about a walker's own stride: a whole unit can step over an edge that the walker cannot get past
  for (let n = 0; n < DOOR_LOOK * 2; n++) {
    if (Math.abs(x - door.x) < 4 && Math.abs(y - door.y) < 12) return true;
    const k = groundKey(x, y);
    if (!state.seen.has(k) && !state.seen.has(k - 1000) && !state.seen.has(k + 1000)) return true;
    const nx = x + dir * 0.5;
    const turn = (nx < backLimit && dir < 0) || blockedBy(state, b, x, y, nx, dir) !== null;
    const ny = turn ? null : stride(state, x, y, nx);
    if (ny === null) { dir = -dir; continue; }
    if (ny === THROUGH) { while (!isGround(state, x, y + 0.5)) y++; continue; }      // safe: see underStair()
    x = nx;
    if (ny !== undefined) y = ny;
    else {
      const top = y;
      while (!isFloor(state, x, y)) y++;
      y = Math.floor(y + 0.5);
      if (!b.glide && y - top > FATAL) return false;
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
