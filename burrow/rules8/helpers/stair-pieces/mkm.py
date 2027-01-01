B='/home/claude/work/out/rules8/t3/critter'
r=open(B+'/engine/rules.js').read()
def sub(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
D="  const why = carve(state, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);\n"
T="  const why = carve(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);\n"
# A: stair pieces alone are left (keep) and the cut goes on through them
a=sub(r,D,"  const why = carve(state, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked, inBox(state, b.x - hw, b.y, b.x + hw, y1 + 1) === 'stair');\n")
a=sub(a,T,"  const why = carve(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01, false, inBox(state, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01) === 'stair');\n")
open('rules_keep.js','w').write(a)
# B: held back, and taken in the same carve as the first ground after them
h=sub(r,"export function carve(state, x0, y0, x1, y1, baked, keep) {\n","export function carve(state, x0, y0, x1, y1, baked, keep, held) {\n")
h=sub(h,"  let any = false;\n  for (let j = j0; j <= j1; j++) {\n","""  let any = false, a0 = i0, a1 = i1, c0 = j0, c1 = j1;
  if (held && inBox(state, x0, y0, x1, y1) === 'ground') {
    for (const c of held) {
      if (!solid[c] || !state.grid.stair[c]) continue;
      const i = c % LW, j = (c - i) / LW;
      solid[c] = 0; state.grid.stair[c] = 0; wood[c] = 0; any = true; state.emit('woodCleared', {i, j});
      a0 = Math.min(a0, i); a1 = Math.max(a1, i); c0 = Math.min(c0, j); c1 = Math.max(c1, j);
    }
    held.clear();
  }
  for (let j = j0; j <= j1; j++) {
""")
h=sub(h,"  if (any) state.emit('dug', {i0, j0, i1, j1, baked: !!baked});\n","  if (any) state.emit('dug', {i0: a0, j0: c0, i1: a1, j1: c1, baked: !!baked});\n")
h=sub(h,"// How far the roof still","""function cut(state, b, x0, y0, x1, y1, baked) {
  if (inBox(state, x0, y0, x1, y1) !== 'stair') return carve(state, x0, y0, x1, y1, baked, false, b.held);
  if (x0 >= 2 && x1 <= state.level.size.w - 2) {
    const {w, h} = state.level.size;
    for (let j = Math.max(0, Math.floor(y0)); j <= Math.min(h - 1, Math.floor(y1)); j++)
      for (let i = Math.max(0, Math.floor(x0)); i <= Math.min(w - 1, Math.floor(x1)); i++)
        if (state.grid.stair[j * w + i]) (b.held ||= new Set()).add(j * w + i);
  }
  return carve(state, x0, y0, x1, y1, baked, true);
}

// How far the roof still""")
h=sub(h,D,"  const why = cut(state, b, b.x - hw, b.y, b.x + hw, y1 + 1, b.baked);\n")
h=sub(h,T,"  const why = cut(state, b, Math.min(nx, fx), ny - 21, Math.max(nx, fx), ny - 0.01);\n")
h=sub(h,"  b.state = 'dig'; b.t = 0;","  b.held = null; b.state = 'dig'; b.t = 0;")
h=sub(h,"function startTunnel(b, job) { b.state = job;","function startTunnel(b, job) { b.held = null; b.state = job;")
open('rules_held.js','w').write(h)
f=open(B+'/tests/fuzz_rules.mjs').read()
f=f.replace("new URL('../levels/' + name + '/', import.meta.url)","new URL('file://"+B+"/levels/' + name + '/')")
for n,p in (('base',B+'/engine/rules.js'),('keep','./rules_keep.js'),('held','./rules_held.js')):
    g=f.replace("'../engine/rules.js'","'"+p+"'")
    i=g.index("let bad = 0;")
    g=g[:i]+"""const lv = await load(opt('level'));
const tot = {won: 0, lost: 0, stuck: 0, crash: 0}, kinds = {};
const from = +opt('from'), to = +opt('to'), lines = [];
for (let s = from; s < to; s++) {
  const r = play(lv, s);
  tot[r.done]++;
  for (const x of r.fails) kinds[x.kind] = (kinds[x.kind] || 0) + 1;
  lines.push(s + ' ' + r.done + ' ' + r.taken + ' ' + (r.fails.map((x) => x.kind).join('|') || '-'));
}
fs.writeFileSync(opt('out'), lines.join('\\n'));
console.log(opt('level'), from, to - 1, JSON.stringify(tot), JSON.stringify(kinds));
"""
    open('batch_%s.mjs'%n,'w').write(g)
