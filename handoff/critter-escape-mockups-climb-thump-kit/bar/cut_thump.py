#!/usr/bin/env python3
"""Cut thump.png (120 x 120) the way jobs_strip() in burrow/critters/kit/pack2.py cuts its tiles.
usage: python3 cut_thump.py [frame.png]   a frame with alpha; with no argument: the stand-in, cell 31 (joy) of lem.webp"""
import os, sys
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1:
    im = Image.open(sys.argv[1]).convert("RGBA")
else:
    sheet = Image.open("/home/claude/studio/burrow/game/assets/lem.webp").convert("RGBA")
    x, y = 31 % 8 * 256, 31 // 8 * 320
    im = sheet.crop((x, y, x + 256, y + 320))
al = np.asarray(im)[:, :, 3]; ys, xs = np.nonzero(al > 40)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); side = max(x1 - x0, y1 - y0) * 1.06; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))).resize((120, 120), Image.LANCZOS).save(os.path.join(here, "thump.png"))
print("thump.png from", sys.argv[1] if len(sys.argv) > 1 else "the stand-in (lem.webp cell 31)")
