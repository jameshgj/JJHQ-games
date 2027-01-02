#!/usr/bin/env python3
"""ruler.py <jpg>: Level 15's borders found again on the finished picture by colour (method of the kit's checker_ruler.py:
a profile across each point, 3 samples along, Lab; peaks of the change within +-8 units; the clear peak nearest the border).
Offsets in level units, + = picture is right of / below the ground."""
import sys, json
import numpy as np
from PIL import Image
from skimage import color
TH = 2.0
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float) / 255
H, W, _ = im.shape; sx = W / 480; sy = H / 1040
lab = color.rgb2lab(im)
def prof(x, y, nx, ny, half=8, along=1.0, n=321):
    t = np.linspace(-half, half, n); tx, ty = -ny, nx
    acc = 0
    for a in (-along, 0, along):
        X = np.clip((x + a*tx + t*nx)*sx - 0.5, 0, W - 1.001); Y = np.clip((y + a*ty + t*ny)*sy - 0.5, 0, H - 1.001)
        x0 = X.astype(int); y0 = Y.astype(int); fx = (X - x0)[:, None]; fy = (Y - y0)[:, None]
        acc = acc + (lab[y0, x0]*(1-fx)*(1-fy) + lab[y0, x0+1]*fx*(1-fy) + lab[y0+1, x0]*(1-fx)*fy + lab[y0+1, x0+1]*fx*fy)
    return t, acc / 3
def edges(t, c):
    k = 6
    g = np.linalg.norm(c[2*k:] - c[:-2*k], axis=1); tt = t[k:-k]
    return [(float(tt[i]), float(g[i])) for i in range(1, len(g)-1) if g[i] >= g[i-1] and g[i] > g[i+1] and g[i] > TH]
def flat(y, a, b, step=2): return [(x, y, 0, 1) for x in np.arange(a, b + 0.01, step)]
def upright(x, a, b, step=2): return [(x, y, 1, 0) for y in np.arange(a, b + 0.01, step)]
def line(pts, step=2, trim=1.5):
    """points along a polyline, the normal turned to point down (or right, if the line is upright)"""
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = np.hypot(x1-x0, y1-y0); ux, uy = (x1-x0)/L, (y1-y0)/L; nx, ny = -uy, ux
        if ny < -1e-9 or (abs(ny) <= 1e-9 and nx < 0): nx, ny = -nx, -ny
        for s in np.arange(trim, L - trim + 0.01, step): out.append((x0 + s*ux, y0 + s*uy, nx, ny))
    return out
# the shaft's left side wobbles (its bank is not a crisp shape): its x is read from the ground itself, row by row
sys.path.insert(0, '/home/claude/work/critter/tools'); sys.dont_write_bytecode = True
import blueprint as BP
mat = BP.rasterise(json.load(open('/home/claude/work/critter/levels/waiting-pit/blueprint.json')), 480, 1040, 960, 2080)[0]
def bank(y):
    i = 100                          # x 50, inside the shaft
    while mat[int(y*2), i-1] == BP.AIR: i -= 1
    return i / 2
