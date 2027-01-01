p='/home/claude/work/critter/tests/fuzz_rules.mjs'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)

# ---- the header
rep("""// Slant that was spent removed ground, and none takes stair pieces without ground (R1);""",
    """// Slant that was spent removed ground, one that removed none was given back (R1, R3, told by the counts), and none takes
// stair pieces without ground close behind them (R1, judged at the cut, see ahead);""")

# ---- the look ahead
rep("""async function load(name) {""", """// R1: stair pieces go only with ground close behind them. The stretch a job has before it from where it has just cut: its
// own box carried on for a second's work (a dig 11 down, a tunnel 9 along, a slant 9 both ways), with the step's travel and
// a unit to spare. The test's own look ahead, not the rules' bite(). As [x0, y0, x1, y1] boxes; `under` is what holds up
// the feet of a tunneller or slant digger on the way (a dig's own stretch already goes down).
function ahead(level, job, b, dt) {
  if (job === 'dig') {
    const hw = b.baked ? level.shaft.halfWidth : 6.5, m = 11 * dt + 1;
    return {work: [[b.x - hw, b.y - m, b.x + hw, b.y + 12 + m]], under: []};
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

async function load(name) {""")

# ---- cells removed, charge, excuse
rep("""  // What went in one cut, charged to the one lemming whose cut it was.
  const charge = (b, {ground, twigs}) => {
    const c = b && cutting.get(b);
    if (!c) { if (twigs && !ground) fail('stair pieces went with no job and no ground', ''); return; }
    if (ground) { c.took = true; c.owes = null; } else if (twigs) c.owes ??= state.time;
  };""", """  // What went in one cut, charged to the one lemming whose cut it was. A job that owes ground for pieces it has cut is
  // excused only where ANOTHER lemming has since taken ground from its stretch, or what held it up there: its own cuts
  // never count, so a lemming alone is never excused.
  const charge = (b, {ground, twigs, cells}) => {
    for (const [o, q] of cutting) if (o !== b && b && q.owes != null && !q.robbed)
      q.robbed = cells.some(([i, j, what]) => (what === 1 && inBoxes(q.stretch.work, i, j)) || inBoxes(q.stretch.under, i, j));
    const c = b && cutting.get(b);
    if (!c) { if (twigs && !ground) fail('stair pieces went with no job and no ground', ''); return; }
    if (ground) { c.took = true; c.owes = null; c.robbed = false; } else if (twigs) c.owes ??= state.time;
  };""")

# the named handler: judge at the moment of the cut, and lay down the stretch at the first such cut
rep("""      named = data.lem;
      const c = cutting.get(named);
      if (c) c.began = true;
      if (c && type === 'tunnelling') c.end = {x: named.x, y: named.y, dir: named.dir};     // where it last cut, so far
      if (main) charge(named, main);""", """      named = data.lem;
      const c = cutting.get(named);
      if (c && type === 'tunnelling') c.end = {x: named.x, y: named.y, dir: named.dir};     // where it last cut, so far
      if (main?.twigs && !main.ground) {          // nothing else has moved since that cut
        const stretch = ahead(level, named.state, named, data.dt);
        if (!cuttableIn(state, stretch.work))
          fail('stair pieces went with no ground close behind them', named.state + ' at ' + named.x.toFixed(1) + ',' + named.y.toFixed(1) + ', lemming ' + named.id);
        if (c && c.owes == null) c.stretch = stretch;
      }
      if (main) charge(named, main);""")

# the dug handler keeps which cells went
rep("""      let ground = 0, twigs = 0;
      for""", """      let ground = 0, twigs = 0;
      const cells = [];                          // [i, j, what went: 1 ground, 2 stair piece]
      for""")
rep("""        if (shadow[c] === 2) twigs++; else ground++;""", """        if (shadow[c] === 2) twigs++; else ground++;
        cells.push([i, j, shadow[c]]);""")
rep("""      held.push({box: data, ground, twigs});""", """      held.push({box: data, ground, twigs, cells});""")

# a return is told by the count, so the words are not looked at
rep("""    if (type === 'say' && /given back/.test(state.say))     // under way but with nothing taken yet, then handed back (R1)
      for (const [b, c] of cutting) if (!c.took && !b.aim && b.state !== c.job && state.say.includes('the ' + c.job + ' is')) c.back = true;
""", "")
rep("""Object.assign(cutting.get(data.lem), {began: true, stopped: true});      // begun and over in one step""",
    """cutting.get(data.lem).stopped = true;""")
rep("""cutting.set(b, {job, took: false, began: b.state === job, at:""", """cutting.set(b, {job, took: false, at:""")

# ---- check()
start = s.index("    // R1: a Dig, Tunnel or Slant that is over")
end = s.index("    // R1: a Build that is spent has laid a piece")
s = s[:start] + """    // R1, R3: a Dig, Tunnel or Slant that is over (not merely walking to its spot) took ground and stays spent, or took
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
""" + s[end:]
open(p,'w').write(s)
