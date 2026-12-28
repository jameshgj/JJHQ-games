"""Top-projected paint maps for the delta fighter: colour, roughness, height, metal, glass, light strips.
Blue-grey low-visibility paint in panels, dark leading edges, thin cyan edge lights (the old ship's
glowing outline, done as real formation lights), heat-stained bare metal round the engines.
usage: python3 paint.py <outdir>
"""
import sys, math
import numpy as np
import cv2
import cairocffi as cairo
from geom import *

outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
X0, X1, Y0, Y1 = -7.1, 7.1, -6.6, 7.6
PX = 0.005
W, H = int(round((X1 - X0) / PX)), int(round((Y1 - Y0) / PX))
rng = np.random.default_rng(3)
x = (X0 + (np.arange(W) + 0.5) * PX).astype(np.float32)
y = (Y1 - (np.arange(H) + 0.5) * PX).astype(np.float32)
XX, YY = np.meshgrid(x, y)
AX = np.abs(XX)
aa = lambda d, w=PX * 1.2: np.clip(0.5 - d / w, 0, 1).astype(np.float32)


def noise(scale_m, octaves=4, seed=0, aniso=(1, 1)):
    r = np.random.default_rng(seed); out = np.zeros((H, W), np.float32); amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = scale_m / (2 ** o)
        g = r.random((max(2, int((Y1 - Y0) / (s * aniso[1])) + 2), max(2, int((X1 - X0) / (s * aniso[0])) + 2))).astype(np.float32)
        out += amp * cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= 0.5
    return out / tot


RT = rng.random((1024, 1024)).astype(np.float32)
d2 = plan_d2(XX.astype(np.float64), YY.astype(np.float64)).astype(np.float32)
dle = sd_polyline(AX, YY, PLAN_LE).astype(np.float32)
dte = sd_polyline(AX, YY, PLAN_TE).astype(np.float32)
on = aa(d2); near = aa(d2 - 0.12)
# ridge and spine footprints
dr = np.full((H, W), 1e9, np.float32)
for i in range(len(RIDGE) - 1):
    a, b = RIDGE[i], RIDGE[i + 1]
    ex, ey = b[0] - a[0], b[1] - a[1]
    t = np.clip(((AX - a[0]) * ex + (YY - a[1]) * ey) / (ex * ex + ey * ey), 0, 1)
    dr = np.minimum(dr, np.hypot(AX - a[0] - ex * t, YY - a[1] - ey * t) - (a[3] + (b[3] - a[3]) * t))
sw = spine_w(y.astype(np.float64)).astype(np.float32)[:, None]
dsp = np.maximum(AX - sw, np.maximum(YY - Y_SP1, Y_SP0 - YY))

col = np.zeros((H, W, 3), np.float32); rough = np.full((H, W), 0.42, np.float32); height = np.full((H, W), 0.5, np.float32)
metal = np.zeros((H, W), np.float32); glass = np.zeros((H, W), np.float32); glow = np.zeros((H, W), np.float32)


def put(mask, c=None, r=None, m=None, h=None):
    global col, rough, metal, height
    if c is not None:
        cc = np.asarray(c, np.float32)
        if cc.ndim == 1: cc = cc[None, None, :]
        col = col * (1 - mask[..., None]) + cc * mask[..., None]
    if r is not None: rough = rough * (1 - mask) + r * mask
    if m is not None: metal = metal * (1 - mask) + m * mask
    if h is not None: height = height * (1 - mask) + h * mask


