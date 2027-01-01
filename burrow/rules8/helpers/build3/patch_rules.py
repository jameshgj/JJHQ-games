p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)

# begin(): the tunnel branch
i=s.index("  if (job === 'tunnel') {\n    // R3: at the end of a stair")
j=s.index("  } else if (job === 'build') {\n    if (roomToBuild")
s=s[:i]+"""  if (job === 'tunnel') {
    b.dir = dir;
    // R3: at the end of a stair that stops short of the wall it lays one more piece, level, across to the wall, and walks on to it
    if (arrived && b.aim.sill) {
      const far = sillTo(state, b.x, b.y, dir);
      if (far && bite(state, b, 'tunnel', far.x, far.y) === 'cut' && getsIn(state, b, far.x, far.y, wallColumn(far, dir))) {
        laySill(state, b.x, b.y, dir, far);
        b.aim = {x: far.x, y: far.y, dir, baked: false, job: 'tunnel'};
        return;
      }
    }
    // Come to its place, or stopped short of it: it looks again from where it stands, as if the Tunnel were given here.
    // It may start, or walk on to a wall (a stair laid or lengthened meanwhile may lead it to another place). If there is
    // nothing to be had, the tunnel is not spent. (This cannot go round for ever: a new place is further on, save the end
    // of a stair it already stands on, and from there the piece is laid above or giveTunnel() finds no such place.)
    b.aim = null;
    const why = giveTunnel(state, b);
    if (why) {
      state.counts.tunnel++;
      say(state, why === 'hard' ? REFUSAL.hard : 'It never reached the wall, so the tunnel is given back.');
    }
"""+s[j:]

rep("""// R3: the last piece across to the wall, level""", """// The wall's first column, given the place `far` that sillTo() found in front of it.
const wallColumn = (far, dir) => Math.floor(far.x + dir * 0.5);

// R3: the last piece across to the wall, level""")
rep("const near = Math.floor(far.x + dir * 0.5) - dir;          // the column next to the wall",
    "const near = wallColumn(far, dir) - dir;                   // the column next to the wall")

rep("""// Has a tunneller something under its feet at (x, y)?""", """// Is there ice or stone in this box, which carve() would answer 'hard' for?
function hardIn(state, x0, y0, x1, y1) {
  const {w: LW, h: LH} = state.level.size, {solid, hard, wood} = state.grid;
  for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(LH - 1, Math.floor(y1)); j++)
    for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(LW - 1, Math.floor(x1)); i++)
      if (solid[j * LW + i] && hard[j * LW + i] && !wood[j * LW + i]) return true;
  return false;
}

// R3: would a tunnel begun at (x, y) get going? A dry run of tunnel()'s own walk, in its steps: after its first ground it
// must keep a floor under it for a second's work, or come out into the open, or be stopped by ice, stone or the level's
// edge (those say why), or end at stair pieces with no ground close behind them. One that would lose its floor at once
// with the wall still ahead of it (the wall leans out over open space, or stands on too thin a ledge) would take one bite
// and stop: a sliver, and it is not taken. `w0`: the first column of the wall that a last piece is still to be laid
// across to; short of it, that piece is the floor.
function getsIn(state, b, x, y, w0) {
  const dt = 0.02, dir = b.dir, LW = state.level.size.w;
  let first = 0;                                       // when its box first held ground
  for (let t = dt; t < 8; t += dt) {
    const nx = x + dir * 9 * dt, fx = nx + dir * 7, x0 = Math.min(nx, fx), x1 = Math.max(nx, fx);
    const found = inBox(state, x0, y - 21, x1, y - 0.01);
    if (found === 'stair' && first && bite(state, {...b, state: 'tunnel'}, 'tunnel', x, y) !== 'cut') return true;   // as endsAtStair() would
    if (x0 < 2 || x1 > LW - 2) return first > 0;                          // the edge stops it, as carve() would
    if (found === 'ground') {
      if (hardIn(state, x0, y - 21, x1, y - 0.01)) return first > 0;      // ice or stone stops it
      first ||= t;
    }
    x = nx;
    let open = true;
    for (let k = 8; k <= 16; k += 4) if (isSolid(state, x + dir * k, y - 8)) open = false;
    if (open && t > 1) return first > 0;                                  // out into the open
    const floor = floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0);
    if (!floor) return first > 0 && open;                                 // nothing under it: right only if nothing more stands ahead
    if (first && t - first > 1) return true;
  }
  return false;
}

// Has a tunneller something under its feet at (x, y)?""")

rep("""// a stair piece right under its feet: a stair is a floor (R2). (Until rules 8 a stair did not count, so a tunnel begun on
// top of one took its first bite and stopped.) Plain ground thinner than that over open space is still no floor to a
// tunnel: it stops there, as the levels were made and checked with. (Any ground within that depth,""",
"""// a stair piece right under its feet: a stair is a floor (R2). (Until rules 8 a stair did not count, so a tunnel begun on
// top of one took its first bite and stopped.) Plain ground thinner than that over open space is still no floor to a
// tunnel: it stops there, and one that would stop so at once is not taken (getsIn). (Any ground within that depth,""")

rep("""  if (here === 'cut' && atHand(state, b)) { startTunnel(b, 'tunnel'); return null; }""",
"""  // R3: a tunnel is taken only where it gets going, here or at the wall it walks on to
  if (here === 'cut' && atHand(state, b) && getsIn(state, b, b.x, b.y)) { startTunnel(b, 'tunnel'); return null; }""")
rep("""    if (there === 'cut') {
      if (wall.sill)""", """    if (there === 'cut' && getsIn(state, b, place.x, place.y, wall.sill ? wallColumn(place, b.dir) : undefined)) {
      if (wall.sill)""")
open(p,'w').write(s)

p='/home/claude/work/critter/tests/fuzz_rules.mjs'
s=open(p).read()
open('/tmp/claude-0/-home-claude-jjhq-games/863092f5-27a8-53a1-923d-95d2a0a324a7/scratchpad/fz','w').write(s)
