# Mock-up compositor: drops the baked lemming walk sprites into a level render (walkers only).
# Usage: compose_level.py bg.png out.jpg spritedir "x0,y0,w,h" [lemming length in level units]
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
bgp, outp, D = sys.argv[1], sys.argv[2], sys.argv[3]
vx, vy, vw, vh = [float(v) for v in sys.argv[4].split(",")]; LC = float(sys.argv[5]) if len(sys.argv) > 5 else 30.0
CAM = (240.0, 168.0, 1500.0); ORTHO, CX, CZ = 44.0, 0.5, 5.6
bg = Image.open(bgp).convert("RGBA"); OW, OH = bg.size
import os
FALL = os.environ.get("FALLBACK", D); K = LC / 32.0
def sprite(i):
    p = f"{D}/f_{i:02d}.png"
    return Image.open(p if os.path.exists(p) else f"{FALL}/f_{i:02d}.png").convert("RGBA")
def grade(im):
    rgb = im.convert("RGB"); rgb = ImageEnhance.Contrast(rgb).enhance(1.08); rgb = ImageEnhance.Color(rgb).enhance(1.10); rgb = ImageEnhance.Brightness(rgb).enhance(1.06)
    out = rgb.convert("RGBA"); out.putalpha(im.getchannel("A")); return out
# x, floor y, depth z, direction, phase
W = [(30, 171.5, 30, 1, .10), (62, 163, 24, 1, .55), (110, 300.5, 28, 1, .30), (150, 304, 22, 1, .62), (196, 309.5, 30, 1, .18), (232, 311.5, 24, 1, .80),
     (318, 519, 28, -1, .42), (290, 515, 20, -1, .05), (246, 513.5, 22, -1, .90), (196, 502.5, 30, -1, .25),
     (100, 858.5, 24, 1, .70), (132, 855.5, 28, 1, .55), (372, 848.5, 28, 1, .75)]
for (x, y, z, dr, ph) in sorted(W, key=lambda w: -w[2]):
    p = CAM[2] / (CAM[2] + z); X = CAM[0] + (x - CAM[0]) * p; Y = CAM[1] + (y - CAM[1]) * p
    sx = (X - vx) / vw * OW; sy = (Y - vy) / vh * OH
    ppu = K * (OW / vw) * p; Lpx = 32 * ppu
    if sx < -Lpx or sx > OW + Lpx or sy < -Lpx or sy > OH + Lpx: continue
    spr = sprite(int(ph * 12) % 12); WP, HP = spr.size; f = ppu / (WP / ORTHO)
    ax = WP / 2 + (0 - CX) / ORTHO * WP; GY = HP / 2 + CZ / ORTHO * WP
    if dr < 0: spr = spr.transpose(Image.FLIP_LEFT_RIGHT); ax = WP - ax
    im = grade(spr.resize((max(2, round(WP * f)), max(2, round(HP * f))), Image.LANCZOS))
    pad = int(Lpx); box = (int(sx - pad), int(sy - pad * 0.3), int(sx + pad), int(sy + pad * 0.3))
    sh = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
    cx_, cy_ = sx - box[0], sy - box[1]; d.ellipse([cx_ - 0.44 * Lpx, cy_ - 0.03 * Lpx, cx_ + 0.44 * Lpx, cy_ + 0.05 * Lpx], fill=(8, 22, 55, 120))
    sh = sh.filter(ImageFilter.GaussianBlur(max(1.0, Lpx * 0.03))); bg.alpha_composite(sh, (max(box[0], 0), max(box[1], 0)), (max(-box[0], 0), max(-box[1], 0)))
    ox, oy = round(sx - ax * f), round(sy - GY * f)
    bg.alpha_composite(im, (max(ox, 0), max(oy, 0)), (max(-ox, 0), max(-oy, 0)))
bg.convert("RGB").save(outp, quality=92); print("saved", outp, bg.size)
