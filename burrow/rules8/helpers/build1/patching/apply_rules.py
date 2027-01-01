p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count,(old,s.count(old))
    s=s.replace(old,new)

rep("export const STAIR = {n: 12, run: 10, rise: 3, len: 14, th: 4.2};\n",
"export const STAIR = {n: 12, run: 10, rise: 3, len: 14, th: 4.2};\nconst SILL = STAIR.run;       // the most a builder leaves between its last piece and a wall it has no headroom to build into (R3)\n")

rep("// How far the roof still reaches down over an opening, looking at most `max` cells.\n",
"""// carve() for lemming b's own job, noting on b whether the job has taken any ground yet (b.bit): stair pieces alone are not ground
function cut(state, b, x0, y0, x1, y1, baked, keep) {
  const ground = inBox(state, x0, y0, x1, y1) === 'ground';
  const why = carve(state, x0, y0, x1, y1, baked, keep);
  if (!why && ground) b.bit = true;
  return why;
}

// How far the roof still reaches down over an opening, looking at most `max` cells.
""")

# floored in bite
rep("""      if ((open && t > 1) || !isSolid(state, x, y + STEP + 1)) break;""",
"""      if ((open && t > 1) || !(job === 'tunnel' ? floored(state, x, y) : isSolid(state, x, y + STEP + 1))) break;""")

# floored, sill
rep("""// Where `b`, walking on as it is, would be turned back by ground: {x, y}. Null if a drop, water, a guard, a builder,
// the way in or the red door comes first.
""","""// Has a tunneller something under its feet at (x, y)? Ground or a stair piece within a step and a row below: a floor is a
// floor however thin, and a stair is one (R2). (Until rules 8 the test was the one cell STEP + 1 below, so a tunnel
// begun on top of a stair, or on ground thinner than that over open space, stopped after its first bite.)
function floored(state, x, y) {
  for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k + 0.5)) return true;
  return false;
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
// feet: a ledge, a lump or another stair in between is not this.
function sillTo(state, x, y, dir) {
  for (let d = 0.5; d <= SILL + 0.5; d += 0.5) {
    const nx = x + dir * d;
    if (walled(state, nx, y)) return d > 0.5 ? {x: nx - dir * 0.5, y} : null;
    for (let k = -17; k <= STEP; k++) if (isSolid(state, nx, y + k + 0.5)) return null;
  }
  return null;
}

// R3: the last piece across to the wall, level with the last one: from the column next to the wall back to the lemming's
// own, and on back only over the piece already there, up to a whole piece's width. It takes nothing cut away with it.
function laySill(state, x, y, dir, far) {
  const near = Math.floor(far.x + dir * 0.5) - dir;          // the column next to the wall
  let back = Math.floor(x);
  while ((near - back) * dir + 1 < STAIR.len + 1 && isStair(state, back - dir + 0.5, y + 0.5)) back -= dir;
  addStep(state, back, y, near - back, STAIR.th, false, 0);
}

// Where `b`, walking on as it is, would be turned back by ground: {x, y}, with `sill` true where it is the end of a
// stair that stops short of the wall. Null if a drop, water, a guard, a builder, the way in or the red door comes first.
""")

rep("""    const ny = stride(state, x, y, nx);
    if (ny === null) return {x, y};
    if (ny === undefined || ny === THROUGH || isWater(state, nx, ny - 2)) return null;
    x = nx; y = ny;""","""    const on = isStair(state, x, y + 0.5);
    // R3: on a stair, ground in the way at its own height is a wall to tunnel, also where a walker would drop through the stair and go on beneath
    if (on && walled(state, nx, y)) return {x, y};
    const ny = stride(state, x, y, nx);
    if (ny === null) return {x, y};
    // the end of a stair that stops short of a wall: the place is the stair's end, and the last piece is laid from there
    if (ny === undefined && on) return sillTo(state, x, y, dir) ? {x, y, sill: true} : null;
    if (ny === undefined || ny === THROUGH || isWater(state, nx, ny - 2)) return null;
    x = nx; y = ny;""")