# ---- panels: skin laid in strips along the sweep, each a slightly different blue-grey ----
u = dle / 0.78                                   # bands parallel to the leading edge
v = (AX * 0.57 + YY * 0.82) / 1.05               # cut across them
iu, iv = np.floor(u).astype(np.int32), np.floor(v + 0.5 * (np.floor(u).astype(np.int32) & 1)).astype(np.int32)
pr = RT[iu % 1024, (iv * 7 + (XX > 0) * 131) % 1024]
tone = 0.80 + 0.36 * pr + 0.10 * (noise(2.0, 3, 1) - 0.5)
base = np.stack([0.150 * tone, 0.215 * tone, 0.300 * tone], -1)
col[:] = base
fu, fv = u - np.floor(u), (v + 0.5 * (np.floor(u).astype(np.int32) & 1)) % 1.0
edge = np.minimum(np.minimum(fu, 1 - fu) * 0.78, np.minimum(fv, 1 - fv) * 1.05)
line = aa(edge - 0.006, 0.004)
put(line, c=(0.035, 0.045, 0.06), r=0.6, h=0.18)
rivet = aa(np.abs(edge - 0.030) - 0.004, 0.003) * (((dle * 31 + AX * 17 + YY * 23) % 1.0) < 0.5)
put(rivet * (1 - line), c=base * 0.72, h=0.42)
# lighter upper panels on the spine and ridges
upper = np.clip(aa(dsp - 0.02, 0.04) + aa(dr + 0.06, 0.04), 0, 1)
put(upper * 0.75, c=base * 1.32 + np.array([0.02, 0.025, 0.03]))
put(upper * aa(np.abs(((YY + 6) % 0.92) - 0.46) - 0.006, 0.004), c=(0.035, 0.045, 0.06), h=0.18)
# ---- dark leading edges, trailing-edge surfaces ----
put(near * aa(dle - 0.17), c=np.array([0.030, 0.034, 0.042]) * (0.8 + 0.5 * noise(0.3, 3, 4))[..., None], r=0.5)
put(near * aa(dte - 0.05), c=(0.03, 0.034, 0.042), r=0.5)
put(on * aa(np.abs(dte - 0.62) - 0.008, 0.004) * (AX > 2.9), c=(0.02, 0.025, 0.03), h=0.1)      # elevon hinge
for xs_ in (3.9, 5.3):
    put(on * aa(np.abs(AX - xs_) - 0.007, 0.004) * aa(dte - 0.62), c=(0.02, 0.025, 0.03), h=0.1)
# ---- hot section: bare heat-stained metal round the three engines ----
hot = np.clip(aa(YY + 3.9, 0.25) * np.clip(aa(dr + 0.02, 0.05) + aa(dsp - 0.0, 0.05), 0, 1), 0, 1) * on
hn = noise(0.5, 4, 9, aniso=(0.3, 2.0))
k = np.clip((-3.9 - YY) / 1.7, 0, 1)[..., None]
ti = np.stack([0.34 + 0.10 * hn, 0.31 + 0.08 * hn, 0.29 + 0.06 * hn], -1)
tint = np.stack([0.27 + 0.08 * hn, 0.23 + 0.06 * hn, 0.33 + 0.12 * hn], -1)          # blue-violet temper colours toward the nozzles
put(hot, c=ti * (1 - k) + tint * k, r=0.30, m=0.92)
put(hot * aa(np.abs(((YY + 6) % 0.31) - 0.155) - 0.004, 0.003), c=(0.05, 0.05, 0.06), h=0.25)
# ---- canopy: gold-tinted glass in a dark frame ----
cy0, cy1 = CANOPY
cw = 0.40 * np.sqrt(np.clip(1 - ((YY - (cy0 + cy1) / 2) / ((cy1 - cy0) / 2)) ** 2, 0, 1)) ** 0.8 + 0.0
cm = aa(AX - cw, 0.008) * (YY > cy0) * (YY < cy1)
frame = aa(AX - cw - 0.06, 0.008) * (YY > cy0 - 0.06) * (YY < cy1 + 0.06)
put(frame, c=(0.03, 0.035, 0.045), r=0.4)
put(cm, c=(0.050, 0.036, 0.012), r=0.03, h=0.6)
bow = aa(np.abs(YY - 2.72) - 0.02, 0.006) * cm
put(bow, c=(0.03, 0.035, 0.045), r=0.4)
glass = np.maximum(glass, cm * (1 - bow))
# ---- intake gills on each ridge, access doors ----
gill = aa(dr + 0.16, 0.01) * (YY < 1.6) * (YY > 0.5) * aa(np.abs(((YY - 0.5) % 0.16) - 0.08) - 0.03, 0.006)
put(gill, c=(0.012, 0.014, 0.018), r=0.6, h=0.05)
# ---- cannon fairings ----
gd = np.maximum(np.abs(AX - GUN_X) - 0.13, np.maximum(GUN_Y0 + 0.1 - YY, YY - GUN_Y1 - 0.05))
gm = aa(gd)
put(gm, c=np.array([0.19, 0.20, 0.22]) * (0.8 + 0.4 * noise(0.2, 3, 12))[..., None], r=0.34, m=0.9)
# ---- edge lights: thin cyan strips, the old ship's glowing outline as real formation lighting ----
def strip(mask):
    global glow
    glow = np.maximum(glow, mask)
