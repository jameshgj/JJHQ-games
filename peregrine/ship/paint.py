"""Top-projected paint maps for the Peregrine: colour, roughness, height, metal, glass.
Everything is placed from geom.py so paint lines up with the structure.
usage: python3 paint.py <outdir> [scale]
"""
import sys, math
import numpy as np
import cv2
import cairocffi as cairo
from geom import *

outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
X0, X1, Y0, Y1 = -6.3, 6.3, -8.0, 8.0
W, H = int(3276 * S), int(4160 * S)
PX = (X1 - X0) / W                       # metres per pixel
rng = np.random.default_rng(7)
x = (X0 + (np.arange(W) + 0.5) * PX).astype(np.float32)
y = (Y1 - (np.arange(H) + 0.5) * (Y1 - Y0) / H).astype(np.float32)
XX, YY = np.meshgrid(x, y)
AX = np.abs(XX)


def aa(d, w=None):
    w = w or PX * 1.2
    return np.clip(0.5 - d / w, 0, 1).astype(np.float32)


def noise(scale_m, octaves=4, seed=0, aniso=(1, 1)):
    r = np.random.default_rng(seed)
    out = np.zeros((H, W), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = scale_m / (2 ** o)
        nw = max(2, int((X1 - X0) / (s * aniso[0])) + 2)
        nh = max(2, int((Y1 - Y0) / (s * aniso[1])) + 2)
        g = r.random((nh, nw)).astype(np.float32)
        out += amp * cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)
        tot += amp
        amp *= 0.5
    return out / tot


RT = rng.random((1024, 1024)).astype(np.float32)


def cells(cw, ch, brick=True, ox=0.0, oy=0.0):
    """Cell grid: returns per-cell random [0,1) and distance-to-edge (m)."""
    v = (YY - oy) / ch
    iy = np.floor(v).astype(np.int32)
    u = (XX - ox) / cw + (0.5 * (iy & 1) if brick else 0.0)
    ix = np.floor(u).astype(np.int32)
    fu, fv = u - ix, v - iy
    edge = np.minimum(np.minimum(fu, 1 - fu) * cw, np.minimum(fv, 1 - fv) * ch)
    return RT[iy % 1024, ix % 1024], edge.astype(np.float32)


# ---------------- zones ----------------
fw = fus_w(y.astype(np.float64)).astype(np.float32)[:, None]
d2w = wing_d2(XX.astype(np.float64), YY.astype(np.float64)).astype(np.float32)
dle = sd_polyline(AX.astype(np.float64), YY.astype(np.float64), WING_LE).astype(np.float32)
dte = np.minimum(sd_polyline(AX, YY, WING_TE[0]), sd_polyline(AX, YY, WING_TE[1])).astype(np.float32)
in_wing = aa(d2w)
near_wing = aa(d2w - 0.16)
in_fus = aa(AX - fw) * ((YY > Y_TAIL - 0.02) & (YY < Y_NOSE + 0.05))
on_ship = np.clip(in_wing + in_fus, 0, 1)

col = np.zeros((H, W, 3), np.float32)
rough = np.full((H, W), 0.78, np.float32)
height = np.full((H, W), 0.5, np.float32)
metal = np.zeros((H, W), np.float32)
glass = np.zeros((H, W), np.float32)


def put(mask, c=None, r=None, m=None, h=None):
    global col, rough, metal, height
    mk = mask[..., None] if mask.ndim == 2 else mask
    if c is not None:
        cc = np.asarray(c, np.float32)
        if cc.ndim == 1:
            cc = cc[None, None, :]
        elif cc.ndim == 2:
            cc = cc[..., None]
        col = col * (1 - mk) + cc * mk
    if r is not None:
        rough = rough * (1 - mask) + r * mask
    if m is not None:
        metal = metal * (1 - mask) + m * mask
    if h is not None:
        height = height * (1 - mask) + h * mask


