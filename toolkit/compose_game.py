# Game-screen art for the visual mock-up: baked lemming sprites placed in the path-traced level, with a few jobs shown.
# The lemmings walk in the front 20 units of each tunnel, where the baked floor is level and the sun reaches.
# Poses other than walking are stand-ins made from the walk sprite.
# Usage: compose_game.py bg.png out.jpg spritedir "x0,y0,w,h" [lemming length in level units]
import sys, os, math, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
bgp, outp, D = sys.argv[1], sys.argv[2], sys.argv[3]
vx, vy, vw, vh = [float(v) for v in sys.argv[4].split(",")]; LC = float(sys.argv[5]) if len(sys.argv) > 5 else 34.0
CAM = (240.0, 168.0, 1500.0); ORTHO, CX, CZ = 44.0, 0.5, 5.6; K = LC / 32.0
bg = Image.open(bgp).convert("RGBA"); OW, OH = bg.size
def sprite(i): return Image.open(f"{D}/f_{i % 12:02d}.png").convert("RGBA")
GROUNDY = 504.0                                                                  # above this the tunnels are snow, below it earth
def grade(im, snowy=True):
    rgb = im.convert("RGB"); rgb = ImageEnhance.Contrast(rgb).enhance(1.06); rgb = ImageEnhance.Color(rgb).enhance(1.14); rgb = ImageEnhance.Brightness(rgb).enhance(0.95 if snowy else 0.90)
    if not snowy: r, g, b = rgb.split(); rgb = Image.merge("RGB", (r, g.point(lambda v: v * 0.985), b.point(lambda v: v * 0.95)))      # warm light off the earth
    out = rgb.convert("RGBA"); out.putalpha(im.getchannel("A")); return out
def lane(z): return 5.0 + (z - 20.0) * 1.5
def screen(x, y, z):
    p = CAM[2] / (CAM[2] + z); X = CAM[0] + (x - CAM[0]) * p; Y = CAM[1] + (y - CAM[1]) * p
    return (X - vx) / vw * OW, (Y - vy) / vh * OH, K * (OW / vw) * p
def shadow(sx, sy, Lpx, a=120, snowy=True):
    pad = int(Lpx); box = (int(sx - pad), int(sy - pad * 0.3), int(sx + pad), int(sy + pad * 0.3))
    sh = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0)); d = ImageDraw.Draw(sh); cx_, cy_ = sx - box[0], sy - box[1]
    d.ellipse([cx_ - 0.36 * Lpx, cy_ - 0.085 * Lpx, cx_ + 0.52 * Lpx, cy_ + 0.012 * Lpx], fill=((40, 60, 105, a) if snowy else (10, 7, 5, a + 40))); sh = sh.filter(ImageFilter.GaussianBlur(max(1.0, Lpx * 0.03)))
    bg.alpha_composite(sh, (max(box[0], 0), max(box[1], 0)), (max(-box[0], 0), max(-box[1], 0)))
def place(x, y, z, dr, ph, angle=0.0, hang=False, shade=True):
    """angle: degrees, nose up positive. hang: pivot at the middle of the body instead of the feet"""
    snowy = y < GROUNDY; z = lane(z); sx, sy, ppu = screen(x, y, z); Lpx = 32 * ppu
    if sx < -Lpx or sx > OW + Lpx or sy < -2 * Lpx or sy > OH + 2 * Lpx: return None
    spr = sprite(int(ph * 12)); WP, HP = spr.size; f = ppu / (WP / ORTHO)
    ax = WP / 2 + (0 - CX) / ORTHO * WP; gy = HP / 2 + CZ / ORTHO * WP
    if hang: gy -= 5.5 * WP / ORTHO
    if dr < 0: spr = spr.transpose(Image.FLIP_LEFT_RIGHT); ax = WP - ax
    im = grade(spr.resize((max(2, round(WP * f)), max(2, round(HP * f))), Image.LANCZOS), snowy); ax *= f; gy *= f
    if angle:
        a = angle * (1 if dr > 0 else -1); w0, h0 = im.size; im = im.rotate(a, resample=Image.BICUBIC, expand=True); w1, h1 = im.size
        vx_, vy_ = ax - w0 / 2, gy - h0 / 2; r = math.radians(a); ax = w1 / 2 + vx_ * math.cos(r) + vy_ * math.sin(r); gy = h1 / 2 - vx_ * math.sin(r) + vy_ * math.cos(r)
    if shade and not hang: shadow(sx, sy, Lpx, snowy=snowy)
    ox, oy = round(sx - ax), round(sy - gy); bg.alpha_composite(im, (max(ox, 0), max(oy, 0)), (max(-ox, 0), max(-oy, 0)))
    return sx, sy, Lpx
