import sys
d, xb, L, S, W, w, wx = sys.argv[1], int(sys.argv[2]), *[int(a) for a in sys.argv[3:8]]
open(d + '/demo.js', 'w').write("""// Build over the pool, guard the drop, tunnel the step, slant under the wide pool, then send the guard home.
// Each entry is used once, on the first living lemming that matches `when`.

const on = (b, y) => b.state === 'walk' && Math.abs(b.y - y) < 8;
const rest = (state) => state.spawned >= state.level.total && state.counts.slant < state.level.jobs.slant &&
  state.lems.every((l) => !l.alive || l.state === 'guard' || l.y > 560);

export default [
  {key: 'build', job: 'build', when: (b) => b.id === 0 && on(b, 360) && b.dir > 0 && b.x >= %d && b.x < %d},
  {key: 'guard', job: 'guard', when: (b) => on(b, 360) && b.dir < 0 && b.x < %d && b.x > %d},
  {key: 'tunnel', job: 'tunnel', when: (b) => (b.id === 0 || b.id === 5) && on(b, 360) && b.dir > 0 && b.x >= %d && b.x < %d},
  {key: 'slant', job: 'slant', when: (b) => on(b, 470) && b.dir < 0 && b.x < 420 && b.x > 400},
  {key: 'release', release: true, when: (b, state) => rest(state)}
];
""" % (xb, xb + 12, S - 14, S - 40, wx - 24, wx - 23))