# ---- a. white quilted blankets (patchwork panels) ----
rnd, edge = cells(0.78, 0.52)
tint = 0.775 + 0.07 * (rnd - 0.5) + 0.05 * (noise(2.5, 3, 1) - 0.5)
warm = 0.5 + 0.5 * (RT[(np.floor(YY / 0.52).astype(np.int32) * 7) % 1024, (np.floor(XX / 0.78).astype(np.int32) * 3) % 1024] - 0.5)
base = np.stack([tint * 1.0, tint * (0.985 - 0.01 * warm), tint * (0.945 - 0.05 * warm)], -1)
col[:] = base
seam = aa(edge - 0.007, 0.006)
put(seam, c=base * 0.52, r=0.9, h=0.25)
# quilting stitch pattern (5 cm diamonds) as height only
q = (np.sin((XX + YY) * (2 * math.pi / 0.07)) * np.sin((XX - YY) * (2 * math.pi / 0.07)))
height += (0.06 * q * (1 - seam)).astype(np.float32)


def tiles(mask, c0, c1, size=0.152, gap=0.004, r=0.3, dark_frac=0.07, dark=0.5, light_frac=0.05, light=1.6, seed=3):
    """Ceramic tile field: per-tile tone, thin gaps, a few replaced (odd) tiles."""
    rnd, edge = cells(size, size, brick=True, ox=0.03 * seed, oy=0.02 * seed)
    tone = c0 + (c1 - c0) * rnd
    odd = rnd2 = RT[(np.floor(YY / size).astype(np.int32) * 13 + seed) % 1024, (np.floor(XX / size + 0.5 * (np.floor(YY / size).astype(np.int32) & 1)).astype(np.int32) * 29 + seed) % 1024]
    tone = np.where(odd < dark_frac, tone * dark, tone)
    tone = np.where(odd > 1 - light_frac, tone * light, tone)
    g = aa(edge - gap, 0.004)
    tone = tone * (1 - 0.6 * g)
    put(mask, c=np.stack([tone, tone, tone * 1.02], -1), r=r, h=0.5)
    global height
    height = height - 0.22 * g * mask


# ---- b. wing: grey-white tiles behind the leading edge; slate 'hand' panels ----
outer = aa(-(AX - 3.55), 0.02) * in_wing                # outboard of the wrist
tiles(outer * aa(-(dle - 0.34)) , 0.27, 0.33, r=0.40, dark_frac=0.07, dark=0.72, light_frac=0.025, light=1.22, seed=5)
band = in_wing * aa(dle - 0.95) * aa(-(dle - 0.34)) * (1 - outer)
tiles(band, 0.60, 0.70, r=0.45, dark_frac=0.03, dark=0.75, light_frac=0.0, seed=9)

# ---- c. black heat-shield tiles + reinforced leading edge ----
blk = near_wing * aa(dle - 0.34)
tiles(blk, 0.022, 0.050, r=0.26, dark_frac=0.10, dark=0.45, light_frac=0.06, light=2.6, seed=1)
rcc = near_wing * aa(dle - 0.11)
segs = np.abs(((YY * 0.6 + AX * 0.8) / 0.42) % 1.0 - 0.5) * 0.42
put(rcc, c=np.array([0.085, 0.087, 0.09]) * (0.85 + 0.3 * noise(0.6, 3, 4))[..., None], r=0.48, h=0.55)
put(rcc * aa(-(segs - 0.203), 0.004), c=(0.02, 0.02, 0.02), h=0.3)

# ---- d. trailing edges and elevon hinge lines ----
put(near_wing * aa(dte - 0.09) * (1 - aa(dle - 0.34)), c=(0.03, 0.03, 0.032), r=0.3)
def seg_frame(p0, p1):
    """Along/perpendicular coordinates of |x|,y relative to segment p0->p1 (perp > 0 = wing side)."""
    ex, ey = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(ex, ey)
    ex, ey = ex / L, ey / L
    wx, wy = AX - p0[0], YY - p0[1]
    return wx * ex + wy * ey, wx * (-ey) + wy * ex, L


