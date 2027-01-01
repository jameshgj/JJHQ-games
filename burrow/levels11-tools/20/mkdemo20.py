# writes demo.js from gen20's numbers (geo.json). usage: python3 mkdemo20.py <level folder>
import json, os, sys
g = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geo.json')))
G = type('G', (), g)
head = '''// The scout goes first and far; the hollow holds the band, not a guard; both guards are for the two drops on the way home.
// Each entry is used once, on the first living lemming that matches `when`.

'''
way = ('// the band sets off to the left: `at` and `way` count from the burrow\'s side\nconst at = (b) => 480 - b.x, way = (b) => -b.dir;\n' if g['mirror'] else
       '// `at` and `way` count from the burrow\'s side\nconst at = (b) => b.x, way = (b) => b.dir;\n')
body = f'''const walks = (b, y0, y1) => b.state === 'walk' && !b.aim && b.y > y0 && b.y <= y1;
// the digger is not the one that goes ahead: that one has the glider, or is the first and will get it
const next = (b, state) => !b.glide && b.id > 0 && (state.counts.glide > 0 || state.lems.some((l) => l.glide && l.id < b.id));
const last = (state) => state.spawned >= state.level.total;
// coming back down the rocks: in the scout's room, and in the shaft under the hollow
const scoutRocks = (b) => way(b) < 0 && walks(b, {G.S + 60}, {G.F1}) && at(b) > {G.E1 + 14} && at(b) < {G.X1 - 8};
const shaftRocks = (b) => way(b) < 0 && walks(b, {G.yb}, {G.F2}) && at(b) > {G.E2 + 14} && at(b) < {G.X2 - 8};
const inWell = (l) => l.y > {G.D + 10};
// both stairs stand and the first guard is at its place
const ready = (state) => state.counts.build === 0 && state.counts.guard < 2 && state.lems.every((l) => l.state !== 'build');

export default [
  {{key: 'glide', job: 'glide', when: (b) => b.id === 0 && walks(b, {G.SL - 1}, {G.S}) && at(b) >= {G.p1}}},
  {{key: 'dig', job: 'dig', when: (b, state) => walks(b, {G.S - 4}, {G.S}) && next(b, state) && way(b) > 0 && at(b) >= {G.p0 + 18} && at(b) < {G.p1 - 7}}},
  {{key: 'build', job: 'build', when: (b, state) => (state.counts.build > 1 ? scoutRocks(b) : shaftRocks(b))}},
  {{key: 'tunnel', job: 'tunnel', when: (b) => walks(b, {G.yb - 1}, {G.yb}) && at(b) > {G.B0} && at(b) < {G.B1} && way(b) < 0}},
  {{key: 'build2', job: 'build', when: (b, state) => state.counts.build === 1 && shaftRocks(b)}},
  {{key: 'guard', job: 'guard', when: (b) => walks(b, {G.C - 2}, {G.C}) && way(b) < 0 && at(b) < {G.a1 + 50}}},
  {{key: 'tunnel2', job: 'tunnel', when: (b, state) => last(state) && walks(b, {G.H - 1}, {G.H}) && way(b) > 0 && at(b) > {G.p0 + 1} && at(b) < {G.p0 + 16} && ready(state)}},
  {{key: 'slant', job: 'slant', when: (b) => walks(b, {G.ytop - 1}, {G.C}) && way(b) > 0 && at(b) > {G.K0 + 6} && at(b) < {G.K1}}},
  {{key: 'guard2', job: 'guard', when: (b, state) => walks(b, {G.D - 2}, {G.D}) && way(b) > 0 && at(b) > {G.b0 - 70} && state.lems.every((l) => !l.alive || l === b || l.y !== b.y || way(l) < 0 || at(l) <= at(b))}},
  {{key: 'release', release: true, when: (b, state) => last(state) && b.y < {G.D - 20} && state.lems.every((l) => !l.alive || l === b || l.y > {G.D - 20})}},
  {{key: 'release2', release: true, when: (b, state) => last(state) && state.lems.every((l) => !l.alive || l === b || l.state === 'exit' || inWell(l))}}
];
'''
open(os.path.join(sys.argv[1], 'demo.js'), 'w').write(head + way + body)
