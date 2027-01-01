# Rules 8, comparison: a copy of rules.js that counts, inside the engine, what every Dig, Tunnel or Slant took and
# whether it was given back. A probe, not part of the rules: it changes no behaviour (the rules' own checks still pass on
# the copy), it only writes lines to stderr.
#
# usage: python3 oracle_patch.py <rules.js> <rules_traced.js>
# Then put the traced file in place of engine/rules.js in a COPY of the game and run anything there, e.g.
#   node tests/fuzz_rules.mjs --level two-ways-down --seed 17 --games 1000 2> oracle.txt
#   sed 's/: .*//' oracle.txt | sed 's/TOOK [0-9]*/TOOK n/' | sort | uniq -c
# Lines written at the end of every job, by the turn in which the lemming left the state dig, tunnel or slant:
#   ORACLE SPENT FOR NOTHING: ...            the job took no ground cell and its count did not come back
#   ORACLE GIVEN BACK THOUGH IT TOOK n: ...  the count came back though ground went
#   ORACLE given back, took nothing: ...     right
#   ORACLE spent, took under 190 | 190 or more
# "Took" is ground cells (solid and not a stair piece laid on air) removed by carve() while that lemming's own turn ran.
# "Given back" is the job's count one higher at the end of that turn than at its start.
# With TRACE_LEM=<id> in the environment it also writes every carve (whose turn, how many ground and stair cells, the
# box) and every change of state or aim of that one lemming: for following one game played with --replay.
#
# It needs carve(), stepLem() and give() to read as they do in this morning's rules, in the rules on `studio` (724ef67)
# and in job R8b's (0cf4507): tried on those three. It stops with an error if a piece of text it looks for is not there
# exactly once; it does so on job R8's own rules, whose carve() is written differently.
import sys

src, out = sys.argv[1], sys.argv[2]
s = open(src).read()


def rep(a, b):
    global s
    assert s.count(a) == 1, ('not found exactly once:', a, s.count(a))
    s = s.replace(a, b)


rep("""  let any = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!solid[c] || (keep && state.grid.stair[c])) continue;
      solid[c] = 0;""",
    """  let any = false, __g = 0, __s = 0;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!solid[c] || (keep && state.grid.stair[c])) continue;
      if (state.grid.stair[c]) __s++; else { __g++; if (state.__lem) state.__lem.__ground = (state.__lem.__ground || 0) + 1; }
      solid[c] = 0;""")
rep("""  if (any) state.emit('dug', {i0, j0, i1, j1, baked: !!baked});
  return null;
}""",
    """  if (any) state.emit('dug', {i0, j0, i1, j1, baked: !!baked});
  if (process.env.TRACE_LEM !== undefined && (__g || __s)) console.error('CARVE t ' + state.time.toFixed(3) + ' by ' + state.__cur + ' ground ' + __g + ' stair ' + __s + ' box i ' + i0 + '..' + i1 + ' j ' + j0 + '..' + j1 + (keep ? ' keep' : ''));
  return null;
}""")
rep("""function stepLem(state, b, dt) {
  b.t += dt;""",
    """const __CUTS = ['dig', 'tunnel', 'slant'];
// ORACLE (a probe, not part of the rules): what did each Dig, Tunnel or Slant take, by the engine's own count, and was it given back?
function stepLem(state, b, dt) {
  const job = b.state, cutting = __CUTS.includes(job), c0 = cutting ? state.counts[job] : 0;
  if (cutting && !b.__on) { b.__on = true; b.__ground = 0; }
  state.__lem = b;
  stepLem0(state, b, dt);
  state.__lem = null;
  if (cutting && b.state !== job) {
    b.__on = false;
    const back = state.counts[job] === c0 + 1;
    const where = job + ' lemming ' + b.id + ' t ' + state.time.toFixed(2) + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1) + ' now ' + b.state + ' say: ' + state.say;
    if (!b.__ground && !back) console.error('ORACLE SPENT FOR NOTHING: ' + where);
    else if (b.__ground && back) console.error('ORACLE GIVEN BACK THOUGH IT TOOK ' + b.__ground + ': ' + where);
    else if (!b.__ground && back) console.error('ORACLE given back, took nothing: ' + where);
    else console.error('ORACLE spent, took ' + (b.__ground < 190 ? 'under 190' : '190 or more'));
  }
}
function stepLem0(state, b, dt) {
  state.__cur = b.id;
  if (process.env.TRACE_LEM !== undefined && String(b.id) === process.env.TRACE_LEM && (b.state !== b.__was || JSON.stringify(b.aim) !== b.__aim)) {
    console.error('STATE t ' + state.time.toFixed(3) + ' lem ' + b.id + ' ' + b.__was + ' -> ' + b.state + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1) + ' dir ' + b.dir + ' aim ' + JSON.stringify(b.aim) + ' bit ' + b.bit + ' counts ' + JSON.stringify(state.counts));
    b.__was = b.state; b.__aim = JSON.stringify(b.aim);
  }
  b.t += dt;""")
rep("export function give(state, b, job) {\n",
    "export function give(state, b, job) {\n"
    "  state.__cur = 'give to ' + (b ? b.id : 'nobody');\n"
    "  if (b && process.env.TRACE_LEM !== undefined && String(b.id) === process.env.TRACE_LEM) console.error('GIVE t ' + state.time.toFixed(3) + ' lem ' + b.id + ' ' + job + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1) + ' state ' + b.state + ' counts ' + JSON.stringify(state.counts));\n")
open(out, 'w').write(s)
print('written', out)