for (p0, p1, off, t0, t1) in ((WING[6], WING[7], 0.62, 0.04, 0.93), (WING[8], WING[9], 0.72, 0.05, 0.58)):
    al, pe_, L = seg_frame(p0, p1)
    pe_ = np.abs(pe_)
    span = aa(-(al - t0 * L), 0.006) * aa(al - t1 * L, 0.006)
    hl = in_wing * span * aa(np.abs(pe_ - off) - 0.009, 0.005)
    put(hl, c=(0.03, 0.03, 0.03), r=0.6, h=0.1)
    for tt in (t0, t1, 0.5 * (t0 + t1)):
        cut = in_wing * aa(np.abs(al - tt * L) - 0.008, 0.005) * aa(pe_ - off)
        put(cut, c=(0.03, 0.03, 0.03), r=0.6, h=0.1)

# ---- e. fuselage top: payload bay doors ----
door = aa(AX - 0.90) * aa(YY - 2.90) * aa(-3.70 - YY)
dt = 0.84 + 0.03 * (noise(1.2, 3, 11) - 0.5)
put(door, c=np.stack([dt, dt, dt * 0.99], -1), r=0.55, h=0.5)
ribs = 0.5 + 0.5 * np.sin(YY * (2 * math.pi / 0.11))
height += (0.05 * ribs * door).astype(np.float32)
lines = np.zeros((H, W), np.float32)
lines = np.maximum(lines, aa(np.abs(XX) - 0.007, 0.005) * door)
lines = np.maximum(lines, aa(np.abs(AX - 0.90) - 0.011, 0.005) * aa(YY - 2.92) * aa(-3.72 - YY))
for ys_ in (-3.70, -2.05, -0.40, 1.25, 2.90):
    lines = np.maximum(lines, aa(np.abs(YY - ys_) - 0.008, 0.005) * aa(AX - 0.91))
put(lines, c=(0.035, 0.035, 0.035), r=0.7, h=0.05)
latch = aa(np.abs(XX) - 0.035) * aa(np.abs(((YY + 3.7) % 0.41) - 0.2) - 0.05) * door
put(latch, c=(0.22, 0.22, 0.23), r=0.4, m=0.7)
hfair = aa(np.abs(AX - 0.90) - 0.045) * aa(np.abs(((YY + 3.7) % 1.1) - 0.55) - 0.09) * aa(YY - 2.9) * aa(-3.7 - YY)
put(hfair, c=(0.5, 0.5, 0.5), r=0.4, m=0.5, h=0.75)

# ---- f. nose: dark hood, wrap windows, overhead windows ----
hood = in_fus * aa(-(YY - (5.72 + 0.025 * np.sin(XX * 9.0))))
tiles(hood, 0.024, 0.055, r=0.25, dark_frac=0.10, dark=0.5, light_frac=0.05, light=2.4, seed=2)
cap = in_fus * aa(-(YY - 6.42))
put(cap, c=np.array([0.075, 0.077, 0.08]) * (0.85 + 0.3 * noise(0.5, 3, 5))[..., None], r=0.5)
wy0, wy1 = 4.42, 5.02
wsur = in_fus * aa(AX - (0.86 * fw + 0.03)) * aa(YY - (wy1 + 0.13)) * aa((wy0 - 0.13) - YY)
tiles(wsur, 0.022, 0.05, r=0.25, dark_frac=0.08, dark=0.5, light_frac=0.04, light=2.2, seed=4)
tw = XX / np.maximum(0.80 * fw, 1e-3)
pane = aa(np.abs(tw) - 1.0, 0.02) * aa(YY - wy1) * aa(wy0 - YY)
for ft in (0.0, 0.37, -0.37, 0.72, -0.72):
    pane = pane * (1 - aa(np.abs(tw - ft) * 0.80 * fw - 0.028, 0.006))
