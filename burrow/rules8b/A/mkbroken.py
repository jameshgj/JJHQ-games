# Makes A/broken_*/ : copies of the game with one rule broken on purpose, each with the new check and the old one.
import shutil, pathlib
A = pathlib.Path('/home/claude/work/out/rules8/A')
src = pathlib.Path('/home/claude/work/critter')
before = pathlib.Path('/home/claude/work/out/rules8/game_before')
def make(name, old, new, extra=''):
    d = A / name
    for f in ('engine', 'tests', 'levels'):
        shutil.copytree(src / f, d / f, dirs_exist_ok=True)
    shutil.copy(src / 'package.json', d / 'package.json')
    shutil.copy(before / 'engine/rules.js', d / 'engine/rules.js')      # break the rules as they were at change 1
    shutil.copy(before / 'tests/fuzz_rules.mjs', d / 'tests/fuzz_old.mjs')
    r = (d / 'engine/rules.js').read_text()
    assert r.count(old) == 1, (name, old)
    (d / 'engine/rules.js').write_text(r.replace(old, new))
# (i) endsAtStair() always answers false: stair pieces are cut alone
make('broken_1', "function endsAtStair(state, b, x0, y0, x1, y1) {\n", "function endsAtStair(state, b, x0, y0, x1, y1) {\n  return false;\n")
# (ii) giveTunnel() takes a tunnel with nothing in front of it
make('broken_2', "  return 'noWall';\n}", "  startTunnel(b, 'tunnel'); return null;\n}")
# (iii) every tenth tunnel ends at its first step without carving: a) after a step, as the rules would (says 'tunnelling')
make('broken_3a', "  if (endsAtStair(state, b, Math.min(nx, fx), ny - 21,",
     "  if (b.state === 'tunnel' && b.t <= dt * 1.5 && (globalThis.TUNNELS = (globalThis.TUNNELS ?? 0) + 1) % 10 === 0) {\n"
     "    globalThis.CUT_SHORT?.push(b.id);\n    b.x = nx; state.emit('tunnelling', {lem: b, fx, dt}); b.state = 'walk'; return;\n  }\n"
     "  if (endsAtStair(state, b, Math.min(nx, fx), ny - 21,")
#       b) without a word
make('broken_3b', "  if (endsAtStair(state, b, Math.min(nx, fx), ny - 21,",
     "  if (b.state === 'tunnel' && b.t <= dt * 1.5 && (globalThis.TUNNELS = (globalThis.TUNNELS ?? 0) + 1) % 10 === 0) {\n"
     "    globalThis.CUT_SHORT?.push(b.id);\n    b.state = 'walk'; return;\n  }\n"
     "  if (endsAtStair(state, b, Math.min(nx, fx), ny - 21,")
