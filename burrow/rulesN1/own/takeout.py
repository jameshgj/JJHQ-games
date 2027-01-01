# Take change A, or change B, out of the joined rules, to see which checks of rules_fair guard it.
# Usage: python3 -I takeout.py <game tree to copy> <folder for the copies>      then: node <copy>/tests/rules_fair.mjs
import shutil, sys, os
T, O = sys.argv[1:3]
src = open(T + '/engine/rules.js', encoding='utf-8').read()
def sub(s, a, b, n):
    assert s.count(a) == n, (a, s.count(a)); return s.replace(a, b)
A = sub(src, "length === need ? 0.85", "length === need - 1 ? 0.85", 1)
B = sub(src, "hard[c] && !stair[c]", "hard[c] && !wood[c]", 2)
B = sub(B, "hard[j * LW + i] && !stair[j * LW + i]", "hard[j * LW + i] && !wood[j * LW + i]", 1)
B = sub(B, "{solid, hard, stair} = state.grid", "{solid, hard, wood, stair} = state.grid", 2)
for n, s in (('noA', A), ('noB', B)):
    shutil.rmtree(O + '/' + n, ignore_errors=True); shutil.copytree(T, O + '/' + n, ignore=shutil.ignore_patterns('assets'))
    open(O + '/' + n + '/engine/rules.js', 'w', encoding='utf-8').write(s)