put(pane, c=(0.012, 0.014, 0.018), r=0.03, h=0.42)
glass = np.maximum(glass, pane)
for sx in (-1, 1):
    dx = np.abs(XX - sx * 0.33) - 0.17
    dy = np.abs(YY - 3.66) - 0.19
    dbox = np.sqrt(np.maximum(dx + 0.04, 0) ** 2 + np.maximum(dy + 0.04, 0) ** 2) + np.minimum(np.maximum(dx + 0.04, dy + 0.04), 0) - 0.04
    put(aa(dbox - 0.06), c=(0.03, 0.03, 0.032), r=0.3)
    put(aa(dbox), c=(0.012, 0.014, 0.018), r=0.03, h=0.42)
    glass = np.maximum(glass, aa(dbox))
# yellow 'cere' band behind the hood (falcon marking, real high-vis paint)
cere = in_fus * aa(np.abs(YY - 5.62 - 0.025 * np.sin(XX * 9.0)) - 0.06)
put(cere, c=(0.83, 0.60, 0.05), r=0.5)

# ---- g. pods: white tiles, thruster ports, soot ----
pe = np.sqrt(((AX - POD_C[0]) / 0.50) ** 2 + ((YY - POD_C[1]) / 1.85) ** 2)
podm = aa((pe - 1.0) * 0.5) * aa(-(YY - (Y_TAIL - 0.02)))
tiles(podm, 0.62, 0.72, r=0.42, dark_frac=0.05, dark=0.7, light_frac=0.0, seed=6)
tiles(podm * aa(YY + 5.95), 0.05, 0.12, r=0.3, dark_frac=0.1, dark=0.5, light_frac=0.05, light=2.0, seed=8)
soot = np.zeros((H, W), np.float32)
ports = np.zeros((H, W), np.float32)


def port(cx, cy, rx=0.055, ry=0.075, streak=0.55, both=True):
    global soot, ports
    for sx in ((-1, 1) if both else (1,)):
        e = np.sqrt(((XX - sx * cx) / rx) ** 2 + ((YY - cy) / ry) ** 2)
        ports = np.maximum(ports, aa((e - 1) * rx))
        halo = np.exp(-np.clip(e - 1, 0, None) * 1.4)
        tail = np.exp(-((XX - sx * cx) / (rx * 1.6)) ** 2) * np.clip(1 - (cy - YY) / streak, 0, 1) * (YY < cy)
        soot = np.maximum(soot, np.maximum(0.8 * halo, 0.6 * tail))


for dxp in (-0.17, 0.0, 0.17):
    port(POD_C[0] + dxp, -5.55)
port(POD_C[0] + 0.30, -4.75, 0.05, 0.065, 0.3)
port(POD_C[0] + 0.30, -4.50, 0.05, 0.065, 0.3)
for dxp in (0.0, 0.2):
    port(dxp, 5.32, 0.05, 0.065, 0.25, both=True)

# ---- gun pods: bare alloy fairings with heat tint ----
gd = np.maximum(np.abs(AX - WRIST[0]) - 0.15, np.maximum(GUN_Y0 + 0.1 - YY, YY - GUN_Y1 - 0.02))
gm = aa(gd)
gtone = 0.30 + 0.10 * (noise(0.3, 3, 21) - 0.5)
heat = np.clip((YY - 2.6) / 0.9, 0, 1)[..., None]
gcol = np.stack([gtone, gtone, gtone * 1.03], -1) * (1 - heat) + np.stack([gtone * 0.95, gtone * 0.72, gtone * 0.55], -1) * heat
put(gm, c=gcol, r=0.36, m=0.9, h=0.5)
put(gm * aa(np.abs(((YY - GUN_Y0) % 0.42) - 0.21) - 0.006, 0.004), c=(0.04, 0.04, 0.04), h=0.2)
for sx in (-1, 1):
    e = np.exp(-((XX - sx * WRIST[0]) / 0.30) ** 2) * np.clip(1 - (GUN_Y1 - YY) / 2.4, 0, 1) * (YY < GUN_Y1 + 0.1)
    soot = np.maximum(soot, 0.55 * e * in_wing * (1 - gm))