rep("""  const wall = wallAhead(state, b);
  if (wall) {
    const there = bite(state, b, 'tunnel', wall.x, wall.y);
    if (there === 'hard') return 'hard';
    if (there === 'cut') {
      if (wall.x === b.x) startTunnel(b, 'tunnel');""","""  const wall = wallAhead(state, b);
  if (wall) {
    const place = wall.sill ? sillTo(state, wall.x, wall.y, b.dir) : wall;      // where the tunnel itself will begin
    const there = bite(state, b, 'tunnel', place.x, place.y);
    if (there === 'hard') return 'hard';
    if (there === 'cut') {
      if (wall.sill) b.aim = {x: wall.x, y: wall.y, dir: b.dir, baked: false, job: 'tunnel', sill: true};
      else if (wall.x === b.x) startTunnel(b, 'tunnel');""")

rep("""  if (job === 'tunnel') {
    b.aim = null;
    b.dir = dir;""","""  if (job === 'tunnel') {
    // R3: at the end of a stair that stops short of the wall it lays one more piece, level, across to the wall, and walks on to it
    if (arrived && b.aim.sill) {
      b.dir = dir;
      const far = sillTo(state, b.x, b.y, dir);
      if (far && bite(state, b, 'tunnel', far.x, far.y) === 'cut') {
        laySill(state, b.x, b.y, dir, far);
        b.aim = {x: far.x, y: far.y, dir, baked: false, job: 'tunnel'};
        return;
      }
    }
    b.aim = null;
    b.dir = dir;""")

# stopDigging
rep("""function stopDigging(state, b, why) {
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? REFUSAL.edge : REFUSAL.hard);
  state.emit('digStopped', {lem: b, why});
}""","""function stopDigging(state, b, why) {
  const job = b.state;
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? REFUSAL.edge : REFUSAL.hard);
  state.emit('digStopped', {lem: b, why});
  jobOver(state, b, job);                  // the given-back line is the one that stays
}

// R1, R3: a Dig, Tunnel or Slant is over. One that took no ground at all was spent for nothing: it is given back, and the line says so.
function jobOver(state, b, job) {
  if (b.bit) return;
  b.bit = true;                                   // once
  state.counts[job]++;
  say(state, 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.');
}""")

rep("""  const why = carve(state, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why)""","""  const why = cut(state, b, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why)""")
rep("""    if (d > 0) carve(state, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked, true);""",
"""    if (d > 0) cut(state, b, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked, true);""")
rep("""  b.state = 'fall'; b.fall = 0; b.gliding = false;
}

// R1: a dig already""","""  b.state = 'fall'; b.fall = 0; b.gliding = false;
  jobOver(state, b, 'dig');
}

// R1: a dig already""")
rep("""  const here = inBox(state, x0, y0, x1, y1);
  if (here === 'ground') b.bit = true;
  if (here !== 'stair') return false;""","""  if (inBox(state, x0, y0, x1, y1) !== 'stair') return false;""")
rep("""    b.fall = 0; b.gliding = false;
  }
  if (!b.bit) {
    state.counts[job]++;
    say(state, 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.');
  }
  return true;""","""    b.fall = 0; b.gliding = false;
  }
  jobOver(state, b, job);
  return true;""")

# breakCrust
rep("""function breakCrust(state, x, y) {""","""function breakCrust(state, b, x, y) {""")
rep("""    if (k && !carve(state, i, y, i, y + k - 0.01, false, true) && i === Math.floor(x)) broke = true;""",
"""    if (k && !cut(state, b, i, y, i, y + k - 0.01, false, true) && i === Math.floor(x)) broke = true;""")

# tunnel
rep("""  const why = carve(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);""",
"""  const why = cut(state, b, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);""")
rep("""  if ((open && b.t > 1) || !isSolid(state, b.x, b.y + STEP + 1)) {""",
"""  if ((open && b.t > 1) || !(b.state === 'tunnel' ? floored(state, b.x, b.y) : isSolid(state, b.x, b.y + STEP + 1))) {
    const job = b.state;""")
rep("""        carve(state, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01, false, true);""",
"""        cut(state, b, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01, false, true);""")
rep("""      if (crust(state, b.x, b.y)) through = breakCrust(state, b.x, b.y);""",
"""      if (crust(state, b.x, b.y)) through = breakCrust(state, b, b.x, b.y);""")
rep("""        if (k) carve(state, Math.floor(x), y, Math.floor(x), y + k - 0.01, false, true);""",
"""        if (k) cut(state, b, Math.floor(x), y, Math.floor(x), y + k - 0.01, false, true);""")
rep("""    b.fall = 0; b.gliding = false;
  }
}

// Does ground stand anywhere""","""    b.fall = 0; b.gliding = false;
    jobOver(state, b, job);
  }
}

// Does ground stand anywhere""")
open(p,'w').write(s)
