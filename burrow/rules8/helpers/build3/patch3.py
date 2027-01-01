p='/home/claude/work/critter/engine/rules.js'
s=open(p).read()
def rep(p_,a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep(p,"""  const floorAt = (x) => floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0);""",
"""  // the last piece will be a stair only where it lies on open air (addStep): over ground it changes nothing
  const floorAt = (x) => floored(state, x, y) || (w0 !== undefined && (Math.floor(x) - w0) * dir < 0 && !isSolid(state, x, y + 0.5));""")
rep(p,"`w0`: the first column of the wall that a last piece is still to be laid\n// across to; short of it, that piece is the floor.",
"`w0`: the first column of the wall that a last piece is still to be laid\n// across to; short of it, that piece is the floor where nothing lies there already.")
open(p,'w').write(s)
p='/home/claude/work/critter/tests/rules_fair.mjs'
s=open(p).read()
rep(p,"""// stairs a builder really built, up to a wall that leans out over them""","""// a brim: the wall stands out right under the stair's top, over open space. The last piece lies on it and leaves it
// ground, so it is all the floor there is in those columns: 10 deep is none to a tunnel, 11 is
for (const dir of [1, -1]) for (const [gap, out] of [[3, 1], [8, 1], [8, 3]]) for (const [place, make] of places8) for (const deep of [2, 5, 10, 11]) {
  const t = toWall(dir, gap), {s, top, face} = t, what = 'R8 a brim ' + out + ' out and ' + deep + ' deep, gap ' + gap + ', heading ' + dir + ', given ' + place;
  box(s, 4, top + 11, 316, 100, 0);
  box(s, dir > 0 ? face - out : face, top, dir > 0 ? face : face + out, top + deep, 1);
  if (deep < 11) keeps8(t, make(t), 'noWall', what);
  else bores(t, make(t), what);
}
// stairs a builder really built, up to a wall that leans out over them""")
open(p,'w').write(s)
