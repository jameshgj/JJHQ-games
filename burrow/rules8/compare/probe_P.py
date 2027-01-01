# Rules 8, comparison: what do the rules do when a guard or a builder stands in the way of a lemming that was given a
# Tunnel before a stair and is walking up it to the wall? (This chat's first checker found its second build starting a
# tunnel where the lemming was stopped: 42 cells, a sliver.)
# It takes this branch's tests/rules_fair.mjs, adds one line to its section P that prints the OUTCOME of each of the 20
# made cases (taken or not, spent or not, ground cut, stair cells added, alive), and writes the result as a new test
# file; the checks themselves are left as they are (on other rules they fail for reasons of their own).
#
# usage: python3 probe_P.py <this branch's tests/rules_fair.mjs> <game copy>/tests/probe_P.mjs
#        cd <game copy> && node tests/probe_P.mjs 2>&1 | grep '^PROBE_P'
import sys

src = open(sys.argv[1]).read()
key = "  check(!events && stairCells(s) === was && groundSum(s) === g, what + ': no piece laid, nothing cut (' + events + ' events, ' + (g - groundSum(s)) + ' ground)');\n"
assert src.count(key) == 1
add = key + ("  until(s, () => !b.aim && b.state !== 'tunnel', 30);\n"
             "  console.log('PROBE_P ' + JSON.stringify({who, short, dir, taken: ok, state: b.state, alive: b.alive, x: +b.x.toFixed(1), y: b.y, "
             "tunnelsLeft: s.counts.tunnel, of: n, groundCut: g - groundSum(s), stairAdded: stairCells(s) - was, say: s.say}));\n")
open(sys.argv[2], 'w').write(src.replace(key, add))
print('written', sys.argv[2])
