#!/usr/bin/env python3
"""Bake the critter's frames.  python3 bake2.py --coats asnow,winter --out DIR [--look 1.3] [--threads N] [--hero]
One render at a time.  Frames that exist are skipped, so it can be stopped and started.  Exits 0 only when every frame asked for exists."""
import argparse, os, subprocess, sys, time
from frames import FRAMES, HERO, HERE, wools, coats

# sizes and sampling: a cell as the game has always had it, and the close-up for a level's opening
CELL = dict(RES="384", SPP="32", NHAIR="70000")                                  # 384 x 480, packed to 256 x 320
CLOSE = dict(RES="1024", SPP="32", NHAIR="140000")                               # 1024 x 1280, packed to 640 x 800
# settings of the generator that must not leak in from the machine's own environment
UNSET = "ASSETS OUT VIEW CUTE COAT POSE PHI RES SPP NHAIR HAIRW WOOL WOOL2 THREADS MESH KEYDIR SUN SKY EXPO ORTHO ASPECT HLSIZE HLGAIN SHEEN CATCH BORDER SPECIES YAW HDRI HROT".split()

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--coats", default="all", help="names or numbers with commas, or all")
    ap.add_argument("--look", default="1.3", help="the shape: 1.3 (rounder, the one chosen; the default), 1.0 is today's")
    ap.add_argument("--out", required=True)
    ap.add_argument("--threads", type=int, default=2)
    ap.add_argument("--hero", action="store_true", help="also the four close-ups: " + ", ".join(HERO))
    ap.add_argument("--only", help="for testing: only these frame names, with commas")
    ap.add_argument("--hero-only", help="for testing: only these close-ups, with commas (implies --hero)")
    a = ap.parse_args(); float(a.look)
    out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True)
    mark = os.path.join(out, "look.txt")
    if os.path.exists(mark):
        was = open(mark).read().strip()
        if float(was) != float(a.look): raise SystemExit("%s holds frames of look %s; use another --out for look %s" % (out, was, a.look))
    else: open(mark, "w").write(a.look + "\n")
    only = a.only.split(",") if a.only else None; honly = a.hero_only.split(",") if a.hero_only else None
    for asked, have, what in ((only, [f[0] for f in FRAMES], "frame"), (honly, HERO, "close-up")):
        bad = [v for v in asked or [] if v not in have]
        if bad: raise SystemExit("no %s called %s" % (what, ", ".join(bad)))
    W = wools(); jobs = []
    for n, name in coats(a.coats):
        d = os.path.join(out, "%d_%s" % (n, name))
        for fr, pose, phi in FRAMES:
            if only is None or fr in only: jobs.append((name, fr, pose, phi, CELL, os.path.join(d, fr + ".png")))
        if a.hero or honly:
            for fr in HERO:
                if honly is None or fr in honly: jobs.append((name, "hero_" + fr, fr, 0, CLOSE, os.path.join(d, "hero_" + fr + ".png")))
    todo = [j for j in jobs if not os.path.exists(j[5])]
    print("%d frames asked for, %d already there" % (len(jobs), len(jobs) - len(todo)), flush=True)
    base = {k: v for k, v in os.environ.items() if k not in UNSET}
    for i, (name, fr, pose, phi, size, path) in enumerate(todo):
        os.makedirs(os.path.dirname(path), exist_ok=True); stem = path[:-4]; tmp = stem + ".part.png"
        env = dict(base, VIEW="sprite", CUTE=a.look, HAIRW="1.5", COAT=name, WOOL=W[name][1], WOOL2=W[name][2], POSE=pose, PHI=str(phi), THREADS=str(a.threads), OMP_NUM_THREADS=str(a.threads), OUT=tmp, **size)
        t = time.time()
        for attempt in (1, 2):
            with open(stem + ".log", "w") as log: r = subprocess.run([sys.executable, os.path.join(HERE, "lemkin2.py")], env=env, stdout=log, stderr=subprocess.STDOUT)
            if r.returncode == 0 and os.path.exists(tmp): break
        ok = r.returncode == 0 and os.path.exists(tmp)
        if ok: os.replace(tmp, path)
        if os.path.exists(stem + ".part.json"): os.remove(stem + ".part.json")
        secs = time.time() - t
        with open(os.path.join(out, "times.txt"), "a") as f: f.write("%s %s %.1f%s\n" % (name, fr, secs, "" if ok else " FAILED"))
        print("%d/%d %s %s %.0fs%s" % (i + 1, len(todo), name, fr, secs, "" if ok else "  FAILED, see " + stem + ".log"), flush=True)
    left = [j for j in jobs if not os.path.exists(j[5])]
    if left: print("%d frames are still missing" % len(left)); return 1
    print("all %d frames are there" % len(jobs)); return 0

if __name__ == "__main__": sys.exit(main())