def parasol(x, y, z):
    """a dandelion seed head, drawn at four times size and shrunk for clean thin lines"""
    sx, sy, ppu = screen(x, y, lane(z)); S = 4; R = 15 * ppu; H = 24 * ppu; pad = int(R * 1.3)
    lay = Image.new("RGBA", (pad * 2 * S, int((H + R) * S) + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); cx_ = pad * S; hub = (cx_, R * S)
    d.line([(cx_, lay.size[1] - 2), hub], fill=(120, 95, 60, 255), width=max(2, int(0.7 * ppu * S)))
    rng = np.random.default_rng(3)
    for i in range(34):
        a = math.radians(-168 + 156 * i / 33 + rng.uniform(-3, 3)); L = R * S * rng.uniform(0.82, 1.0); ex, ey = hub[0] + L * math.cos(a), hub[1] + L * math.sin(a) * 0.72
        d.line([hub, (ex, ey)], fill=(255, 255, 255, 235), width=max(1, int(0.28 * ppu * S)))
        for k in range(5):
            b = a + math.radians(rng.uniform(-38, 38)); l2 = R * S * 0.2; d.line([(ex, ey), (ex + l2 * math.cos(b), ey + l2 * math.sin(b) * 0.72)], fill=(255, 255, 255, 190), width=max(1, int(0.18 * ppu * S)))
    lay = lay.resize((lay.size[0] // S, lay.size[1] // S), Image.LANCZOS); ox, oy = round(sx - pad), round(sy - lay.size[1])
    bg.alpha_composite(lay, (max(ox, 0), max(oy, 0)), (max(-ox, 0), max(-oy, 0)))
marks = {}
def norm(t): return None if t is None else [round(t[0] / OW, 4), round(t[1] / OH, 4), round(t[2] / OW, 4)]
ST = dict(x=196, y=852, run=10, rise=3, th=4.2)
def step_top(i): return ST['y'] - i * ST['rise'] - ST['th']
# far lanes first
if not os.environ.get("SKIP_TOP"): place(38, 169.0, 30, 1, .55); place(84, 157.0, 24, 1, .10)      # SKIP_TOP=1 leaves the surface clear, for a view whose top is under the menus
place(110, 300.5, 28, 1, .30); place(150, 304, 22, 1, .62); place(188, 309, 30, 1, .18)
marks['guard'] = norm(place(228, 311.5, 24, -1, .25))
place(247, 392, 26, 1, .40, angle=-52, hang=True)                               # dropping down the second shaft
place(326, 518, 28, -1, .42); place(283, 512.5, 20, -1, .05); place(238, 514, 22, -1, .90)
marks['selected'] = norm(place(190, 502.5, 30, -1, .25))
parasol(118, 592, 26); place(118, 600, 26, -1, .50, angle=8, hang=True)          # gliding down the long drop
place(100, 858.5, 24, 1, .70); place(140, 855.5, 28, 1, .55)
place(ST['x'] + 4 * ST['run'] + 7, step_top(4), 26, 1, .33, angle=16)             # climbing the twig stair
marks['builder'] = norm(place(ST['x'] + 10 * ST['run'] + 6, step_top(10), 26, 1, .75, angle=16))
place(372, 848.5, 28, 1, .75)
bg.convert("RGB").save(outp, quality=90); json.dump(marks, open(os.path.splitext(outp)[0] + ".json", "w")); print("saved", outp, bg.size, marks)
