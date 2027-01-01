p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep("""// pieces stay: the tidying after a break through takes ground only.
export function carve(state, x0, y0, x1, y1, baked, keep) {""",
"""// pieces stay: the tidying after a break through takes ground only. `held`: cells of stair pieces a job has left standing
// (see cut()); where the box holds ground, those still there go in this same carve, and the set is emptied.
export function carve(state, x0, y0, x1, y1, baked, keep, held) {""")
rep("""  let any = false;
  for (let j = j0; j <= j1; j++) {""", """  let any = false, a0 = i0, a1 = i1, c0 = j0, c1 = j1;       // a0..c1: the box to report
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
  for (let j = j0; j <= j1; j++) {""")
rep("""  if (any) state.emit('dug', {i0, j0, i1, j1, baked: !!baked});""",
"""  if (any) state.emit('dug', {i0: a0, j0: c0, i1: a1, j1: c1, baked: !!baked});""")
rep("""// carve() for lemming b's own job, noting on b whether the job has taken any ground yet (b.bit): stair pieces alone are not ground
function cut(state, b, x0, y0, x1, y1, baked, keep) {
  const ground = inBox(state, x0, y0, x1, y1) === 'ground';
  const why = carve(state, x0, y0, x1, y1, baked, keep);
  if (!why && ground) b.bit = true;
  return why;
}""", """// carve() for lemming b's own job, noting on b whether the job has taken any ground yet (b.bit): stair pieces alone are not ground.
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
}""")
rep("""  b.state = 'dig'; b.t = 0; b.bit = false; b.baked = baked;""", """  b.state = 'dig'; b.t = 0; b.bit = false; b.held = null; b.baked = baked;""")
rep("""function startTunnel(b, job) { b.state = job; b.t = 0; b.bit = false; b.baked""", """function startTunnel(b, job) { b.state = job; b.t = 0; b.bit = false; b.held = null; b.baked""")
rep("""function jobOver(state, b, job) {
  if (b.bit) return;""", """function jobOver(state, b, job) {
  b.held = null;                                  // pieces it never took ground after are left standing
  if (b.bit) return;""")
rep("""// What would a dig, tunnel or slant begun by `b` at (x, y) take away first? 'cut': ground (stair pieces on the way go with
// it). Else""", """// What would a dig, tunnel or slant begun by `b` at (x, y) take away first? 'cut': ground (stair pieces on the way are held
// and go with it, see cut()). Else""")
rep("""      // again with none, so its slightly different steps cannot lose the ground it was taken for, with pieces already cut.""",
"""      // again with none, so its slightly different steps cannot lose the ground it was taken for, and be given back.""")
rep("""    if (arrived && b.aim.sill) {
      b.dir = dir;
      const far = sillTo(state, b.x, b.y, dir);
      if (far && bite(state, b, 'tunnel', far.x, far.y) === 'cut') {
        laySill(state, b.x, b.y, dir, far);
        b.aim = {x: far.x, y: far.y, dir, baked: false, job: 'tunnel'};
        return;
      }
    }
    b.aim = null;
    b.dir = dir;
    const found = bite(state, b, 'tunnel');
    if (found === 'cut') startTunnel(b, 'tunnel');
    else {
      // the wall is not there to be had: nothing could be dug, so the tunnel is not spent
      state.counts.tunnel++;
      say(state, found === 'hard' ? REFUSAL.hard : 'It never reached the wall, so the tunnel is given back.');
    }""", """    let found;
    if (arrived && b.aim.sill) {
      b.dir = dir;
      const far = sillTo(state, b.x, b.y, dir);
      found = far ? bite(state, b, 'tunnel', far.x, far.y) : 'none';
      if (found === 'cut') {
        laySill(state, b.x, b.y, dir, far);
        b.aim = {x: far.x, y: far.y, dir, baked: false, job: 'tunnel'};
        return;
      }
      // no piece to be laid, or no wall to be had at its end: it does not start from the stair's end instead
      b.aim = null;
    } else {
      b.aim = null;
      b.dir = dir;
      found = bite(state, b, 'tunnel');
      if (found === 'cut') { startTunnel(b, 'tunnel'); return; }
    }
    // the wall is not there to be had: nothing could be dug, so the tunnel is not spent
    state.counts.tunnel++;
    say(state, found === 'hard' ? REFUSAL.hard : 'It never reached the wall, so the tunnel is given back.');""")
open(p,'w').write(s)

p='/home/claude/work/critter/tests/fuzz_rules.mjs'
s=open(p).read()
rep("""        // stair rows lying on ground go a moment before it does; longer than that with none is cutting pieces alone""",
"""        // stair rows lying on ground are held and go in the same carve as it does; taken with none for this long is cutting pieces alone""")
open(p,'w').write(s)
