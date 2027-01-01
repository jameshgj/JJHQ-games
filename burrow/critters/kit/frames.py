# What the kit bakes: the 34 cells in sheet order (name, POSE, PHI), the four close-ups, the coats and their wool.
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = [("walk_%d" % i, "walk", i / 8) for i in range(8)]
FRAMES += [(n, n, 0) for n in ("guard", "fall", "fall2", "float", "climb", "front", "land", "wave")]
FRAMES += [("%s_%d" % (p, i), p, i / 4) for p in ("digc", "tunnel", "buildc") for i in range(4)]
FRAMES += [(n, n, 0) for n in ("exitA", "exitB", "exitC", "joy", "wave_1", "front_blink")]           # cells 31, 32, 33 are new
HERO = ["front", "front_blink", "wave", "wave_1"]                                                    # left to right in hero_N.webp
NAMES = ["asnow", "smallcap", "longcape", "rusty", "golden", "palebib", "winter", "summer", "brown"]

def wools():
    """coat name -> (wool name, WOOL, WOOL2), from WOOLS.md"""
    out = {}
    for line in open(os.path.join(HERE, "WOOLS.md")):
        c = [v.strip() for v in line.strip().strip("|").split("|")]
        if len(c) == 5 and c[0].isdigit(): out[c[1]] = (c[2], c[3], c[4])
    missing = [n for n in NAMES if n not in out]
    if missing: raise SystemExit("WOOLS.md has no row for: " + ", ".join(missing))
    return out

def coats(arg):
    """"asnow,winter" or "1,7" or "all" -> [(number, name)]"""
    if arg in (None, "", "all"): return list(enumerate(NAMES, 1))
    out = []
    for v in arg.split(","):
        v = v.strip()
        if v.isdigit() and 1 <= int(v) <= 9: out.append((int(v), NAMES[int(v) - 1]))
        elif v in NAMES: out.append((NAMES.index(v) + 1, v))
        else: raise SystemExit("no coat called %r (coats: %s)" % (v, ", ".join(NAMES)))
    return out
