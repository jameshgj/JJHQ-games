# Packs the digging game's demo level: the level picture as it stands before anyone has dug or built, the picture with the shaft
# and the twig stair in place (pieces of it are shown as they are dug and built), and the lemming's sprite sheet.
# Usage: pack_burrow.py <page folder>          (the collision map, assets/mask.png, is made separately)
import sys, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
DST = os.path.join(sys.argv[1], "assets"); os.makedirs(DST, exist_ok=True); W0 = "out"
src = Image.open(W0 + "/terrain/full_v3.png").convert("RGB"); W, H = src.size; S = W / 480.0; a = np.asarray(src).astype(np.float32)
src.save(os.path.join(DST, "built.jpg"), quality=88, optimize=True)
def soft_mask(w, h, feather):
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rectangle([feather, feather, w - feather - 1, h - feather - 1], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(feather * 0.55))).astype(np.float32)[..., None] / 255
def clone(x0, y0, x1, y1, dx, feather=9):
    """fill the rectangle (level units) with the picture dx units to its side, with soft edges"""
    X0, Y0, X1, Y1 = [int(round(v * S)) for v in (x0, y0, x1, y1)]; D = int(round(dx * S)); patch = a[Y0:Y1, X0 + D:X1 + D].copy(); m = soft_mask(X1 - X0, Y1 - Y0, feather); a[Y0:Y1, X0:X1] = a[Y0:Y1, X0:X1] * (1 - m) + patch * m
clone(241, 282, 283, 478, 37)            # the finished dig from the upper gallery to the lower
clone(240, 458, 296, 520, -52)           # the light that fell down it onto the lower gallery
clone(308, 282, 348, 342, -35)           # the dig that was in progress
chamber = W0 + "/terrain/chamber_nostair.png"
if os.path.exists(chamber):               # the pool chamber rendered again without its stair
    c = Image.open(chamber).convert("RGB"); X0, Y0 = int(round(170 * S)), int(round(770 * S)); cw, ch = int(round(180 * S)), int(round(140 * S)); c = np.asarray(c.resize((cw, ch), Image.LANCZOS)).astype(np.float32)
    m = soft_mask(cw, ch, 10); a[Y0:Y0 + ch, X0:X0 + cw] = a[Y0:Y0 + ch, X0:X0 + cw] * (1 - m) + c * m
else: print("no stairless chamber render yet: the stair stays in the starting picture")
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(DST, "start.jpg"), quality=88, optimize=True)
# sprite sheet: eight walk frames, then guard, fall, float, dig, build, climb
FW, FH, COLS = 256, 320, 7; names = [W0 + "/kin/walkC/w_%d.png" % i for i in range(8)] + [W0 + "/kin/sprC/%s.png" % p for p in ("guard", "fall", "float", "dig", "build", "climb")]
sheet = Image.new("RGBA", (FW * COLS, FH * 2), (0, 0, 0, 0))
for i, n in enumerate(names):
    if not os.path.exists(n): n = W0 + "/kin/sprC/walk%s.png" % "AMBM"[i % 4] if i < 8 else n
    sheet.paste(Image.open(n).convert("RGBA").resize((FW, FH), Image.LANCZOS), ((i % COLS) * FW, (i // COLS) * FH))
sheet.save(os.path.join(DST, "lem.webp"), "WEBP", quality=90, method=6)
print({f: round(os.path.getsize(os.path.join(DST, f)) / 1024) for f in sorted(os.listdir(DST))})
