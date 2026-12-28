"""Build the Peregrine airframe from signed-distance shapes -> marching cubes.
usage: python3 build_mesh.py <voxel_m> <out.npz>
"""
import sys, time
import numpy as np
from skimage import measure
from geom import *

vox = float(sys.argv[1]) if len(sys.argv) > 1 else 0.04
out = sys.argv[2] if len(sys.argv) > 2 else 'ship_mesh.npz'
t0 = time.time()

# half model (x >= 0), mirrored afterwards
xs = np.arange(-2 * vox, 6.3, vox, dtype=np.float32)
ys = np.arange(-8.0, 7.5, vox, dtype=np.float32)
zs = np.arange(-1.35, 2.75, vox, dtype=np.float32)
X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
print('grid', X.shape, X.size / 1e6, 'M')


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def normalize(g):
    gx, gy, gz = np.gradient(g, vox)
    return g / np.sqrt(gx * gx + gy * gy + gz * gz + 1e-12)


# ---- fuselage: superellipse sections, flatter below the chine ----
y1 = ys.astype(np.float64)
w = fus_w(y1)[None, :, None].astype(np.float32)
zc = fus_zc(y1)[None, :, None].astype(np.float32)
hu = (fus_ztop(y1) - fus_zc(y1))[None, :, None].astype(np.float32)
hl = (fus_zc(y1) - fus_zbot(y1))[None, :, None].astype(np.float32)
dz = Z - zc
ax = np.abs(X)
up = dz >= 0
g = np.where(up,
             (ax / w) ** 2.35 + (np.abs(dz) / hu) ** 2.35,
             (ax / w) ** 3.6 + (np.abs(dz) / hl) ** 3.6) - 1.0
g = np.where(Y > Y_NOSE, np.maximum(g, (Y - Y_NOSE) * 4.0), g)
d_fus = normalize(g).astype(np.float32)
del g, up

# ---- pods (OMS-style nacelles on the aft shoulders) ----
e = np.sqrt(((ax - POD_C[0]) / POD_R[0]) ** 2 + ((Y - POD_C[1]) / POD_R[1]) ** 2 + ((Z - POD_C[2]) / POD_R[2]) ** 2)
d_pod = ((e - 1.0) * POD_R.min()).astype(np.float32)
del e
d = smin(d_fus, d_pod, 0.22)
del d_fus, d_pod

# ---- wing ----
d2 = wing_d2(xs[:, None].astype(np.float64), ys[None, :].astype(np.float64)) - 0.0
inner = np.clip(-d2, 0, None)
tmax = wing_tmax(xs.astype(np.float64))[:, None]
tmin = 0.045
# chordwise fullness: fuller behind the leading edge
t2 = tmin + (tmax - tmin) * (1 - np.exp(-inner / 0.55))
zm = wing_zmid(xs.astype(np.float64))[:, None]
d2 = d2[:, :, None].astype(np.float32)
t2 = t2[:, :, None].astype(np.float32)
zm3 = (zm * np.ones((1, len(ys))))[:, :, None].astype(np.float32)
dzw = np.abs(Z - zm3) - t2
rr = tmin
qx = np.maximum(d2 + rr, 0)
qz = np.maximum(dzw + rr, 0)
d_wing = np.sqrt(qx * qx + qz * qz) + np.minimum(np.maximum(d2 + rr, dzw + rr), 0) - rr
del qx, qz, dzw
d = smin(d, d_wing, 0.30)
del d_wing

# ---- gun pods at the wrists ----
gz = wing_zmid(np.array([WRIST[0]]))[0] + 0.02
py = np.clip(Y, GUN_Y0, GUN_Y1)
d_gun = np.sqrt((ax - WRIST[0]) ** 2 + (Y - py) ** 2 + (Z - gz) ** 2) - GUN_R
d = smin(d, d_gun.astype(np.float32), 0.14)
del d_gun, py

# ---- fins ----
px, pz = ax - FIN_O[0], Z - FIN_O[2]
u = px * FIN_U[0] + pz * FIN_U[2]
n = px * FIN_N[0] + pz * FIN_N[2]
df2 = sd_polygon(Y.astype(np.float64), u.astype(np.float64), FIN).astype(np.float32)
tf = 0.035 + (0.095 - 0.035) * np.clip(1 - u / 1.95, 0, 1) * (1 - np.exp(-np.clip(-df2, 0, None) / 0.35))
dn = np.abs(n) - tf
rr = 0.03
qx = np.maximum(df2 + rr, 0)
qz = np.maximum(dn + rr, 0)
d_fin = np.sqrt(qx * qx + qz * qz) + np.minimum(np.maximum(df2 + rr, dn + rr), 0) - rr
d = smin(d, d_fin, 0.10)
del d_fin, qx, qz, dn, df2, u, n, px, pz

# ---- body flap under the engines ----
bx = np.abs(X) - 0.95
by = np.abs(Y - (-6.95)) - 0.62
bz = np.abs(Z - (-0.58)) - 0.045
rr = 0.04
q = np.sqrt(np.maximum(bx + rr, 0) ** 2 + np.maximum(by + rr, 0) ** 2 + np.maximum(bz + rr, 0) ** 2)
d_flap = q + np.minimum(np.maximum(np.maximum(bx + rr, by + rr), bz + rr), 0) - rr
del q, bx, by, bz

# ---- flat base (engine bay bulkhead) ----
d = smax(d, (Y_TAIL - Y).astype(np.float32), 0.05)
d = smin(d, d_flap.astype(np.float32), 0.05)
del d_flap

# ---- engine wells: shallow recesses around each bell mount ----
for (ex, ez) in ENGINES:
    if ex < 0:
        continue
    rad = np.sqrt((ax - ex) ** 2 + (Z - ez) ** 2)
    well = np.maximum(rad - 0.30, np.abs(Y - Y_TAIL) - 0.16)
    d = smax(d, -well.astype(np.float32), 0.03)
    del rad, well

print('sdf done', round(time.time() - t0, 1), 's')
verts, faces, normals, _ = measure.marching_cubes(d, level=0.0, spacing=(vox, vox, vox))
verts += np.array([xs[0], ys[0], zs[0]], dtype=np.float32)
normals = -normals   # skimage normals point down-gradient (inward for an SDF)
# keep x >= 0 half, mirror
print('raw', verts.shape, faces.shape)
# clip at x=0: snap vertices with x<0 to 0 and drop degenerate faces
verts[:, 0] = np.maximum(verts[:, 0], 0.0)
v0, v1, v2 = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
area = np.linalg.norm(np.cross(v1 - v0, v2 - v0), axis=1)
faces = faces[area > 1e-9]
vm = verts.copy(); vm[:, 0] *= -1
nm = normals.copy(); nm[:, 0] *= -1
V = np.vstack([verts, vm])
N = np.vstack([normals, nm])
F = np.vstack([faces, faces[:, ::-1] + len(verts)])
# marching_cubes normals point along +gradient (outward for SDF)
np.savez(out, verts=V.astype(np.float32), faces=F.astype(np.int32), normals=N.astype(np.float32), vox=vox)
print('saved', out, V.shape, F.shape, round(time.time() - t0, 1), 's')
print('bbox', V.min(0), V.max(0))
