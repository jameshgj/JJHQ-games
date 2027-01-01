# A copy of the unbroken game whose fuzz check also counts how often each thing it judges comes up at all
import shutil, pathlib
src = pathlib.Path('/home/claude/work/out/rules8/game_after'); d = pathlib.Path('/home/claude/work/out/rules8/opus/broke/count')
for f in ('engine', 'tests', 'levels'): shutil.copytree(src / f, d / f, dirs_exist_ok=True)
shutil.copy(src / 'package.json', d / 'package.json')
p = d / 'tests/fuzz_rules.mjs'; s = p.read_text()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
sub("const ok = give(state, b, job);\n", "const ok = give(state, b, job);\n      const C = (globalThis.CC ??= {}), inc = (k) => C[k] = (C[k] || 0) + 1;\n      if (job === 'tunnel' && b && b.alive && state.counts.tunnel + (ok ? 1 : 0) > 0 && isStair(state, b.x, b.y + 0.5) && ['walk'].includes(before)) inc('Tunnel tapped on a walker on a stair: ' + (ok ? 'taken' : 'refused ' + state.refusal.code));\n      if (job === 'tunnel' && ok) inc('Tunnel taken'); if (across) inc('a wall plainly across (wallAcross says yes)');\n")
sub("      if (over) fail('a Tunnel laid its twig over ground'", "      { const C = (globalThis.CC ??= {}); C['twig laid'] = (C['twig laid'] || 0) + 1; }\n      if (over) fail('a Tunnel laid its twig over ground'")
sub("      if (!c.took) none[c.job].push(", "      { const C = (globalThis.CC ??= {}), k = c.took ? 'job ended having taken ground' : 'job ended with nothing: ' + c.job; C[k] = (C[k] || 0) + 1; if (c.job === 'tunnel' && c.end && c.took && !c.stopped) { const q = twigsLaid ? 'Tunnel end not judged: a piece was laid somewhere in that step' : ![...Array(11).keys()].some((z) => isSolid(state, c.end.x, c.end.y + z)) ? 'Tunnel end excused: no floor under it' : 'Tunnel end judged'; C[q] = (C[q] || 0) + 1; } }\n      if (!c.took) none[c.job].push(")
sub("      const from = data.lem.q === 1 && !data.lem.baked && stood.get(data.lem);\n", "      const from = data.lem.q === 1 && !data.lem.baked && stood.get(data.lem);\n      if (from) { const C = (globalThis.CC ??= {}), k = Math.abs(data.lem.x - from.x) > 0 && piece.i1 - piece.i0 > 14 ? 'first piece that reached back' : 'first piece as ever'; C[k] = (C[k] || 0) + 1; }\n")
sub("process.exit(bad ? 1 : 0);", "console.log('COUNTS ' + JSON.stringify(globalThis.CC));\nprocess.exit(bad ? 1 : 0);")
p.write_text(s)
