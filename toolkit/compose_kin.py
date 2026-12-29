# Game-screen art with the upright lemmings: baked job-pose sprites placed in the path-traced level.
# Floors come from the level's own mask, so every lemming stands where the game would put it.
# Usage: compose_kin.py terrain.png out.jpg spritedir "x0,y0,w,h" [level units per rig unit]
import sys, os, math, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
bgp, outp, D = sys.argv[1], sys.argv[2], sys.argv[3]
vx, vy, vw, vh = [float(v) for v in sys.argv[4].split(",")]; K = float(sys.argv[5]) if len(sys.argv) > 5 else 1.25
LEVEL = os.environ.get("LEVEL_DIR", os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "terrain"))
CAM = (240.0, 168.0, 1500.0); ORTHO = 44.0; GROUNDROW = 0.86; GROUNDY = 504.0; TALL = 24.0 * K             # body height in level units
bg = Image.open(bgp).convert("RGBA"); OW, OH = bg.size
solid = np.fromfile(LEVEL + "/level_t0.bin", np.uint8).reshape(2080, 960, 4)[..., 0] < 128
def floor(x, y):
    """the first floor at or below y on the vertical line at x"""
    col = solid[int(max(y - 12, 0) * 2):int((y + 60) * 2), int(x * 2)]; return (max(y - 12, 0) + np.argmax(col) * 0.5) if col.any() else y
def sprite(name): return Image.open(f"{D}/{name}.png").convert("RGBA")
def grade(im, snowy=True):
    rgb = im.convert("RGB"); rgb = ImageEnhance.Contrast(rgb).enhance(1.08); rgb = ImageEnhance.Color(rgb).enhance(1.22); rgb = ImageEnhance.Brightness(rgb).enhance(0.97 if snowy else 0.92)
    if not snowy: r, g, b = rgb.split(); rgb = Image.merge("RGB", (r, g.point(lambda v: v * 0.985), b.point(lambda v: v * 0.95)))      # warm light off the earth
    out = rgb.convert("RGBA"); out.putalpha(im.getchannel("A")); return out
def screen(x, y, z):
    p = CAM[2] / (CAM[2] + z); X = CAM[0] + (x - CAM[0]) * p; Y = CAM[1] + (y - CAM[1]) * p
    return (X - vx) / vw * OW, (Y - vy) / vh * OH, (OW / vw) * p
def shadow(sx, sy, ppu, snowy):
    Lp = 15.0 * K * ppu; pad = int(Lp * 1.4); box = (int(sx - pad), int(sy - pad * 0.4), int(sx + pad), int(sy + pad * 0.4))
    sh = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0)); d = ImageDraw.Draw(sh); cx_, cy_ = sx - box[0], sy - box[1]
    d.ellipse([cx_ - 0.42 * Lp, cy_ - 0.14 * Lp, cx_ + 0.72 * Lp, cy_ + 0.02 * Lp], fill=((40, 60, 105, 120) if snowy else (10, 7, 5, 160))); sh = sh.filter(ImageFilter.GaussianBlur(max(1.0, Lp * 0.05)))
    bg.alpha_composite(sh, (max(box[0], 0), max(box[1], 0)), (max(-box[0], 0), max(-box[1], 0)))
MARKS = {}
def place(pose, x, y, z=10.0, dr=1, air=False, mark=None):
    """feet at level point (x, y); air: no floor under it (falling, drifting)"""
    snowy = y < GROUNDY; sx, sy, ppu = screen(x, y, z)
    if sx < -40 * ppu or sx > OW + 40 * ppu or sy < -60 * ppu or sy > OH + 60 * ppu: return
    spr = sprite(pose); WP, HP = spr.size; f = K * ppu / (WP / ORTHO)
    if dr < 0: spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
    im = grade(spr.resize((max(2, round(WP * f)), max(2, round(HP * f))), Image.LANCZOS), snowy)
    if not air: shadow(sx, sy, ppu, snowy)
    ox, oy = round(sx - im.size[0] / 2), round(sy - im.size[1] * GROUNDROW); bg.alpha_composite(im, (max(ox, 0), max(oy, 0)), (max(-ox, 0), max(-oy, 0)))
    if mark and 0 <= sx <= OW and 0 <= sy <= OH: MARKS[mark] = [round(sx / OW, 4), round(sy / OH, 4), round(20.0 * K * ppu / OW, 4), round((TALL + 9.0) / (20.0 * K), 3)]
# ---- the moment shown: walkers on three levels, one guarding, one dropping in, one falling down a dug shaft,
#      one drifting down under a dandelion seed, one digging, one carrying a twig up the stair it is building
if not os.environ.get("SKIP_TOP"): place("walkA", 36, floor(36, 165), 14); place("walkB", 70, floor(70, 160), 8)
place("fall", 97, 214, 12, air=True)
for x, ps, z in ((112, "walkB", 16), (150, "walkA", 8), (190, "walkM", 14)): place(ps, x, floor(x, 300), z)
place("guard", 232, floor(232, 300), 10, mark="guard")
place("dig", 328, floor(328, 322), 9)
place("fall", 263, 418, 11, air=True)
for x, ps, z in ((330, "walkA", 15), (284, "walkM", 7), (238, "walkB", 12)): place(ps, x, floor(x, 505), z, dr=-1, mark="selected" if x == 238 else None)
place("float", 129, 676, 13, air=True)
for x, ps, z in ((98, "walkA", 13), (146, "walkB", 7)): place(ps, x, floor(x, 845), z)
st = dict(x=196, y=852, run=10, rise=3, th=4.2)
def step_top(q): return st["y"] - q * st["rise"] - st["th"]
place("walkM", 196 + 3 * 10 + 5, step_top(3), 12); place("build", 196 + 9 * 10 + 5, step_top(9), 14, mark="builder")
place("walkA", 372, floor(372, 838), 10)
bg.convert("RGB").save(outp, quality=92); json.dump(MARKS, open(os.path.splitext(outp)[0] + ".json", "w")); print("saved", outp, bg.size, MARKS)
