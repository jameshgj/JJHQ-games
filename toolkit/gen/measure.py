#!/usr/bin/env python3
"""Where are the lamps in a baked sprite?  Prints the craft's size and its brightest spots in metres, and the
world offsets to give the game so its engine and lamp glows sit on them.

  python3 measure.py sprite.png <sprite size in metres> [camera pitch in degrees = 19.2]

A sprite is a card facing the camera, so "up the picture by u" is the world offset (y + u*sin(pitch), z + u*cos(pitch)).
"""
import sys, math, signal
signal.signal(signal.SIGPIPE, signal.SIG_DFL)
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

im = np.asarray(Image.open(sys.argv[1]).convert("RGBA")).astype(np.float32) / 255
size = float(sys.argv[2]); pitch = math.radians(float(sys.argv[3]) if len(sys.argv) > 3 else 19.2)
S = im.shape[0]; m = size / S
a = im[..., 3]; ys, xs = np.where(a > 0.5)
print("craft %.1f m wide, %.1f m long; x %.1f..%.1f, up %.1f..%.1f" % ((xs.max() - xs.min()) * m, (ys.max() - ys.min()) * m,
      (xs.min() - S / 2) * m, (xs.max() - S / 2) * m, (S / 2 - ys.max()) * m, (S / 2 - ys.min()) * m))
v = im[..., :3].max(-1) * (a > 0.6)
hot = v > 0.72                                              # sprites are HDR-encoded, so only lamps reach this
lab, n = ndi.label(ndi.binary_dilation(hot, iterations=2))
if n:
    w = ndi.sum(v * hot, lab, range(1, n + 1)); c = ndi.center_of_mass(v * hot, lab, range(1, n + 1))
    for wt, (cy, cx) in sorted(zip(w, c), reverse=True)[:10]:
        x, u = (cx - S / 2) * m, (S / 2 - cy) * m
        print("lamp weight %6.1f  x %+5.2f  up %+5.2f   -> game offset [%.2f, %.2f, %.2f]" % (wt, x, u, x, u * math.sin(pitch), u * math.cos(pitch)))
for side, x in (("left tip", xs.min()), ("right tip", xs.max())):
    u = (S / 2 - ys[xs == x].mean()) * m
    print("%s x %+5.2f up %+5.2f -> [%.2f, %.2f, %.2f]" % (side, (x - S / 2) * m, u, abs(x - S / 2) * m, u * math.sin(pitch), u * math.cos(pitch)))
