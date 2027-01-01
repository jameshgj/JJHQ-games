#!/usr/bin/env python3
"""Pack baked frames.  python3 pack2.py --in DIR --out SHEETS [--coats ...] [--partial]
For each coat N: lem_N.webp (2048 x 1600, 8 across, 5 rows of 256 x 320) and hero_N.webp (the four close-ups, 2560 x 800).
With coat 1 (asnow) in the list it also writes jobs.webp, the seven pictures on the job buttons."""
import argparse, glob, os, sys
import numpy as np
from PIL import Image
from frames import FRAMES, HERO, coats

FW, FH, COLS, ROWS = 256, 320, 8, 5
HW, HH = 640, 800
# job-button pictures, as the game's first jobs.webp was made (work/pack_burrow.py): one 120 px tile per job, in tray order
JOBPIC = [("guard", "guard"), ("dig", "digc_1"), ("tunnel", "tunnel_1"), ("slant", "tunnel_3"), ("climb", "climb"), ("glide", "float"), ("build", "buildc_0")]
TS = 120

def jobs_strip(files):
    strip = Image.new("RGBA", (TS * len(JOBPIC), TS), (0, 0, 0, 0))
    for i, (job, _) in enumerate(JOBPIC):
        if not os.path.exists(files[i]): continue
        im = Image.open(files[i]).convert("RGBA"); al = np.asarray(im)[:, :, 3]; ys, xs = np.nonzero(al > 40)
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); side = max(x1 - x0, y1 - y0) * 1.06; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if job == "slant": im = im.rotate(-20, resample=Image.BICUBIC, center=(cx, cy))
        strip.paste(im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))).resize((TS, TS), Image.LANCZOS), (i * TS, 0))
    return strip

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--in", dest="src", required=True, help="the folder bake2.py wrote")
    ap.add_argument("--out", required=True)
    ap.add_argument("--coats", default=None, help="default: every coat that has a folder in --in")
    ap.add_argument("--partial", action="store_true", help="pack what is there and leave the rest empty (for testing)")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    chosen = coats(a.coats) if a.coats else [(n, name) for n, name in coats("all") if os.path.isdir(os.path.join(a.src, "%d_%s" % (n, name)))]
    if not chosen: raise SystemExit("no coat folders in " + a.src)
    short = []
    for n, name in chosen:
        d = os.path.join(a.src, "%d_%s" % (n, name))
        files = [os.path.join(d, f[0] + ".png") for f in FRAMES]; miss = [f for f in files if not os.path.exists(f)]
        heroes = [os.path.join(d, "hero_%s.png" % h) for h in HERO]; hmiss = [f for f in heroes if not os.path.exists(f)]
        if miss and not a.partial: short.append("%s: %d of %d cells missing, no sheet written" % (name, len(miss), len(files)))
        else:
            s = Image.new("RGBA", (FW * COLS, FH * ROWS), (0, 0, 0, 0))
            for i, f in enumerate(files):
                if os.path.exists(f): s.paste(Image.open(f).convert("RGBA").resize((FW, FH), Image.LANCZOS), ((i % COLS) * FW, (i // COLS) * FH))
            p = os.path.join(a.out, "lem_%d.webp" % n); s.save(p, "WEBP", quality=88, method=6); print(p, s.size, os.path.getsize(p))
        if len(hmiss) == len(HERO): print("%s: no close-ups baked, no hero_%d.webp" % (name, n))
        elif hmiss and not a.partial: short.append("%s: %d of 4 close-ups missing, no hero sheet written" % (name, len(hmiss)))
        else:
            s = Image.new("RGBA", (HW * len(HERO), HH), (0, 0, 0, 0))
            for i, f in enumerate(heroes):
                if os.path.exists(f): s.paste(Image.open(f).convert("RGBA").resize((HW, HH), Image.LANCZOS), (i * HW, 0))
            p = os.path.join(a.out, "hero_%d.webp" % n); s.save(p, "WEBP", quality=88, method=6); print(p, s.size, os.path.getsize(p))
        if n == 1:
            jf = [os.path.join(d, f + ".png") for _, f in JOBPIC]
            if all(os.path.exists(f) for f in jf) or a.partial:
                p = os.path.join(a.out, "jobs.webp"); jobs_strip(jf).save(p, "WEBP", quality=88, method=6); print(p, (TS * 7, TS), os.path.getsize(p))
            else: short.append("jobs.webp needs %s from asnow" % ", ".join(f for _, f in JOBPIC))
    for s in short: print("MISSING", s)
    return 1 if short else 0

if __name__ == "__main__": sys.exit(main())
