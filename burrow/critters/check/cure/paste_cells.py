#!/usr/bin/env python3
"""Put cells baked again into sheets that are already packed, for coats whose other frames are gone.
  python3 paste_cells.py --sheets SHEETS --frames BAKE --out OUT [--quality 88]
SHEETS holds lem_N.webp; BAKE is a folder bake2.py wrote (N_coat/walk_0.png and so on): every cell found there replaces its own cell in lem_N.webp.
The whole sheet is saved a second time; at 88, the kit's own quality, that moves the other cells least (1 to 1.5 of 255) and the file does not grow.
It needs the kit's frames.py: PYTHONPATH=burrow/critters/kit"""
import argparse, os, sys
import numpy as np
from PIL import Image
from frames import FRAMES, coats

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--sheets", required=True); ap.add_argument("--frames", required=True); ap.add_argument("--out", required=True); ap.add_argument("--quality", type=int, default=88)
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); done = 0
if os.path.realpath(a.sheets) == os.path.realpath(a.out): raise SystemExit("--out must be another folder")
for n, name in coats("all"):
    d = os.path.join(a.frames, "%d_%s" % (n, name)); src = os.path.join(a.sheets, "lem_%d.webp" % n)
    cells = [(i, os.path.join(d, f[0] + ".png")) for i, f in enumerate(FRAMES) if os.path.exists(os.path.join(d, f[0] + ".png"))]
    if not cells: continue
    s = Image.open(src).convert("RGBA"); was = np.asarray(s).astype(int)
    if s.size != (2048, 1600): raise SystemExit("%s is %s, not 2048 x 1600" % (src, s.size))
    for i, f in cells: s.paste(Image.open(f).convert("RGBA").resize((256, 320), Image.LANCZOS), ((i % 8) * 256, (i // 8) * 320))
    p = os.path.join(a.out, "lem_%d.webp" % n); s.save(p, "WEBP", quality=a.quality, method=6); now = np.asarray(Image.open(p).convert("RGBA")).astype(int); done += 1
    keep = np.ones(was.shape[:2], bool)
    for i, _ in cells: keep[(i // 8) * 320:(i // 8) * 320 + 320, (i % 8) * 256:(i % 8) * 256 + 256] = False
    keep &= was[:, :, 3] > 40; e = np.abs(was[:, :, :3] - now[:, :, :3])[keep]
    print("%s: %d cells replaced (%s); %d bytes, was %d; the other cells moved by %.1f of 255 on average, at most %d" % (p, len(cells), " ".join(FRAMES[i][0] for i, _ in cells), os.path.getsize(p), os.path.getsize(src), e.mean(), e.max()))
sys.exit(0 if done else "no baked cells found in " + a.frames)