strip(on * aa(np.abs(dle - 0.24) - 0.016, 0.006) * (YY < 4.2))
strip(on * aa(np.abs(dte - 0.11) - 0.014, 0.006) * (AX > 3.0))
tipd = np.abs(AX - 6.45) - 0.014
strip(on * aa(tipd, 0.006) * (YY < -3.6))
strip(aa(np.abs(dr + 0.10) - 0.012, 0.006) * (YY < 3.6) * (YY > -3.7) * (AX > 1.0) * on)          # along each ridge
strip(aa(np.abs(AX - 0.20) - 0.012, 0.006) * (YY < 1.2) * (YY > -3.7))                          # twin lines down the spine
for (lx, ly) in ((1.05, -1.6), (2.55, -2.9)):                                                   # formation light panels
    strip(aa(np.maximum(np.abs(AX - lx) - 0.07, np.abs(YY - ly) - 0.17), 0.006))
put(glow, c=(0.10, 0.55, 0.75), r=0.25)
# ---- markings ----
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
cx = cairo.Context(surf)
cx.scale(1 / PX, 1 / PX); cx.translate(-X0, Y1); cx.scale(1, -1)


def text(s_, x0, y0, size, rot=0.0, rgb=(0.62, 0.68, 0.74), spacing=0.0, bold=True):
    cx.save(); cx.translate(x0, y0); cx.rotate(rot); cx.scale(1, -1)
    cx.select_font_face('DejaVu Sans', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    cx.set_font_size(size); cx.set_source_rgb(*rgb)
    px_ = 0.0
    for ch in s_:
        cx.move_to(px_, 0); cx.show_text(ch); px_ += cx.text_extents(ch)[4] + spacing
    cx.restore()


GREY = (0.60, 0.66, 0.72)
text('01', 3.05, -2.75, 0.62, rgb=GREY, spacing=0.05)
text('JJHQ', -4.30, -2.72, 0.40, rgb=GREY, spacing=0.04)
ex_, ey_, er = -3.05, -1.25, 0.46                                  # falcon-chevron roundel, low-visibility greys
cx.new_path(); cx.set_source_rgb(*GREY); cx.set_line_width(0.05); cx.arc(ex_, ey_, er, 0, 2 * math.pi); cx.stroke()
cx.move_to(ex_, ey_ + 0.30); cx.line_to(ex_ + 0.32, ey_ - 0.10); cx.line_to(ex_ + 0.18, ey_ - 0.24); cx.line_to(ex_ + 0.06, ey_ - 0.02)
cx.line_to(ex_, ey_ - 0.27); cx.line_to(ex_ - 0.06, ey_ - 0.02); cx.line_to(ex_ - 0.18, ey_ - 0.24); cx.line_to(ex_ - 0.32, ey_ - 0.10); cx.close_path(); cx.fill()
for sx in (-1, 1):
    cx.set_source_rgb(0.72, 0.10, 0.07); cx.set_line_width(0.014)
    cx.rectangle(sx * GUN_X - 0.34, GUN_Y1 - 1.0, 0.68, 0.16); cx.stroke()
    text('DANGER  CANNON', sx * GUN_X - 0.30, GUN_Y1 - 0.95, 0.07, rgb=(0.72, 0.10, 0.07))
    text('NO STEP', sx * 4.6 - 0.2, -3.05, 0.085, rgb=GREY)
    cx.set_source_rgb(0.80, 0.62, 0.08)                                # rescue arrows by the canopy
    cx.move_to(sx * 0.62, 2.20); cx.line_to(sx * 0.78, 2.28); cx.line_to(sx * 0.78, 2.23); cx.line_to(sx * 0.98, 2.23)
    cx.line_to(sx * 0.98, 2.17); cx.line_to(sx * 0.78, 2.17); cx.line_to(sx * 0.78, 2.12); cx.close_path(); cx.fill()
buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32) / 255.0
ma = buf[..., 3]
mrgb = np.where(ma[..., None] > 1e-4, buf[..., 2::-1] / np.maximum(ma[..., None], 1e-4), 0)
mrgb = np.where(mrgb <= 0.04045, mrgb / 12.92, ((mrgb + 0.055) / 1.055) ** 2.4)
ma = ma * (0.72 + 0.28 * (noise(0.07, 3, 31) > 0.35)) * on
col = col * (1 - ma[..., None]) + mrgb * ma[..., None]
# ---- wear: soot behind the cannons and round the nozzles, streaks trailing aft, chipped leading edges ----
soot = np.zeros((H, W), np.float32)
for sx in (-1, 1):
    soot = np.maximum(soot, 0.7 * np.exp(-((XX - sx * GUN_X) / 0.34) ** 2) * np.clip(1 - (GUN_Y1 - YY) / 2.6, 0, 1) * (YY < GUN_Y1 + 0.1) * (1 - gm))
