p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
rep("""  let first = 0;                                       // when its box first held ground
  for""", """  let first = 0;                                       // when its box first held ground
  const floorAt = (x) => floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0);
  // tunnel() calls it open by one row, 8 up. A block hanging just above that row still turns a walker.
  const lintel = (x) => [8, 12, 16].some((k) => isGround(state, x + dir * k, y - STEP - 1.5));
  for""")
rep("""    if (open && t > 1) return first > 0;                                  // out into the open
    const floor = floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0);
    if (!floor) return first > 0 && open;                                 // nothing under it: right only if nothing more stands ahead
""", """    if (open && t > 1) return first > 0 && (!lintel(x) || floorAt(x + dir * 8));      // it stops here, out in the open
    if (!floorAt(x)) return first > 0 && open && !lintel(x);              // nothing under it: right only if nothing more stands ahead
""")
open(p,'w').write(s)
p='/home/claude/work/critter/tests/fuzz_rules.mjs'
s=open(p).read()
rep("""    if (type === 'stepPlaced') {""", """    // at work, so begun: a job can begin and end within one step, and then it is never seen in that state
    if ((type === 'digging' || type === 'tunnelling') && cutting.has(data.lem)) cutting.get(data.lem).began = true;
    if (type === 'stepPlaced') {""")
open(p,'w').write(s)