SEG = [   # from blueprint.json's crisp shapes
    ('shaft, left side', upright(30, 340, 358, 3) + [(bank(y), y, 1, 0) for y in np.arange(378, 646.01, 3)]),
    ('shaft, right side', upright(70, 334, 646, 3)),
    ('shaft, foot', flat(650, 34, 66)),
    ('hill floor, stone (x 70-96)', flat(330, 72, 94)),
    ('hill floor, snow (x 96-136)', flat(330, 98, 134)),
    ('hill floor, ice (x 136-214)', flat(330, 138, 206)),
    ('snow patch on the stone step-line', line([(96, 332), (96, 357)]) + line([(97, 359), (127, 390), (147, 402), (214, 420)], 3)),
    ('ice chute, top', line([(221, 330), (308, 376), (316, 392)], 3)),
    ('ice chute, underside', line([(225, 337), (307, 381), (316, 395)], 3)),
    ('hollow, stone floor', line([(214, 420), (310, 409)], 3)),
    ('hollow, left wall (x 214)', upright(214, 342, 416, 3)),
    ("way out: ice lip's face (x 318)", upright(318, 401, 408, 1)),
    ('shore', flat(400, 321, 375)),
    ('water, left side (x 378)', upright(378, 408, 424)),
    ('water, right side (x 423)', upright(423, 408, 424)),
    ('water, top (y 406)', flat(406, 380, 421)),
    ('water, bottom (y 426)', flat(426, 380, 421)),
    ('hole, left side (x 445)', upright(445, 422, 480)),
    ('hole, right side (x 462)', upright(462, 404, 496)),
    ('second chute, top', line([(445, 483.9), (425, 495), (403, 508.6), (381, 519.3), (357, 534), (330, 548)])),
    ('ice wall (x 302)', upright(302, 576, 589, 1)),
    ('cellar floor (y 575)', flat(575, 130, 298, 3)),
    ("slab's underside (y 593)", flat(593, 120, 286, 3)),
]
print('Two edges per border: NEAR = the clear edge (at least 0.35 of the strongest, as checker_ruler.py) nearest the map\'s line; STRONG = the strongest one.')
print('%-32s %4s %4s | %6s %6s %-14s | %6s %6s %-14s | %4s' % ('border', 'n', 'found', 'median', 'worst', 'at (x, y)', 'median', 'worst', 'at (x, y)', '>3u'))
total = over = 0; near_of = {}
def col(got):
    o = np.array([g[0] for g in got]); w = got[int(np.argmax(np.abs(o)))]
    return '%+6.2f %+6.2f (%5.1f,%6.1f)' % (np.median(o), w[0], w[1], w[2])
for name, pts in SEG:
    near, strong = [], []
    for x, y, nx, ny in pts:
        t, c = prof(x, y, nx, ny); e = edges(t, c)
        if not e: continue
        top = max(e, key=lambda q: q[1])
        strong.append((top[0], x, y))
        near.append((min((q for q in e if q[1] >= 0.35*top[1]), key=lambda q: abs(q[0]))[0], x, y))
    if not near: print('%-32s %4d    0  NO EDGE FOUND' % (name, len(pts))); continue
    near_of[name] = float(np.median([g[0] for g in near]))
    n3 = sum(abs(g[0]) > 3 for g in near); total += len(pts); over += n3
    print('%-32s %4d %4d | %s | %s | %4d' % (name, len(pts), len(near), col(near), col(strong), n3))
print('all: %d points, %d with the nearest edge over 3 units' % (total, over))

# ---- the way out: the two real corners, and where the picture has them
from scipy.ndimage import label
P = sx
L = lab[:, :, 0] > 72          # lit ice and snow against the shaded air behind (air there is L 60 to 68, ice 75 and more)
wx0, wy0, wx1, wy1 = [int(v*P) for v in (296, 372, 322, 397)]
blob, _ = label(L[wy0:wy1, wx0:wx1])
own = np.bincount(blob[int(378*P)-wy0:int(384*P)-wy0, int(298*P)-wx0:int(312*P)-wx0].ravel()); own[0] = 0     # the piece that is the chute's ice
j, i = np.nonzero(blob == own.argmax())
k = int(np.argmax(i + j)); foot = ((wx0 + i[k] + 0.5)/P, (wy0 + j[k] + 0.5)/P)
def med(pts):
    got = []
    for x, y, nx, ny in pts:
        t, c = prof(x, y, nx, ny); e = edges(t, c)
        if e:
            top = max(q[1] for q in e); got.append(min((q for q in e if q[1] >= 0.35*top), key=lambda q: abs(q[0]))[0])
    return float(np.median(got))
corner = (318 + med(upright(318, 401, 408, 1)), 400 + med(flat(400, 320, 326, 1)))
print('way out, corners (drawn against real; + = right / below):')
dx, dy = foot[0]-318, foot[1]-395
print("  plate's foot    real (318, 395)  drawn (%.1f, %.1f)  off x %+.1f, y %+.1f, distance %.1f units" % (*foot, dx, dy, np.hypot(dx, dy)))
print("  shore's corner  real (318, 400)  drawn face x %.1f (%+.1f). In y the nearest clear line over x 320-326 is %.1f (%+.1f): the far edge of the lit top;" % (corner[0], corner[0]-318, corner[1], corner[1]-400))
print("                  the front edge at y 400 has no line of its own (top and face blend), so the corner's height cannot be measured")