# ---- h. markings (cairo, metric coordinates) ----
surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
cx = cairo.Context(surf)
cx.scale(1 / PX, 1 / PX)
cx.translate(-X0, Y1)
cx.scale(1, -1)                      # now x right (m), y forward (m)


def text(s, x0, y0, size, rot=0.0, font='DejaVu Sans', bold=True, rgb=(0.03, 0.03, 0.035), spacing=0.0):
    cx.save()
    cx.translate(x0, y0)
    cx.rotate(rot)
    cx.scale(1, -1)
    cx.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    cx.set_font_size(size)
    cx.set_source_rgb(*rgb)
    px_ = 0.0
    for ch in s:
        cx.move_to(px_, 0)
        cx.show_text(ch)
        px_ += cx.text_extents(ch)[4] + spacing
    cx.restore()


# ship name on the right wing, registration + emblem on the left (read from behind)
text('PEREGRINE', 1.36, -0.52, 0.285, rot=0.0, spacing=0.022)
text('01', 1.62, -1.95, 0.66, rot=0.0, spacing=0.05)
text('JJHQ', -2.86, -1.78, 0.44, rot=0.0, spacing=0.04)
# emblem: stooping-falcon chevron in a ring (original mark)
ex_, ey_, er = -2.12, -0.35, 0.50
cx.set_source_rgb(0.05, 0.10, 0.22); cx.arc(ex_, ey_, er, 0, 2 * math.pi); cx.fill()
cx.set_source_rgb(0.88, 0.87, 0.84); cx.arc(ex_, ey_, er * 0.86, 0, 2 * math.pi); cx.fill()
cx.set_source_rgb(0.05, 0.10, 0.22)
cx.move_to(ex_, ey_ + 0.34); cx.line_to(ex_ + 0.36, ey_ - 0.10); cx.line_to(ex_ + 0.20, ey_ - 0.26)
cx.line_to(ex_ + 0.07, ey_ - 0.02); cx.line_to(ex_, ey_ - 0.30); cx.line_to(ex_ - 0.07, ey_ - 0.02)
cx.line_to(ex_ - 0.20, ey_ - 0.26); cx.line_to(ex_ - 0.36, ey_ - 0.10); cx.close_path(); cx.fill()
cx.set_source_rgb(0.83, 0.60, 0.05); cx.arc(ex_, ey_ + 0.12, 0.05, 0, 2 * math.pi); cx.fill()
# small stencils and walk lines
for sx in (-1, 1):
    cx.set_source_rgb(0.03, 0.03, 0.035)
    cx.set_line_width(0.012)
    cx.rectangle(sx * 1.25 - 0.22, 0.55, 0.44, 0.20); cx.stroke()
    text('NO STEP', sx * 1.25 - 0.18, 0.61, 0.075, bold=True)
    text('HOIST', sx * 2.55 - 0.12, 1.55, 0.07)
    cx.set_source_rgb(0.62, 0.08, 0.05)
    cx.set_line_width(0.014)
    cx.rectangle(sx * 2.95 - 0.25 if sx > 0 else sx * 2.95 - 0.25, 1.15, 0.50, 0.16); cx.stroke()
    text('DANGER  CANNON', sx * 2.95 - 0.22, 1.20, 0.055, rgb=(0.62, 0.08, 0.05))
    # yellow rescue arrow by the overhead windows
    cx.set_source_rgb(0.83, 0.60, 0.05)
    cx.move_to(sx * 0.66, 3.50); cx.line_to(sx * 0.82, 3.58); cx.line_to(sx * 0.82, 3.53); cx.line_to(sx * 1.00, 3.53)
    cx.line_to(sx * 1.00, 3.47); cx.line_to(sx * 0.82, 3.47); cx.line_to(sx * 0.82, 3.42); cx.close_path(); cx.fill()