soot = np.maximum(soot, 0.5 * np.clip((-4.6 - YY) / 0.9, 0, 1))
soot = np.clip(soot * (0.6 + 0.8 * noise(0.15, 3, 41)), 0, 1) * on * (1 - glow)
col = col * (1 - 0.8 * soot[..., None]) + np.array([0.02, 0.018, 0.016]) * 0.8 * soot[..., None] * 0.3
streak = noise(0.5, 4, 51, aniso=(0.10, 6.0))
grime = 1.0 - 0.30 * np.clip(noise(1.4, 4, 52) - 0.35, 0, 1) - 0.26 * np.clip(streak - 0.45, 0, 1) * 2
col *= np.where(glow > 0.3, 1.0, grime)[..., None]
chip = (noise(0.05, 3, 61) > 0.74) * near * aa(dle - 0.10) * 0.8
col = col * (1 - chip[..., None]) + np.array([0.36, 0.37, 0.38]) * chip[..., None]
metal = np.maximum(metal, chip * 0.9)

to_srgb = lambda a: np.where(np.clip(a, 0, 1) <= 0.0031308, np.clip(a, 0, 1) * 12.92, 1.055 * np.power(np.clip(a, 0, 1), 1 / 2.4) - 0.055)
cv2.imwrite(f'{outdir}/paint_col.png', (to_srgb(col)[..., ::-1] * 255 + 0.5).astype(np.uint8))
cv2.imwrite(f'{outdir}/paint_aux.png', (np.stack([metal, np.clip(height, 0, 1), np.clip(rough, 0, 1)], -1) * 255 + 0.5).astype(np.uint8))
cv2.imwrite(f'{outdir}/paint_aux2.png', (np.stack([glow, on, glass], -1) * 255 + 0.5).astype(np.uint8))     # R=glass G=on B=lights
prev = to_srgb(col + glow[..., None] * np.array([0.2, 0.8, 1.0]))
cv2.imwrite(f'{outdir}/paint_preview.jpg', cv2.resize((prev[..., ::-1] * 255).astype(np.uint8), (W // 4, H // 4), interpolation=cv2.INTER_AREA))
print('paint maps', W, H, round(PX * 1000, 1), 'mm/px')
