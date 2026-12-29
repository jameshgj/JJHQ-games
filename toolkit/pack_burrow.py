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
# sprite sheet, eight across: the walk; single poses; then the digging, tunnelling and building cycles; then leaving by the door, seen from behind
FW, FH, COLS = 256, 320, 8
names = [W0 + "/kin/walkC/w_%d.png" % i for i in range(8)] + [W0 + "/kin/sprC/guard.png", W0 + "/kin/sprC/fall.png", W0 + "/kin/animC/fall2_0.png", W0 + "/kin/sprC/float.png", W0 + "/kin/sprC/climb.png",
        W0 + "/kin/animC/front_0.png", W0 + "/kin/animC/land_0.png", W0 + "/kin/animC/wave_0.png"] + [W0 + "/kin/animC/digc_%d.png" % i for i in range(4)] + [W0 + "/kin/animC/tunnel_%d.png" % i for i in range(4)] + \
        [W0 + "/kin/animC/buildc_%d.png" % i for i in range(4)] + [W0 + "/kin/animC/exit%s_0.png" % c for c in "ABC"]
sheet = Image.new("RGBA", (FW * COLS, FH * ((len(names) + COLS - 1) // COLS)), (0, 0, 0, 0))
for i, n in enumerate(names): sheet.paste(Image.open(n).convert("RGBA").resize((FW, FH), Image.LANCZOS), ((i % COLS) * FW, (i // COLS) * FH))
sheet.save(os.path.join(DST, "lem.webp"), "WEBP", quality=88, method=6)
# the door ajar and open, as two tiles with soft edges, to lay over the closed door in the level picture (rendered with DOOR=ajar|open VIEW="364,780,96,96" PXW=215)
if os.path.exists(W0 + "/terrain/door_open.png"):
    tiles = [Image.open(W0 + "/terrain/door_%s.png" % k).convert("RGB") for k in ("ajar", "open")]; tw, th = tiles[0].size; m = Image.new("L", (tw, th), 0)
    ImageDraw.Draw(m).rounded_rectangle([(394 - 364) * S, (810 - 780) * S, (436 - 364) * S, (868 - 780) * S], radius=8 * S, fill=255); m = m.filter(ImageFilter.GaussianBlur(3.2 * S))
    door = Image.new("RGBA", (tw * 2, th), (0, 0, 0, 0))
    for k, t in enumerate(tiles): t = t.convert("RGBA"); t.putalpha(m); door.paste(t, (k * tw, 0))
    door.save(os.path.join(DST, "door.webp"), "WEBP", quality=92, method=6); print("door tiles", door.size)
# small pictures for the job buttons: the lemming doing each job, cropped close, one tile per job in tray order
JOBPIC = [("guard", W0 + "/kin/sprC/guard.png"), ("dig", W0 + "/kin/animC/digc_1.png"), ("tunnel", W0 + "/kin/animC/tunnel_1.png"), ("slant", W0 + "/kin/animC/tunnel_3.png"), ("climb", W0 + "/kin/sprC/climb.png"),
          ("glide", W0 + "/kin/sprC/float.png"), ("build", W0 + "/kin/animC/buildc_0.png")]
TS = 120; strip = Image.new("RGBA", (TS * len(JOBPIC), TS), (0, 0, 0, 0))
for i, (job, f) in enumerate(JOBPIC):
    im = Image.open(f).convert("RGBA"); al = np.asarray(im)[:, :, 3]; ys, xs = np.nonzero(al > 40); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); side = max(x1 - x0, y1 - y0) * 1.06; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if job == "slant": im = im.rotate(-20, resample=Image.BICUBIC, center=(cx, cy))
    t = im.crop((int(cx - side / 2), int(cy - side / 2), int(cx + side / 2), int(cy + side / 2))).resize((TS, TS), Image.LANCZOS); strip.paste(t, (i * TS, 0))
strip.save(os.path.join(DST, "jobs.webp"), "WEBP", quality=88, method=6)
# cloud puffs for the poof when one is lost, by what it was lost to: powder snow, dry earth dust, water mist. Three shapes of each, and under each a darker copy
# that the page draws just below and right of it, so a pale puff still shows against pale ground.
if os.path.exists(W0 + "/poof/p1.png"):
    PT = 160; KINDS = [("p", (0.50, 0.60, 0.80), 1.0), ("dust", (0.52, 0.42, 0.33), 1.0), ("mist", (0.50, 0.68, 0.80), 0.8)]; pf = Image.new("RGBA", (PT * 3, PT * 2 * len(KINDS)), (0, 0, 0, 0))
    for r, (name, shade, al) in enumerate(KINDS):
        for k in range(3):
            t = Image.open(W0 + "/poof/%s%d.png" % (name, k + 1)).convert("RGBA").resize((PT, PT), Image.LANCZOS); pf.paste(t, (k * PT, r * 2 * PT)); q = np.asarray(t).astype(np.float32)
            q[:, :, 0] *= shade[0]; q[:, :, 1] *= shade[1]; q[:, :, 2] *= shade[2]; q[:, :, 3] *= al; pf.paste(Image.fromarray(q.astype(np.uint8), "RGBA"), (k * PT, (r * 2 + 1) * PT))
    pf.save(os.path.join(DST, "puff.webp"), "WEBP", quality=86, method=6)
print({f: round(os.path.getsize(os.path.join(DST, f)) / 1024) for f in sorted(os.listdir(DST))})
