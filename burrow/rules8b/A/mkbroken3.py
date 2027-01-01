# A/b3_*/ : copies of the game as it is now, each with one rule broken on purpose
import shutil, pathlib
A = pathlib.Path('/home/claude/work/out/rules8/A'); src = pathlib.Path('/home/claude/work/critter')
def make(name, old, new):
    d = A / name
    for f in ('engine', 'tests', 'levels'): shutil.copytree(src / f, d / f, dirs_exist_ok=True)
    shutil.copy(src / 'package.json', d / 'package.json')
    r = (d / 'engine/rules.js').read_text(); assert r.count(old) == 1, (name, old)
    (d / 'engine/rules.js').write_text(r.replace(old, new))
make('b3_alone', "function endsAtStair(state, b, x0, y0, x1, y1) {\n", "function endsAtStair(state, b, x0, y0, x1, y1) {\n  return false;\n")
make('b3_late', "!(twigs && t - twigs > 1)", "!(twigs && t - twigs > 2.5)")      # pieces cut with ground two seconds away
make('b3_keep', "function untaken(state, b, job, why) {\n", "function untaken(state, b, job, why) {\n  return;\n")   # never given back
make('b3_back', "  if (b.bit) return;\n", "")                                    # given back though it took ground