text('RESCUE', 0.70, 3.33, 0.06, rgb=(0.83, 0.60, 0.05))
text('RESCUE', -1.00, 3.33, 0.06, rgb=(0.83, 0.60, 0.05))
buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32) / 255.0
ma = buf[..., 3]
mrgb = np.where(ma[..., None] > 1e-4, buf[..., 2::-1] / np.maximum(ma[..., None], 1e-4), 0)
mrgb = np.where(mrgb <= 0.04045, mrgb / 12.92, ((mrgb + 0.055) / 1.055) ** 2.4)     # sRGB paint -> linear
wear = 0.75 + 0.25 * (noise(0.08, 3, 31) > 0.33)          # chipped paint
ma = ma * wear * on_ship
col = col * (1 - ma[..., None]) + mrgb * ma[..., None]
rough = rough * (1 - ma) + 0.55 * ma

# ---- ports + soot + weathering ----
put(ports, c=(0.01, 0.01, 0.01), r=0.5, h=0.0)
soot = np.clip(soot * (0.6 + 0.8 * noise(0.15, 3, 41)), 0, 1) * (1 - ports) * on_ship
col = col * (1 - 0.82 * soot[..., None]) + np.array([0.03, 0.025, 0.02]) * (0.82 * soot[..., None]) * 0.2
rough = rough + 0.1 * soot
streak = noise(0.5, 4, 51, aniso=(0.12, 6.0))
grime = 1.0 - 0.30 * np.clip(noise(1.6, 4, 52) - 0.35, 0, 1) - 0.24 * np.clip(streak - 0.45, 0, 1) * 2
aft = np.exp(-np.clip(YY + 6.5, 0, None) / 1.5) * (0.6 + 0.8 * noise(0.5, 3, 61))
grime = grime * (1 - 0.30 * np.clip(aft, 0, 1))
runs = np.clip(noise(0.9, 4, 62, aniso=(0.05, 4.0)) - 0.60, 0, 1) * 2.5            # thin dark runs trailing aft
grime = grime * (1 - 0.22 * runs)
luma = col.mean(-1)
col *= np.where(luma > 0.2, grime, 1.0)[..., None]
brown = np.clip(1 - grime, 0, 1)[..., None] * np.where(luma > 0.2, 1.0, 0.0)[..., None]
col = col * (1 - brown) + col * np.array([1.0, 0.90, 0.74]) * brown
chalk = np.clip(noise(0.35, 4, 53, aniso=(0.2, 3.0)) - 0.52, 0, 1) * 2.2          # pale deposits on black tile
col += (np.where(luma < 0.12, 1.0, 0.0) * chalk * 0.10)[..., None]


def to_srgb(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * np.power(a, 1 / 2.4) - 0.055)


cv2.imwrite(f'{outdir}/paint_col.png', (to_srgb(col)[..., ::-1] * 255 + 0.5).astype(np.uint8))
aux = np.stack([metal, np.clip(height, 0, 1), np.clip(rough, 0, 1)], -1)      # BGR -> R=rough G=height B=metal
cv2.imwrite(f'{outdir}/paint_aux.png', (aux * 255 + 0.5).astype(np.uint8))
aux2 = np.stack([np.zeros_like(glass), on_ship, glass], -1)                 # R=glass G=on-ship
cv2.imwrite(f'{outdir}/paint_aux2.png', (aux2 * 255 + 0.5).astype(np.uint8))
prev = cv2.resize((to_srgb(col)[..., ::-1] * 255).astype(np.uint8), (W // 4, H // 4), interpolation=cv2.INTER_AREA)
cv2.imwrite(f'{outdir}/paint_preview.jpg', prev)
print('paint maps', W, H, 'px', round(PX * 1000, 2), 'mm/px')
