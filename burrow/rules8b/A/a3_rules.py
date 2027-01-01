p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
# the line and the count, one place
rep("""// A digger or tunneller met something it cannot cut: back to walking, and say why.
function stopDigging(state, b, why) {
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? REFUSAL.edge : REFUSAL.hard);
  state.emit('digStopped', {lem: b, why});
}
""", """// R1, R3: a dig, tunnel or slant that ends having taken no ground (another lemming had it first) was not spent. Where
// ice, stone or the level's edge stopped it, stopDigging() says which and that stays the line.
function untaken(state, b, job, why) {
  if (b.bit) return;
  state.counts[job]++;
  if (!why) say(state, 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.');
}

// carve() for the job of `b`, noting in b.bit that it has had ground: a bite that is refused has taken nothing.
function cut(state, b, x0, y0, x1, y1, baked, keep) {
  const ground = inBox(state, x0, y0, x1, y1) === 'ground';
  const why = carve(state, x0, y0, x1, y1, baked, keep);
  if (!why && ground) b.bit = true;
  return why;
}

// A digger or tunneller met something it cannot cut: back to walking, and say why.
function stopDigging(state, b, why) {
  untaken(state, b, b.state, why);        // before the line, so that the counts beside it are right
  b.state = 'walk';
  b.y = Math.floor(b.y);
  say(state, why === 'edge' ? REFUSAL.edge : REFUSAL.hard);
  state.emit('digStopped', {lem: b, why});
}
""")
rep("""  const why = carve(state, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why) { stopDigging""", """  const why = cut(state, b, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);
  if (why) { stopDigging""")
rep("""    if (d > 0) carve(state, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked, true);
    breakThrough(state, b);
  }""", """    if (d > 0) cut(state, b, b.x - hw, b.y, b.x + hw, b.y + d - 0.01, b.baked, true);
    breakThrough(state, b);
    untaken(state, b, 'dig');
  }""")
rep("""// stay: stopped as at ice or the level's edge if that is what lies behind, else out into the open. One that has taken no
// ground yet (pieces laid across it before its first bite) is given back. True if it ended.""", """// stay: stopped as at ice or the level's edge if that is what lies behind, else out into the open. One that has taken no
// ground (pieces laid across it before its first bite) is given back, as at any end. True if it ended.""")
rep("""  const here = inBox(state, x0, y0, x1, y1);
  if (here === 'ground') b.bit = true;
  if (here !== 'stair') return false;""", """  if (inBox(state, x0, y0, x1, y1) !== 'stair') return false;""")
rep("""    b.fall = 0; b.gliding = false;
  }
  if (!b.bit) {
    state.counts[job]++;
    say(state, 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.');
  }
  return true;""", """    b.fall = 0; b.gliding = false;
  }
  if (!why) untaken(state, b, job);          // stopDigging() has seen to the other
  return true;""")
rep("""// Take away the thin floor under a slant at (x, y), column by column. True if the column it stands on went.
function breakCrust(state, x, y) {""", """// Take away the thin floor under a slant at (x, y), column by column. True if the column it stands on went.
function breakCrust(state, b, x, y) {""")
rep("""    if (k && !carve(state, i, y, i, y + k - 0.01, false, true) && i === Math.floor(x)) broke = true;""",
    """    if (k && !cut(state, b, i, y, i, y + k - 0.01, false, true) && i === Math.floor(x)) broke = true;""")
rep("""  const why = carve(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);
  if (why) { stopDigging""", """  const why = cut(state, b, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);
  if (why) { stopDigging""")
rep("""        carve(state, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01, false, true);""",
    """        cut(state, b, Math.min(sx, sx + b.dir * 7), sy - 21, Math.max(sx, sx + b.dir * 7), sy - 0.01, false, true);""")
rep("""    let through = false;
    if (b.state === 'slant') {""", """    let through = false;
    const job = b.state;
    if (b.state === 'slant') {""")
rep("""through = breakCrust(state, b.x, b.y);""", """through = breakCrust(state, b, b.x, b.y);""")
rep("""        if (k) carve(state, Math.floor(x), y, Math.floor(x), y + k - 0.01, false, true);""",
    """        if (k) cut(state, b, Math.floor(x), y, Math.floor(x), y + k - 0.01, false, true);""")
rep("""    b.state = !through && floored(state, b.state, b.x, b.y) ? 'walk' : 'fall';
    b.fall = 0; b.gliding = false;
  }""", """    b.state = !through && floored(state, b.state, b.x, b.y) ? 'walk' : 'fall';
    b.fall = 0; b.gliding = false;
    untaken(state, b, job);
  }""")
open(p,'w').write(s)
