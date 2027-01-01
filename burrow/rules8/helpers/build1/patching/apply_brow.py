p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
a=s.index("// R3: from the end of a stair at (x, y), is there a wall within")
b=s.index("// R3: the last piece across to the wall, level")
s=s[:a]+"""// R3: from the end of a stair at (x, y), is there a wall within a last piece's reach across open air? Returns where the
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

"""+s[b:]
open(p,'w').write(s)
