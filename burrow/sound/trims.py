# writes TRIM into sound.js from the untrimmed renders
import re, json, pathlib
from analyse import *
EV = ['out','job_guard','job_dig','job_tunnel','job_slant','job_glide','job_build','dig','tunnel','slant','build','glide','fall','land','land_hard','turned','guard_walk','refused','home','pass','lost','toomany','stuck','win10','win8','button','play','pause','speed']
TARGET = dict(dig=-25, tunnel=-25, slant=-25, glide=-26, build=-22, button=-25, speed=-23, play=-21, pause=-23, land=-22, lost=-21, refused=-21, pass_=-17, win10=-16, win8=-17, toomany=-19, out=-20, home=-19)
T = []
for s in (1, 2, 3):
    d = {}
    for e in EV:
        st = stats(load(f'fx_{s}_{e}'))
        want = TARGET.get(e, TARGET.get(e + '_', -20))
        g = want - st['loud']
        g = min(g, -8 - st['peak'])          # keep single effects well under the ceiling
        d[e] = round(float(g), 1)
    T.append(d)
p = pathlib.Path('sound.js'); src = p.read_text()
new = 'var TRIM = [null,\n    ' + ',\n    '.join(json.dumps(d, separators=(',', ':')).replace('"', '') for d in T) + '];'
src = re.sub(r'var TRIM = \[null,.*?\];', lambda m: new, src, flags=re.S)
p.write_text(src)
for d in T: print(min(d.values()), max(d.values()))
