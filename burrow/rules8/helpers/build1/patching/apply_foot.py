p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count,(old,s.count(old))
    s=s.replace(old,new)
a=s.index("// R3: from the end of a stair at (x, y), is there a wall within")
b=s.index("// R3: the last piece across to the wall, level")
s=s[:a]+"""// R3: from the end of a stair at (x, y), is there a wall within a last piece's reach across open air? Returns where the
// lemming would stand to tunnel it, {x, y}, or null. Every column between must be clear from head to feet, with no other
// stair within a step below: a ledge, a lump or another stair in between is not this. Ground below the feet is allowed
// only as the wall's own foot, unbroken up to the wall (a face that is not quite upright: up-and-over's left wall).
function sillTo(state, x, y, dir) {
  let foot = false;
  for (let d = 0.5; d <= SILL + 0.5; d += 0.5) {
    const nx = x + dir * d;
    if (walled(state, nx, y)) return d > 0.5 ? {x: nx - dir * 0.5, y} : null;
    let under = false;
    for (let k = -17; k <= STEP; k++) {
      if (!isSolid(state, nx, y + k + 0.5)) continue;
      if (k < 0 || isStair(state, nx, y + k + 0.5)) return null;
      under = true;
    }
    if (foot && !under) return null;
    foot = under;
  }
  return null;
}

"""+s[b:]
rep("  addStep(state, back, y, near - back, STAIR.th, false, 0);","  addStep(state, back, y, near - back, STAIR.th, false, 0, true);")
rep("""function addStep(state, x0, top, len, th, baked, q) {""","""function addStep(state, x0, top, len, th, baked, q, bare) {""")
rep("""  // where the piece lies over earth, snow, ice or stone, that stays what it was to a walker
  const lay = (c) => { if (!solid[c]) stair[c] = 1; solid[c] = 1; wood[c] = 1; };""","""  // where the piece lies over earth, snow, ice or stone, that stays what it was to a walker
  // (and with `bare`, to everything: the last piece across to a wall leaves the ground under it as it is)
  const lay = (c) => { if (!solid[c]) stair[c] = 1; else if (bare) return; solid[c] = 1; wood[c] = 1; };""")
rep("""// R3: the last piece across to the wall, level with the last one: from the column next to the wall back to the lemming's
// own, and on back only over the piece already there, up to a whole piece's width. It takes nothing cut away with it.""","""// R3: the last piece across to the wall, level with the last one: from the column next to the wall back to the lemming's
// own, and on back only over the piece already there, up to a whole piece's width. It takes nothing cut away with it and
// changes no ground.""")
open(p,'w').write(s)
