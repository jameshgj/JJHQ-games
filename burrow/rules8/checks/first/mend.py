import shutil
src='/home/claude/work/out/rules8/snap2/critter/';d='/home/claude/work/out/rules8/check/mend'
shutil.rmtree(d,ignore_errors=True);shutil.copytree(src,d);t=open(src+'engine/rules.js').read()
def r(a,c,n=1):
  global t
  assert t.count(a)==n,(a,t.count(a));t=t.replace(a,c)
r("function floored(state, x, y) {\n","function floored(state, x, y, fromStair) {\n  if (fromStair) for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k + 0.5)) return true;\n")
r("  let twigs = 0;                            // when","  const fromStair = b.state === 'tunnel' ? b.fromStair : isStair(state, x, y + 0.5);\n  let twigs = 0;                            // when")
r("floored(state, x, y) : isSolid(state, x, y + STEP + 1))) break;","floored(state, x, y, fromStair) : isSolid(state, x, y + STEP + 1))) break;")
r("floored(state, b.x, b.y)","floored(state, b.x, b.y, b.fromStair)")
r("function startTunnel(b, job) { ","function startTunnel(b, job, fromStair = false) { b.fromStair = fromStair; ")
r("startTunnel(b, 'tunnel')","startTunnel(b, 'tunnel', isStair(state, b.x, b.y + 0.5))",3)
# blocked on the way to a stair's end: give back
r("    } else {\n      b.aim = null;\n      b.dir = dir;\n      found = bite(state, b, 'tunnel');","    } else {\n      const cut0 = b.aim.sill;\n      b.aim = null;\n      b.dir = dir;\n      found = cut0 ? 'none' : bite(state, b, 'tunnel');")
open(d+'/engine/rules.js','w').write(t)
