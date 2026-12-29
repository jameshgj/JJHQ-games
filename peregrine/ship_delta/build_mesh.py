"""Delta fighter airframe: signed-distance shapes -> marching cubes. usage: build_mesh.py <voxel> <out.npz> [game]
'game' adds round engine barrels that stand proud above and below, for the real-time model (see game_mesh.py)."""
import sys, time
import numpy as np
from skimage import measure
from geom import *

vox = float(sys.argv[1]) if len(sys.argv) > 1 else 0.04
out = sys.argv[2] if len(sys.argv) > 2 else 'mesh.npz'
GAME = len(sys.argv) > 3 and sys.argv[3] == 'game'
if GAME:
    import geom; geom.use_game(); from geom import *
    ENGINES, GUN_X, Y_TAIL_C, Y_TAIL_S = GAME_ENGINES, GAME_GUN_X, GAME_ENGINES[0][2], GAME_ENGINES[1][2]
t0 = time.time()
xs = np.arange(-2 * vox, 7.0, vox, dtype=np.float32)
ys = np.arange(-6.3, 7.45, vox, dtype=np.float32)
zs = np.arange(-1.0 if GAME else -0.85, 1.35, vox, dtype=np.float32)
X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
print('grid', X.shape, round(X.size / 1e6, 1), 'M')


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def normalize(g):
    gx, gy, gz = np.gradient(g, vox)
    return g / np.sqrt(gx * gx + gy * gy + gz * gz + 1e-12)


ax = np.abs(X)
# ---- wing / body slab from the planform ----
d2 = plan_d2(xs[:, None].astype(np.float64), ys[None, :].astype(np.float64))
inner = np.clip(-d2, 0, None)
tmax = wing_tmax(xs.astype(np.float64))[:, None]
tmin = 0.028
t2 = tmin + (tmax - tmin) * (1 - np.exp(-inner / 0.50))
zm = wing_zmid(xs.astype(np.float64))[:, None] * np.ones((1, len(ys)))
d2 = d2[:, :, None].astype(np.float32); t2 = t2[:, :, None].astype(np.float32); zm = zm[:, :, None].astype(np.float32)
dz = np.abs(Z - zm) - t2
rr = tmin
qx = np.maximum(d2 + rr, 0); qz = np.maximum(dz + rr, 0)
d = np.sqrt(qx * qx + qz * qz) + np.minimum(np.maximum(d2 + rr, dz + rr), 0) - rr
del qx, qz, dz

# ---- centre spine: superellipse sections along the keel ----
y1 = ys.astype(np.float64)
w = spine_w(y1)[None, :, None].astype(np.float32)
zt = spine_zt(y1)[None, :, None].astype(np.float32)
zb = spine_zb(y1)[None, :, None].astype(np.float32)
zc = 0.05
up = Z >= zc
g = np.where(up, (ax / w) ** 2.2 + (np.abs(Z - zc) / (zt - zc)) ** 2.2, (ax / (w * 1.25)) ** 3.0 + (np.abs(Z - zc) / (zc - zb)) ** 3.0) - 1.0
d_sp = np.maximum(normalize(g), -0.6).astype(np.float32)   # the estimate blows up on the axis, so cap it
nose = np.clip((Y - (Y_SP1 - 1.0)) / 1.0, 0, 1)
d_sp = d_sp + nose * nose * 1.3                      # fade the spine out into the notch
d = smin(d, d_sp, 0.30)
del g, up, d_sp, nose

# ---- side ridges: tapered tubes from the prong tips to the side engines ----
d_r = np.full(X.shape, 1e9, np.float32)
for i in range(len(RIDGE) - 1):
    a, b = RIDGE[i], RIDGE[i + 1]
    pa = np.array([a[0], a[1], a[2]]); pb = np.array([b[0], b[1], b[2]])
    ba = pb - pa
    px, py, pz = ax - pa[0], Y - pa[1], (Z - pa[2]) / RIDGE_ZS
    h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2] / 1.0) / (ba @ ba), 0, 1)
    r = a[3] + (b[3] - a[3]) * h
    seg = np.sqrt((px - ba[0] * h) ** 2 + (py - ba[1] * h) ** 2 + (pz - ba[2] * h) ** 2) - r
    d_r = smin(d_r, seg.astype(np.float32), 0.12)
    del px, py, pz, h, r, seg
d = smin(d, d_r * RIDGE_ZS, 0.26)
del d_r

# ---- wing-root cannon fairings ----
gz = 0.16
py = np.clip(Y, GUN_Y0, GUN_Y1)
d_g = np.sqrt((ax - GUN_X) ** 2 + (Y - py) ** 2 + ((Z - gz) / 0.8) ** 2) - 0.17
d = smin(d, d_g.astype(np.float32), 0.16)
del d_g, py

if GAME:
    for (ex, ez, ey, er) in ENGINES[::2]:                 # a barrel round each engine, tapering into the body, and a belly keel under it
        y0 = ey + (3.0 if ex else 2.5)
        rad = np.sqrt((ax - ex) ** 2 + (Z - ez) ** 2)
        d_b = np.maximum(rad - er - 0.05 * np.clip((Y - ey) / 2.0, 0, 1), Y - y0 + 0.9 * np.clip(rad - er + 0.35, 0, None))
        d = smin(d, d_b.astype(np.float32), 0.05)
    del rad, d_b
# ---- flat engine faces ----
cut = np.where(ax < (0.76 if GAME else 0.84), Y_TAIL_C - Y, Y_TAIL_S - Y).astype(np.float32)
d = smax(d, cut, 0.03)
# shallow wells for the three nozzles
for (ex, ez, ey, er) in ENGINES:
    if ex < 0:
        continue
    rad = np.sqrt((ax - ex) ** 2 + (Z - ez) ** 2)
    well = np.maximum(rad - er * (0.90 if GAME else 0.86), np.abs(Y - ey) - 0.22)
    d = smax(d, -well.astype(np.float32), 0.025)
    del rad, well

print('sdf', round(time.time() - t0, 1), 's')
verts, faces, normals, _ = measure.marching_cubes(d, level=0.0, spacing=(vox, vox, vox))
verts += np.array([xs[0], ys[0], zs[0]], dtype=np.float32)
normals = -normals
verts[:, 0] = np.maximum(verts[:, 0], 0.0)
v0, v1, v2 = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
faces = faces[np.linalg.norm(np.cross(v1 - v0, v2 - v0), axis=1) > 1e-9]
vm = verts.copy(); vm[:, 0] *= -1
nm = normals.copy(); nm[:, 0] *= -1
V = np.vstack([verts, vm]); N = np.vstack([normals, nm]); F = np.vstack([faces, faces[:, ::-1] + len(verts)])
np.savez(out, verts=V.astype(np.float32), faces=F.astype(np.int32), normals=N.astype(np.float32), vox=vox)
print('saved', out, V.shape, F.shape, round(time.time() - t0, 1), 's', 'bbox', V.min(0).round(2), V.max(0).round(2))
