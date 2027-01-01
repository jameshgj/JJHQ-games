# My own breaks of the rules, one copy of the game each, under opus/broke/<name>
import shutil, pathlib
src = pathlib.Path('/home/claude/work/out/rules8/game_after'); out = pathlib.Path('/home/claude/work/out/rules8/opus/broke')
def make(name, *subs):
    d = out / name
    for f in ('engine', 'tests', 'levels'): shutil.copytree(src / f, d / f, dirs_exist_ok=True)
    shutil.copy(src / 'package.json', d / 'package.json')
    r = (src / 'engine/rules.js').read_text()
    for old, new in subs:
        assert r.count(old) == 1, (name, r.count(old), old[:80]); r = r.replace(old, new)
    (d / 'engine/rules.js').write_text(r)
# 1 a job that took only its first bite of ground comes back (took ground, yet back)
make('firstbite', ("  if (!why && ground) b.bit = true;\n", "  if (!why && ground) { if (b.n0 === undefined) b.n0 = 0; if (b.t > 0.06) b.bit = true; }\n"))
# 2 a job that took nothing comes back twice
make('twice', ("  if (b.bit) return;\n  state.counts[job]++;", "  if (b.bit) return;\n  state.counts[job] += 2;"))
# 3 a neighbour's ground counts as one's own: nothing taken, not given back
make('neighbour', ("  if (!why && ground) b.bit = true;\n", "  if (!why && ground) for (const o of state.lems) if (Math.abs(o.x - b.x) < 40 && Math.abs(o.y - b.y) < 24) o.bit = true;\n"))
# 4 the old probe for a floor, for tunnels too: a tunnel on a stair or a thin floor ends after a step
make('oldprobe', ("  if (job === 'slant') return isSolid(state, x, y + STEP + 1);\n", "  return isSolid(state, x, y + STEP + 1);\n"))
# 5 a tunnel gives up after three seconds of work
make('threesec', ("  if ((open && b.t > 1) || !floored(state, b.state, b.x, b.y)) {\n", "  if ((open && b.t > 1) || (b.state === 'tunnel' && b.t > 3) || !floored(state, b.state, b.x, b.y)) {\n"))
# 6 a slant gives up after a second and a half
make('slantshort', ("  if ((open && b.t > 1) || !floored(state, b.state, b.x, b.y)) {\n", "  if ((open && b.t > 1) || (b.state === 'slant' && b.t > 1.5) || !floored(state, b.state, b.x, b.y)) {\n"))
# 7 a dig gives up after a second and a half
make('digshort', ("  b.y = y1;\n  state.emit('digging', {lem: b, dt});\n", "  b.y = y1;\n  state.emit('digging', {lem: b, dt});\n  if (b.t > 1.5) { b.state = 'walk'; b.y = Math.floor(b.y); return; }\n"))
# 8 a stair begun at the brink reaches back one column too few
make('onecolumn', ("Math.max(0, (near - from) * b.dir - 1)", "Math.max(0, (near - from) * b.dir - 2)"))
# 9 a stair to the left never reaches back
make('leftgap', ("  const back = b.q === 0 && !b.baked ? reachBack(state, b, x0, top) : 0;", "  const back = b.q === 0 && !b.baked && b.dir > 0 ? reachBack(state, b, x0, top) : 0;"))
# 10 cracks over 6 wide are not bridged: the Tunnel is refused
make('crack6', ("  for (let i = Math.floor(x); empty <= STAIR.len; i += dir) {", "  for (let i = Math.floor(x); empty <= 6; i += dir) {"))
# 11 no twig is laid across the crack
make('notwig', ("    addStep(state, from, b.y, crack.last - from, STAIR.th, false, 0);\n", ""))
# 12 the twig ends one column short of the wall
make('shorttwig', ("    addStep(state, from, b.y, crack.last - from, STAIR.th, false, 0);\n", "    if (crack.last !== crack.first) addStep(state, from, b.y, crack.last - b.dir - from, STAIR.th, false, 0);\n"))
# 13 the twig reaches three columns on to the wall's own ground
make('longtwig', ("    addStep(state, from, b.y, crack.last - from, STAIR.th, false, 0);\n", "    addStep(state, from, b.y, crack.last + 3 * b.dir - from, STAIR.th, false, 0);\n"))
# 14 a dig that comes to stair pieces alone cuts them
make('digstairs', ("  if (endsAtStair(state, b, b.x - hw, b.y, b.x + hw, y1 + 1)) return;\n", ""))
# 15 a tunneller that never reached its wall keeps the job spent
make('neverback', ("      state.counts.tunnel++;\n", ""))
# 16 a Build that lays nothing stays spent
make('buildspent', ("    if (b.q === 0) { state.counts.build++; say(state, 'It never reached the spot, so the build is given back.'); }", "    if (b.q === 0) say(state, 'It never reached the spot, so the build is given back.');"))
# 17 on a stair the tunnel starts where the lemming is tapped, twig and all (no walk to the wall)
make('startshere', ("  if (onStair && startsHere() && (there !== 'cut' || thereAlready(state, b, wall))) { boreFrom(state, b); return null; }", "  if (onStair && here === 'cut') { boreFrom(state, b); return null; }"))
# 18 on a stair every Tunnel is refused
make('allrefused', ("  const wall = wallAhead(state, b), there = wall && tunnelBite(state, b, wall.x, wall.y);", "  const wall = onStair ? null : wallAhead(state, b), there = wall && tunnelBite(state, b, wall.x, wall.y);"))
# 19 on a stair a Tunnel is taken where there is no wall (it lays a full twig into the air and goes)
make('airtwig', ("    first ??= i;\n    last = i;\n    empty++;\n  }\n  return null;", "    first ??= i;\n    last = i;\n    empty++;\n  }\n  return first === undefined ? null : {wall: last + dir, first, last};"))
# 20 a tunneller reaches only 3 under its feet for a floor: ends at a drop of 4 with the wall still there
make('floor3', ("  for (let k = 0; k <= STEP + 1; k++) if (isSolid(state, x, y + k)) return true;\n", "  for (let k = 0; k <= 3; k++) if (isSolid(state, x, y + k)) return true;\n"))
print(len(list(out.iterdir())), 'copies')
