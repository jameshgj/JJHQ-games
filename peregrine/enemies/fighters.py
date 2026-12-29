"""Enemy fighters for Peregrine: three original airframes built from one kit.

They take the three colours of the craft in the earlier JJHQ shooter (a red dart, an orange scout,
a purple diver) and are built as real hardware, structure first: engine nacelles with open intakes,
a thin wing with a sharp edge, canted fins, a cockpit under smoked glass, guns. Paint is a
top-projected map made the way real squadrons paint: two tones in hard-edged splinters, thin panel
lines, dark erosion strips on the leading edges, stencils, soot and chipped edges.

usage:
  python3 fighters.py mesh  <kind> [voxel]   -> build/<kind>_mesh.npz
  python3 fighters.py paint <kind>           -> build/<kind>_col.png, _aux.png, _aux2.png, _paint.json
  python3 fighters.py render <jobs.json>     job: {kind, out, res, samples, cam:{pos,target,fov}, roll, pitch, yaw, sun, exposure, bg, npy}
"""
import sys, os, json, math, time
import numpy as np
from scipy.interpolate import PchipInterpolator

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.environ.get('ENEMY_BUILD', os.path.join(HERE, 'build'))
os.makedirs(BUILD, exist_ok=True)

# Local frame: +Y is the nose, X the span, Z up, metres.
# fus rows: (y, half width, top z, bottom z).  wing poly: half planform, first edge is the leading edge.
KIT = {
    'dart': dict(                                   # red: a needle body between two long forward blades, twin canted fins, missiles on the wingtips
        color=(0.33, 0.012, 0.010), accent=(0.58, 0.57, 0.55), light=(1.0, 0.03, 0.015), seed=8,
        fus=[(-4.8, 0.40, 0.34, -0.30), (-2.2, 0.56, 0.50, -0.40), (0.6, 0.54, 0.58, -0.38), (2.6, 0.38, 0.44, -0.28), (4.4, 0.17, 0.20, -0.14), (5.9, 0.02, 0.03, -0.02)], p=1.9,
        wings=[dict(poly=[(0.45, 2.3), (1.45, 0.9), (1.62, 1.3), (1.95, 4.9), (2.42, 0.5), (3.9, -2.3), (4.15, -3.7), (2.7, -3.25), (0.45, -3.9)],
                    le=((0.45, 2.3), (3.9, -2.3)), t=(0.15, 0.04), z0=-0.06, dz=-0.03)],
        caps=[dict(a=(0, -4.2, 0.46), b=(0, 0.9, 0.52), r=0.17, k=0.06),
              dict(a=(4.14, -3.9, -0.16), b=(4.14, -1.3, -0.16), r=0.07, k=0.03, mat='metal')],
        boxes=[dict(c=(0.94, -1.9, 0.0), h=(0.40, 2.8, 0.34), r=0.09, k=0.05)],
        carve_boxes=[dict(c=(0.96, 0.7, 0.0), h=(0.29, 0.8, 0.23), r=0.04)], carve=[],
        fins=[dict(poly=[(-4.6, 0.0), (-2.2, 0.0), (-3.9, 1.75), (-4.8, 1.75)], x=0.98, z=0.30, cant=26, t=0.05)],
        canopy=((0, 2.3, 0.45), (0.29, 1.05, 0.27)), nozzles=[(0.94, -4.7, 0.0, 0.30)],
        guns=[], missiles=[(4.14, -4.3, -1.5, -0.03)], antennas=[(0, -1.0, 0.70), (0, -3.0, 0.66)],
        nav=(3.75, -2.25, -0.13), lights=[(0.50, 0.3), (0.0, -2.6), (2.9, -2.2)], mark=(0.55, 1.25), frame=12.5, number='07'),
    'scout': dict(                                  # orange: a round crew pod under a big bubble, an engine pod each side
        color=(0.60, 0.110, 0.012), dark=0.30, accent=(0.035, 0.035, 0.04), light=(1.0, 0.40, 0.04), seed=11,
        fus=[(-3.0, 0.80, 0.72, -0.58), (-1.0, 1.22, 0.98, -0.80), (1.2, 1.14, 0.94, -0.76), (2.8, 0.64, 0.52, -0.48), (3.5, 0.06, 0.04, -0.10)], p=2.2,
        wings=[dict(poly=[(0.7, 1.05), (2.3, 0.55), (2.3, -1.75), (0.7, -2.2)], t=(0.15, 0.12), z0=0.06, dz=0.0)],
        caps=[dict(a=(2.3, -2.8, 0.08), b=(2.3, 1.6, 0.08), r=0.62, k=0.14)],
        carve=[dict(a=(2.3, 1.1, 0.08), b=(2.3, 2.8, 0.08), r=0.47)],
        fins=[dict(poly=[(-2.8, 0.0), (-1.1, 0.0), (-2.2, 1.05), (-2.85, 1.05)], x=2.3, z=0.62, cant=10, t=0.05)],
        canopy=((0, 1.50, 0.60), (0.84, 1.36, 0.56)), nozzles=[(2.3, -2.8, 0.08, 0.50)],
        guns=[(0.42, 2.8, -0.50, 1.0)], nav=(2.92, -0.6, 0.08), lights=[(1.5, 0.5), (0.0, -2.2), (2.3, -2.2)], mark=(0.5, 1.2), frame=10.0, number='23'),
    'diver': dict(                                  # purple: a drooped beak and wings swept forward, built to stoop
        color=(0.165, 0.050, 0.400), dark=0.42, accent=(0.62, 0.06, 0.40), light=(0.10, 0.24, 1.0), seed=29,
        fus=[(-5.0, 0.55, 0.42, -0.34), (-2.0, 0.84, 0.66, -0.46), (1.0, 0.74, 0.70, -0.46), (3.2, 0.50, 0.52, -0.42), (5.0, 0.24, 0.20, -0.44), (6.0, 0.04, -0.22, -0.40)], p=2.4,
        wings=[dict(poly=[(0.5, -0.6), (4.4, 1.9), (4.7, 1.1), (1.9, -3.2), (0.5, -3.8)], t=(0.18, 0.045), z0=0.04, dz=-0.10)],
        caps=[dict(a=(1.06, -5.1, 0.14), b=(1.06, -1.0, 0.14), r=0.42, k=0.16),
              dict(a=(4.52, 0.9, -0.44), b=(4.52, 3.1, -0.44), r=0.10, k=0.05, mat='metal')],
        carve=[dict(a=(1.10, -1.45, 0.14), b=(1.10, -0.2, 0.14), r=0.31)],
        fins=[dict(poly=[(-4.9, 0.0), (-2.7, 0.0), (-4.1, 1.45), (-4.95, 1.45)], x=1.06, z=0.48, cant=32, t=0.05)],
        canopy=((0, 2.45, 0.58), (0.36, 1.2, 0.30)), nozzles=[(1.06, -5.1, 0.14, 0.38)],
        guns=[], nav=(4.52, 1.0, -0.44), lights=[(0.6, 0.6), (0.0, -3.0), (3.0, -0.6)], mark=(0.55, 1.2), frame=13.0, number='41'),
}


def sd_poly(px, py, poly):
    px, py = np.broadcast_arrays(np.asarray(px, np.float64), np.asarray(py, np.float64))
    d = np.full(px.shape, 1e18); ins = np.zeros(px.shape, bool); n = len(poly)
    for i in range(n):
        a, b = poly[i], poly[(i + 1) % n]
        ex, ey = b[0] - a[0], b[1] - a[1]; wx, wy = px - a[0], py - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        ins ^= (((a[1] <= py) & (b[1] > py)) & (ex * wy - ey * wx > 0)) | (((b[1] <= py) & (a[1] > py)) & (ex * wy - ey * wx < 0))
    return np.where(ins, -np.sqrt(d), np.sqrt(d))


def seg_dist(px, py, a, b):
    ex, ey = b[0] - a[0], b[1] - a[1]
    t = np.clip(((px - a[0]) * ex + (py - a[1]) * ey) / (ex * ex + ey * ey), 0, 1)
    return np.hypot(px - a[0] - ex * t, py - a[1] - ey * t)


def extents(c):
    fy = [f[0] for f in c['fus']]
    xmax = max([q[0] for w in c['wings'] for q in w['poly']] + [cp['a'][0] + cp['r'] for cp in c['caps']])
    ymin = min([fy[0]] + [min(cp['a'][1], cp['b'][1]) - cp['r'] for cp in c['caps']])
    ymax = max([fy[-1]] + [max(cp['a'][1], cp['b'][1]) + cp['r'] for cp in c['caps']])
    return dict(X1=round(xmax + 0.45, 2), Y0=round(ymin - 0.45, 2), Y1=round(ymax + 0.45, 2))


# ------------------------------------------------------------------ airframe
def build(kind, vox=0.026):
    from skimage import measure
    c = KIT[kind]; ext = extents(c)
    fy = np.array([f[0] for f in c['fus']])
    xs = np.arange(-2 * vox, ext['X1'], vox, dtype=np.float32)
    ys = np.arange(ext['Y0'], ext['Y1'], vox, dtype=np.float32)
    zs = np.arange(-1.25, 2.25, vox, dtype=np.float32)
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij'); ax = np.abs(X)
    smin = lambda a, b, k: (lambda h: b * (1 - h) + a * h - k * h * (1 - h))(np.clip(0.5 + 0.5 * (b - a) / k, 0, 1))
    w, zt, zb = (PchipInterpolator(fy, [f[i] for f in c['fus']]) for i in (1, 2, 3))
    yc = np.clip(ys.astype(np.float64), fy[0], fy[-1])
    W_ = np.maximum(w(yc), 0.02)[None, :, None].astype(np.float32); T_ = zt(yc)[None, :, None].astype(np.float32); B_ = zb(yc)[None, :, None].astype(np.float32)
    zc = (T_ + B_) / 2; hh = np.maximum((T_ - B_) / 2, 0.02)
    g = (ax / W_) ** c['p'] + (np.abs(Z - zc) / hh) ** c['p'] - 1.0
    gx, gy, gz = np.gradient(g, vox)
    d = np.maximum(g / np.sqrt(gx * gx + gy * gy + gz * gz + 1e-12), -0.8).astype(np.float32)
    d = np.maximum(d, np.maximum(fy[0] - Y, Y - fy[-1]))
    del g, gx, gy, gz
    for wg in c['wings']:                                           # a thin wing: thick at mid chord, down to a sharp edge
        d2 = sd_poly(xs[:, None], ys[None, :], wg['poly'])
        x0, x1 = min(q[0] for q in wg['poly']), max(q[0] for q in wg['poly'])
        tm = np.interp(xs, [x0, x1], wg['t'])[:, None]
        t2 = 0.024 + (tm - 0.024) * (1 - np.exp(-np.clip(-d2, 0, None) / 0.42))
        zm = (wg['z0'] + wg['dz'] * xs)[:, None] * np.ones((1, len(ys)))
        d2 = d2[:, :, None].astype(np.float32); dzw = np.abs(Z - zm[:, :, None].astype(np.float32)) - t2[:, :, None].astype(np.float32)
        rr = 0.02
        dw = np.sqrt(np.maximum(d2 + rr, 0) ** 2 + np.maximum(dzw + rr, 0) ** 2) + np.minimum(np.maximum(d2 + rr, dzw + rr), 0) - rr
        d = smin(d, dw, 0.07)

    def capsule(a, b, r):
        a = np.array(a); b = np.array(b); ba = b - a
        px, py, pz = ax - a[0], Y - a[1], Z - a[2]
        h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / (ba @ ba), 0, 1)
        return (np.sqrt((px - ba[0] * h) ** 2 + (py - ba[1] * h) ** 2 + (pz - ba[2] * h) ** 2) - r).astype(np.float32)
    for cp in c['caps']:
        d = smin(d, capsule(cp['a'], cp['b'], cp['r']), cp.get('k', 0.14))

    def rbox(c_, h_, r_):
        qx, qy, qz = np.abs(ax - c_[0]) - h_[0] + r_, np.abs(Y - c_[1]) - h_[1] + r_, np.abs(Z - c_[2]) - h_[2] + r_
        return (np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r_).astype(np.float32)
    for bx in c.get('boxes', []):                                   # square-sided engine trunks
        d = smin(d, rbox(bx['c'], bx['h'], bx['r']), bx.get('k', 0.05))
    for f in c['fins']:                                             # canted fins, thinning toward the tip
        ca, sa = math.cos(math.radians(f['cant'])), math.sin(math.radians(f['cant']))
        i0, i1 = np.searchsorted(xs, f['x'] - 1.0), np.searchsorted(xs, f['x'] + 1.6)
        j0, j1 = np.searchsorted(ys, min(q[0] for q in f['poly']) - 0.3), np.searchsorted(ys, max(q[0] for q in f['poly']) + 0.3)
        k0 = np.searchsorted(zs, f['z'] - 0.3)
        sl = (slice(i0, i1), slice(j0, j1), slice(k0, None))
        hgt = (ax[sl] - f['x']) * sa + (Z[sl] - f['z']) * ca
        u = (ax[sl] - f['x']) * ca - (Z[sl] - f['z']) * sa
        hmax = max(q[1] for q in f['poly'])
        df = sd_poly(Y[sl], hgt, f['poly']).astype(np.float32)
        dn = np.abs(u) - f['t'] * (1 - 0.6 * np.clip(hgt / hmax, 0, 1))
        rr = 0.018
        dfin = np.sqrt(np.maximum(df + rr, 0) ** 2 + np.maximum(dn + rr, 0) ** 2) + np.minimum(np.maximum(df + rr, dn + rr), 0) - rr
        d[sl] = smin(d[sl], dfin.astype(np.float32), 0.08)
    for cv in c['carve']:                                           # open intakes
        d = np.maximum(d, -capsule(cv['a'], cv['b'], cv['r']))
    for bx in c.get('carve_boxes', []):
        d = np.maximum(d, -rbox(bx['c'], bx['h'], bx['r']))
    v, f, n, _ = measure.marching_cubes(d, level=0.0, spacing=(vox, vox, vox))
    v += np.array([xs[0], ys[0], zs[0]], np.float32); n = -n; v[:, 0] = np.maximum(v[:, 0], 0)
    p0, p1, p2 = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    f = f[np.linalg.norm(np.cross(p1 - p0, p2 - p0), axis=1) > 1e-10]
    vm = v.copy(); vm[:, 0] *= -1; nm = n.copy(); nm[:, 0] *= -1
    V = np.vstack([v, vm]); F = np.vstack([f, f[:, ::-1] + len(v)]); N = np.vstack([n, nm])
    np.savez_compressed(os.path.join(BUILD, f'{kind}_mesh.npz'), verts=V, faces=F, normals=N)
    print(kind, 'mesh', len(V), 'verts', len(F), 'tris', 'grid', X.shape)


# ------------------------------------------------------------------ paint
def plating(XX, YY, u, v, su, sv, RT, seed=0):
    """Armour laid in separate plates: returns, per pixel, distance to the plate edge (m), three random numbers
    for the plate, and the position inside it (m from its centre). Some plates are split in two for a mix of sizes."""
    iu = np.floor(u).astype(np.int32)
    v = v + 0.5 * (iu & 1)
    iv = np.floor(v).astype(np.int32)
    split = RT[(iu * 13 + seed) % 1024, (iv * 29 + 7) % 1024] < 0.38
    v2 = np.where(split, v * 2, v); iv2 = np.floor(v2).astype(np.int32) + split * 5000
    svv = np.where(split, sv / 2, sv).astype(np.float32)
    fu = (u - iu).astype(np.float32); fv = (v2 - np.floor(v2)).astype(np.float32)
    ed = np.minimum(np.minimum(fu, 1 - fu) * su, np.minimum(fv, 1 - fv) * svv)
    h1 = RT[(iu * 7 + seed * 3) % 1024, (iv2 * 11 + 3) % 1024]; h2 = RT[(iu * 17 + 5) % 1024, (iv2 * 5 + seed) % 1024]; h3 = RT[(iu * 3 + 11) % 1024, (iv2 * 23 + 1) % 1024]
    return ed, h1, h2, h3, (fu - 0.5) * su, (fv - 0.5) * svv, su * np.ones_like(svv), svv


def paint(kind):
    import cv2
    import cairocffi as cairo
    c = KIT[kind]; ext = extents(c)
    PX = 0.006
    X1, Y0, Y1 = ext['X1'], ext['Y0'], ext['Y1']; X0 = -X1
    W, H = int(round((X1 - X0) / PX)), int(round((Y1 - Y0) / PX))
    rng = np.random.default_rng(c['seed'])
    x = (X0 + (np.arange(W) + 0.5) * PX).astype(np.float32); y = (Y1 - (np.arange(H) + 0.5) * PX).astype(np.float32)
    XX, YY = np.meshgrid(x, y); AX = np.abs(XX)
    aa = lambda d_, w_=PX * 1.2: np.clip(0.5 - d_ / w_, 0, 1).astype(np.float32)

    def noise(scale_m, octaves=4, seed=0, aniso=(1, 1)):
        r = np.random.default_rng(seed + c['seed'] * 100); out = np.zeros((H, W), np.float32); amp, tot = 1.0, 0.0
        for o in range(octaves):
            s = scale_m / (2 ** o)
            g = r.random((max(2, int((Y1 - Y0) / (s * aniso[1])) + 2), max(2, int((X1 - X0) / (s * aniso[0])) + 2))).astype(np.float32)
            out += amp * cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= 0.5
        return out / tot

    fy = [f[0] for f in c['fus']]; wint = PchipInterpolator(fy, [f[1] for f in c['fus']])
    wy = np.maximum(wint(np.clip(y.astype(np.float64), fy[0], fy[-1])), 0.0).astype(np.float32)[:, None]
    dfus = np.maximum(AX - wy, np.maximum(fy[0] - YY, YY - fy[-1]))
    dwing = np.full((H, W), 1e9, np.float32)
    for wg in c['wings']:
        dwing = np.minimum(dwing, sd_poly(AX, YY, wg['poly']).astype(np.float32))
    a, b = c['wings'][0].get('le', (c['wings'][0]['poly'][0], c['wings'][0]['poly'][1]))
    ex, ey = b[0] - a[0], b[1] - a[1]; le_len = math.hypot(ex, ey); ex /= le_len; ey /= le_len
    s_al = (AX - a[0]) * ex + (YY - a[1]) * ey
    s_pp = (AX - a[0]) * ey - (YY - a[1]) * ex
    dcp = np.full((H, W), 1e9, np.float32); dcm = np.full((H, W), 1e9, np.float32)
    for cp in c['caps']:
        dd = (seg_dist(AX, YY, cp['a'][:2], cp['b'][:2]) - cp['r']).astype(np.float32)
        if cp.get('mat') == 'metal': dcm = np.minimum(dcm, dd)
        else: dcp = np.minimum(dcp, dd)
    for bx in c.get('boxes', []):
        dcp = np.minimum(dcp, np.maximum(AX - bx['c'][0] - bx['h'][0], np.maximum(bx['c'][0] - bx['h'][0] - AX, np.abs(YY - bx['c'][1]) - bx['h'][1])).astype(np.float32))
    body = np.minimum(dfus, dcp)
    d_on = np.minimum(np.minimum(body, dwing), dcm)
    on = aa(d_on - 0.03)
    onwing = (dwing < 0) & (body > 0)
    # distance in from the outline of the wing: its outer strip is the leading and trailing edge metal
    dedge = -np.minimum(dwing, 0)

    BASE = np.array(c['color'], np.float32)
    RT = rng.random((1024, 1024)).astype(np.float32)
    u = np.where(onwing, s_pp / 0.84, YY / 0.90); v = np.where(onwing, s_al / 1.5, AX / 0.52)
    ed, h1, h2, h3, lu, lv, su, sv = plating(XX, YY, u + onwing * 40, v, np.where(onwing, 0.84, 0.90).astype(np.float32), np.where(onwing, 1.5, 0.52).astype(np.float32), RT, c['seed'])
    GAP = 0.009
    gap = aa(ed - GAP, 0.005) * on
    rise = np.clip((ed - GAP) / 0.010, 0, 1)
    level = np.floor(h2 * 3)
    kind_p = np.where(h1 < 0.05, 1, np.where(h1 < 0.085, 2, 0))               # 0 painted, 1 dark armour, 2 pale accent
    tone = 0.86 + 0.24 * h3 + 0.10 * (noise(1.6, 3, 1) - 0.5)
    col = BASE[None, None, :] * tone[..., None]
    col = np.where((kind_p == 1)[..., None], np.array([0.030, 0.030, 0.034], np.float32) * (0.7 + 0.8 * h3)[..., None], col)
    col = np.where((kind_p == 2)[..., None], np.array(c['accent'], np.float32) * (0.75 + 0.4 * h3)[..., None], col).astype(np.float32)
    rough = (0.26 + 0.20 * h2 + np.where(kind_p == 1, 0.12, 0.0)).astype(np.float32)
    metal = np.where(kind_p == 1, 0.55, 0.0).astype(np.float32)
    height = (0.08 + rise * (0.42 + 0.16 * level - 0.08)).astype(np.float32)
    glow = np.zeros((H, W), np.float32)
    S = dict(col=col, rough=rough, metal=metal, height=height)

    def put(mask, cc=None, r=None, m=None, h=None):
        if cc is not None:
            cc = np.asarray(cc, np.float32)
            if cc.ndim == 1: cc = cc[None, None, :]
            S['col'] = S['col'] * (1 - mask[..., None]) + cc * mask[..., None]
        if r is not None: S['rough'] = S['rough'] * (1 - mask) + r * mask
        if m is not None: S['metal'] = S['metal'] * (1 - mask) + m * mask
        if h is not None: S['height'] = S['height'] * (1 - mask) + h * mask

    inplate = aa(GAP + 0.03 - ed, 0.006)                                       # well inside a plate
    big = (su > 0.5) & (sv > 0.4)
    # hatches: a framed door let into about one plate in six
    hd = np.maximum(np.abs(lu) - su * 0.26, np.abs(lv) - sv * 0.27)
    hm = (h3 > 0.80) & big
    put(aa(np.abs(hd) - 0.006, 0.004) * hm * inplate, cc=(0.012, 0.012, 0.014), r=0.8, h=0.18)
    for cu in (-1, 1):
        for cv_ in (-1, 1):
            put(aa(np.hypot(lu - cu * su * 0.215, lv - cv_ * sv * 0.225) - 0.011, 0.004) * hm * inplate, cc=(0.10, 0.10, 0.11), r=0.3, m=0.9, h=0.62)
    # louvred vents on a few plates
    vm = (h3 > 0.62) & (h3 < 0.70) & big
    vd = np.maximum(np.abs(lu) - su * 0.24, np.abs(lv) - sv * 0.30)
    slat = (((lu / 0.05) % 1.0) < 0.48)
    put(aa(vd, 0.004) * vm * inplate * slat, cc=(0.006, 0.006, 0.007), r=0.9, h=0.10)
    put(aa(np.abs(vd) - 0.007, 0.004) * vm * inplate, cc=(0.16, 0.16, 0.17), r=0.35, m=0.9, h=0.60)
    # a fastener at each plate corner, and rows of them along the long edges
    cd = np.hypot(np.abs(lu) - (su * 0.5 - 0.055), np.abs(lv) - (sv * 0.5 - 0.055))
    put(aa(cd - 0.012, 0.004) * on, cc=(0.09, 0.09, 0.10), r=0.3, m=0.9, h=0.75)
    row = aa(np.abs(ed - 0.045) - 0.006, 0.004) * ((((lu + lv) / 0.085) % 1.0) < 0.36) * on
    put(row * 0.8, cc=S['col'] * 0.55, h=0.34)
    # stencilled lines of lettering on a few plates
    sm = (h3 > 0.30) & (h3 < 0.40) & big
    dash = (RT[(np.floor(lu / 0.012).astype(np.int32) * 5 + np.floor(lv / 0.06).astype(np.int32) * 131) % 1024, (np.floor(h1 * 900)).astype(np.int32) % 1024] > 0.45)
    for k_, yy in enumerate((0.10, 0.04)):
        put(aa(np.abs(lv - sv * yy) - 0.012, 0.004) * (np.abs(lu) < su * (0.28 - 0.08 * k_)) * dash * sm * inplate * 0.85, cc=(0.62, 0.60, 0.56))
    # gaps between plates: dark, rough, with dirt creeping out of them
    put(gap, cc=(0.006, 0.006, 0.007), r=0.9, m=0.0)
    dirt = np.clip((ed - GAP) / 0.06, 0, 1)
    S['col'] *= (0.62 + 0.38 * dirt)[..., None] ** np.where(gap[..., None] > 0.5, 0.0, 1.0)
    # leading and trailing edges: a strip of bare dark metal, bright where it is worn
    hn = noise(0.4, 4, 9, aniso=(0.3, 2.0))
    ti = np.stack([0.30 + 0.10 * hn, 0.29 + 0.09 * hn, 0.28 + 0.08 * hn], -1)
    strip = aa(dedge - 0.09, 0.008) * (dwing < 0.0) * (body > 0.03)
    put(strip, cc=ti * 0.55, r=0.32, m=0.95, h=0.55)
    put(aa(dcm - 0.01), cc=ti, r=0.28, m=0.95, h=0.5)
    for cv in c['carve']:
        lip = aa(np.abs(seg_dist(AX, YY, cv['a'][:2], cv['b'][:2]) - cv['r'] - 0.035) - 0.04, 0.01) * (YY > cv['a'][1] + 0.25)
        put(lip, cc=ti * 1.2, r=0.22, m=0.95)
    for bx in c.get('carve_boxes', []):
        lip = aa(np.abs(np.maximum(np.abs(AX - bx['c'][0]) - bx['h'][0], 0)) - 0.10, 0.01) * (np.abs(YY - (bx['c'][1] + bx['h'][1])) < 0.10)
        put(lip * on, cc=ti * 1.2, r=0.22, m=0.95)
    for (nx, ny, nz, nr) in c['nozzles']:
        k = np.clip((ny + 1.0 - YY) / 1.0, 0, 1) * aa(np.abs(AX - nx) - nr - 0.14, 0.08) * on
        tint = np.stack([0.24 + 0.08 * hn, 0.20 + 0.06 * hn, 0.28 + 0.12 * hn], -1)
        put(k * (1 - gap), cc=ti * 0.8 * (1 - k[..., None]) + tint * k[..., None], r=0.30, m=0.9)
    # the well round the canopy
    cy, cr = c['canopy']
    put(aa(np.hypot((AX - cy[0]) / (cr[0] + 0.07), (YY - cy[1]) / (cr[1] + 0.09)) - 1.0, 0.02), cc=(0.012, 0.012, 0.014), r=0.6, m=0.0, h=0.3)
    # neon: a thin line of light behind each leading edge and two down the spine, in the squadron colour
    le_in = aa(np.abs(s_pp - 0.30) - 0.010, 0.006) * onwing * (s_al > 0.16 * le_len) * (s_al < 0.74 * le_len) * (dedge > 0.16)
    sp_in = aa(np.abs(AX - 0.15) - 0.009, 0.006) * (YY < cy[1] - cr[1] - 0.2) * (YY > fy[0] + 1.0) * (dfus < -0.05)
    for g_ in (le_in, sp_in):
        put(g_, cc=np.array(c['light']) * 0.5, r=0.2, m=0.0, h=0.5); glow = np.maximum(glow, g_)
    # small lights, as real craft carry: a lamp in a dark bezel
    for (lx, ly) in c.get('lights', []):
        dl = np.hypot(AX - lx, YY - ly)
        put(aa(dl - 0.085, 0.006), cc=(0.02, 0.02, 0.022), r=0.4, m=0.8, h=0.7)
        g_ = aa(dl - 0.055, 0.006); glow = np.maximum(glow, g_); put(g_, cc=np.array(c['light']) * 0.5, r=0.2, m=0.0)

    # ---- markings
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); cx = cairo.Context(surf)
    cx.scale(1 / PX, 1 / PX); cx.translate(-X0, Y1); cx.scale(1, -1)

    def text(s_, x0, y0, size, rot=math.pi, rgb=(0.7, 0.7, 0.7), spacing=0.0):
        cx.save(); cx.translate(x0, y0); cx.rotate(rot); cx.scale(1, -1)
        cx.select_font_face('DejaVu Sans', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        cx.set_font_size(size); cx.set_source_rgb(*rgb); px_ = 0.0
        for ch in s_:
            cx.move_to(px_, 0); cx.show_text(ch); px_ += cx.text_extents(ch)[4] + spacing
        cx.restore()

    def emblem(ex_, ey_, er, rgb):                                  # the enemy mark: a ring crossed by one bar, like the visor
        cx.new_path(); cx.set_source_rgb(*rgb); cx.set_line_width(er * 0.16); cx.arc(ex_, ey_, er, 0, 2 * math.pi); cx.stroke()
        cx.rectangle(ex_ - er * 1.35, ey_ - er * 0.14, er * 2.7, er * 0.28); cx.fill()

    PALE = (0.66, 0.64, 0.60)
    mid = lambda t_, back: (a[0] + ex * le_len * t_ + ey * back, a[1] + ey * le_len * t_ - ex * back)
    q = mid(*c.get('mark', (0.55, 1.3)))
    text(c['number'], -q[0] + 0.40, q[1] + 0.2, 0.50, rgb=PALE, spacing=0.04); emblem(q[0], q[1], 0.25, PALE)
    cx.new_path(); cx.set_source_rgb(0.015, 0.015, 0.017)            # anti-glare panel ahead of the windscreen
    y_a = cy[1] + cr[1] + 0.05; w_a = cr[0] * 0.8
    cx.move_to(-w_a, y_a); cx.line_to(w_a, y_a); cx.line_to(w_a * 0.35, y_a + 1.5); cx.line_to(-w_a * 0.35, y_a + 1.5); cx.close_path(); cx.fill()
    if kind == 'scout':
        for sx in (-1, 1):
            for k in range(7):                                      # hazard band round each pod: yellow and black
                cx.set_source_rgb(*((0.62, 0.42, 0.02) if k % 2 else (0.02, 0.02, 0.022)))
                cx.rectangle(sx * 2.3 - 0.66 + k * 0.19, 0.10, 0.19, 0.30); cx.fill()
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32) / 255.0
    ma = buf[..., 3]
    mrgb = np.where(ma[..., None] > 1e-4, buf[..., 2::-1] / np.maximum(ma[..., None], 1e-4), 0)
    mrgb = np.where(mrgb <= 0.04045, mrgb / 12.92, ((mrgb + 0.055) / 1.055) ** 2.4)
    ma = ma * (0.70 + 0.30 * (noise(0.06, 3, 31) > 0.36)) * on * (1 - glow) * (dcm > 0.02) * (1 - gap)
    col = S['col'] * (1 - ma[..., None]) + mrgb * ma[..., None] * (0.85 + 0.3 * noise(0.8, 3, 33))[..., None]
    # ---- wear: paint chipped back to metal along plate edges, soot, streaks trailing aft
    chip = (noise(0.035, 3, 61) > 0.60) * aa(ed - GAP - 0.022, 0.006) * (1 - gap) * on * (S['metal'] < 0.5)
    chip = np.maximum(chip, (noise(0.05, 3, 62) > 0.55) * aa(dedge - 0.16, 0.02) * (dwing < 0) * (body > 0.03) * (1 - strip))
    col = col * (1 - chip[..., None]) + np.array([0.42, 0.42, 0.43]) * chip[..., None]
    metal = np.maximum(S['metal'], chip * 0.95); rough = S['rough'] * (1 - chip) + 0.28 * chip
    soot = np.zeros((H, W), np.float32)
    for cv in c['carve']:
        soot = np.maximum(soot, 0.3 * np.exp(-((AX - cv['a'][0]) / (cv['r'] * 1.3)) ** 2) * np.clip(1 - (cv['a'][1] - YY) / 3.2, 0, 1) * (YY < cv['a'][1]))
    soot = np.maximum(soot, 0.6 * np.clip((fy[0] + 1.1 - YY) / 1.1, 0, 1))
    soot = np.clip(soot * (0.5 + 1.0 * noise(0.15, 3, 41)), 0, 1) * on * (1 - glow)
    col = col * (1 - 0.8 * soot[..., None]) + np.array([0.02, 0.018, 0.016]) * 0.25 * soot[..., None]
    rough = np.clip(rough + 0.3 * soot, 0, 1)
    streak = noise(0.5, 4, 51, aniso=(0.08, 6.0))
    grime = 1.0 - 0.30 * np.clip(noise(1.4, 4, 52) - 0.35, 0, 1) - 0.30 * np.clip(streak - 0.45, 0, 1) * 2
    col *= np.where(glow > 0.3, 1.0, grime)[..., None]
    rough = np.clip(rough + 0.25 * np.clip(streak - 0.5, 0, 1) + 0.10 * (noise(0.02, 2, 71) - 0.5), 0.05, 1)

    to_srgb = lambda a_: np.where(np.clip(a_, 0, 1) <= 0.0031308, np.clip(a_, 0, 1) * 12.92, 1.055 * np.power(np.clip(a_, 0, 1), 1 / 2.4) - 0.055)
    P = os.path.join(BUILD, kind)
    cv2.imwrite(P + '_col.png', (to_srgb(col)[..., ::-1] * 255 + 0.5).astype(np.uint8))
    cv2.imwrite(P + '_aux.png', (np.stack([metal, np.clip(S['height'], 0, 1), np.clip(rough, 0, 1)], -1) * 255 + 0.5).astype(np.uint8))   # R rough, G height, B metal
    cv2.imwrite(P + '_aux2.png', (np.stack([glow, on, gap], -1) * 255 + 0.5).astype(np.uint8))                                               # R gaps, G on, B lights
    prev = to_srgb(col * on[..., None] + glow[..., None] * np.array(c['light']))
    cv2.imwrite(P + '_paint_preview.jpg', cv2.resize((prev[..., ::-1] * 255).astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_AREA))
    json.dump(dict(X0=X0, X1=X1, Y0=Y0, Y1=Y1), open(P + '_paint.json', 'w'))
    print(kind, 'paint', W, H)


def side_tile():
    """A tileable sheet of the same plating for flanks, fins and bellies, laid on by box projection.
    R = plate tone, G = height, B = roughness, and a second image with the gaps and bare metal."""
    import cv2
    N, SZ = 1024, 5.12; PX = SZ / N
    rng = np.random.default_rng(77); RT = rng.random((1024, 1024)).astype(np.float32)
    x = ((np.arange(N) + 0.5) * PX).astype(np.float32); XX, YY = np.meshgrid(x, x)
    nu, nv = 6, 10; su, sv = SZ / nu, SZ / nv
    u = XX / su; iu = np.floor(u).astype(np.int32) % nu
    v = YY / sv + 0.5 * (iu & 1); iv = np.floor(v).astype(np.int32) % nv
    fu = u - np.floor(u); fv = v - np.floor(v)
    ed = np.minimum(np.minimum(fu, 1 - fu) * su, np.minimum(fv, 1 - fv) * sv)
    h1, h2, h3 = RT[iu * 7 + 3, iv * 11 + 5], RT[iu * 17 + 9, iv * 5 + 2], RT[iu * 3 + 1, iv * 23 + 7]
    GAP = 0.009; gap = np.clip(0.5 - (ed - GAP) / 0.006, 0, 1); rise = np.clip((ed - GAP) / 0.010, 0, 1)
    tone = (0.86 + 0.24 * h3) * (0.62 + 0.38 * np.clip((ed - GAP) / 0.06, 0, 1)); tone = np.where(h1 < 0.05, 0.14, tone) * (1 - gap) + 0.01 * gap
    height = 0.08 + rise * (0.34 + 0.16 * np.floor(h2 * 3))
    lu, lv = (fu - 0.5) * su, (fv - 0.5) * sv
    bolt = np.clip(0.5 - (np.hypot(np.abs(lu) - (su * 0.5 - 0.055), np.abs(lv) - (sv * 0.5 - 0.055)) - 0.012) / 0.005, 0, 1)
    nz = cv2.resize(rng.random((64, 64)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC)
    chip = (cv2.resize(rng.random((256, 256)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC) > 0.60) * np.clip(0.5 - (ed - GAP - 0.022) / 0.006, 0, 1) * (1 - gap)
    metal = np.maximum(np.maximum(bolt, chip), np.where(h1 < 0.05, 0.55, 0.0))
    rough = np.clip(0.26 + 0.20 * h2 + 0.5 * gap + 0.1 * (nz - 0.5), 0, 1)
    height = np.maximum(height, bolt * 0.75)
    cv2.imwrite(os.path.join(BUILD, 'side_a.png'), (np.stack([rough, np.clip(height, 0, 1), np.clip(tone / 1.25, 0, 1)], -1) * 255 + 0.5).astype(np.uint8))   # R tone, G height, B rough
    cv2.imwrite(os.path.join(BUILD, 'side_b.png'), (np.stack([np.zeros_like(gap), np.clip(metal, 0, 1), np.maximum(chip, bolt * 0.6)], -1) * 255 + 0.5).astype(np.uint8))   # R bare, G metal
    print('side tile', N)


# ------------------------------------------------------------------ small parts
def ellipsoid(cc, r, nu=40, nv=22):
    V, F = [], []
    for j in range(nv + 1):
        ph = math.pi * j / nv
        for i in range(nu):
            th = 2 * math.pi * i / nu
            V.append((cc[0] + r[0] * math.sin(ph) * math.cos(th), cc[1] + r[1] * math.cos(ph), cc[2] + r[2] * math.sin(ph) * math.sin(th)))
    for j in range(nv):
        for i in range(nu):
            a, b = j * nu + i, j * nu + (i + 1) % nu
            F += [(a, b, b + nu), (a, b + nu, a + nu)]
    return np.array(V, np.float32), np.array(F, np.int32)


def tube(a, b, r, n=14, r1=None):
    a = np.array(a, float); b = np.array(b, float); ax_ = (b - a) / np.linalg.norm(b - a)
    t = np.array([0, 0, 1.0]) if abs(ax_[2]) < 0.9 else np.array([1.0, 0, 0])
    u = np.cross(ax_, t); u /= np.linalg.norm(u); w = np.cross(ax_, u)
    V = [p + rr * (math.cos(2 * math.pi * k / n) * u + math.sin(2 * math.pi * k / n) * w) for p, rr in ((a, r), (b, r if r1 is None else r1)) for k in range(n)] + [a, b]
    F = []
    for k in range(n):
        k2 = (k + 1) % n
        F += [(k, k2, n + k2), (k, n + k2, n + k), (2 * n, k2, k), (2 * n + 1, n + k, n + k2)]
    return np.array(V, np.float32), np.array(F, np.int32)


def merge(ms):
    V, F, o = [], [], 0
    for (v, f) in ms:
        V.append(np.asarray(v, np.float32)); F.append(np.asarray(f, np.int32) + o); o += len(v)
    return np.vstack(V), np.vstack(F)


def box_mesh(c, h):
    V = [(c[0] + sx * h[0], c[1] + sy * h[1], c[2] + sz * h[2]) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    F = [(0, 2, 3), (0, 3, 1), (4, 5, 7), (4, 7, 6), (0, 1, 5), (0, 5, 4), (2, 6, 7), (2, 7, 3), (0, 4, 6), (0, 6, 2), (1, 3, 7), (1, 7, 5)]
    return np.array(V, np.float32), np.array(F, np.int32)


def parts(kind):
    c = KIT[kind]; out = {}
    cc, cr = c['canopy']
    out['canopy'] = ellipsoid(cc, cr, 64, 32)
    fr = []                                                         # canopy bow and sill
    yy = cc[1] - cr[1] * 0.30; k = math.sqrt(max(1 - ((yy - cc[1]) / cr[1]) ** 2, 0)); pts = []
    for i in range(37):
        th = math.radians(-6 + 192 * i / 36)
        pts.append((cc[0] + (cr[0] * k + 0.012) * math.cos(th), yy, cc[2] + (cr[2] * k + 0.012) * math.sin(th)))
    fr += [tube(pts[i], pts[i + 1], 0.024, 8) for i in range(36)]
    out['frame'] = merge(fr)
    mt = []
    fy = c['fus'][-1][0]
    mt.append(tube((0, fy - 0.1, c['fus'][-1][2] - 0.03), (0, fy + 0.75, c['fus'][-1][2] - 0.03), 0.022, 8, 0.008))    # pitot probe
    for (gx, gy, gz, gl) in c['guns']:
        for sx in (-1, 1):
            mt.append(tube((sx * gx, gy - 0.1, gz), (sx * gx, gy + gl, gz), 0.045)); mt.append(tube((sx * gx, gy + gl - 0.16, gz), (sx * gx, gy + gl, gz), 0.07))
    for cp in c['caps']:
        if cp.get('mat') == 'metal' and cp.get('lance', False):
            for sx in (-1, 1):
                mt.append(tube((sx * cp['a'][0], cp['b'][1] + cp['r'] - 0.02, cp['a'][2]), (sx * cp['a'][0], cp['b'][1] + cp['r'] + 0.55, cp['a'][2]), 0.05, 12))
    for (nx, ny, nz, nr) in c['nozzles']:                           # engine nozzles: a ring of overlapping petals closing toward the exit
        for sx in ((-1, 1) if nx else (1,)):
            mt.append(tube((sx * nx, ny + 0.12, nz), (sx * nx, ny - 0.10, nz), nr * 1.04, 28))
            for i in range(14):
                a0 = 2 * math.pi * i / 14; a1 = a0 + 2 * math.pi / 14 * 0.92
                p = [(sx * nx + r_ * math.cos(a_), y_, nz + r_ * math.sin(a_)) for (r_, y_) in ((nr, ny - 0.08), (nr * 0.80, ny - 0.62)) for a_ in (a0, a1)]
                q_ = [(sx * nx + r_ * math.cos(a_), y_, nz + r_ * math.sin(a_)) for (r_, y_) in ((nr - 0.025, ny - 0.08), (nr * 0.80 - 0.02, ny - 0.62)) for a_ in (a0, a1)]
                mt.append((np.array(p + q_, np.float32), np.array([(0, 1, 3), (0, 3, 2), (4, 7, 5), (4, 6, 7), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3), (2, 3, 7), (2, 7, 6), (0, 4, 5), (0, 5, 1)], np.int32)))
    for (ax_, ay, az) in c.get('antennas', []):                     # blade aerials on the spine
        mt.append(box_mesh((ax_, ay, az + 0.10), (0.010, 0.13, 0.11)))
    out['metal'] = merge(mt)
    dk = []
    for cv in c['carve']:
        for sx in (-1, 1):
            dk.append(tube((sx * cv['a'][0], cv['a'][1] + 0.10, cv['a'][2]), (sx * cv['a'][0], cv['a'][1] + 0.16, cv['a'][2]), cv['r'] * 1.05, 20))
    for bx in c.get('carve_boxes', []):
        for sx in (-1, 1):
            dk.append(box_mesh((sx * bx['c'][0], bx['c'][1] - bx['h'][1] + 0.12, bx['c'][2]), (bx['h'][0] * 1.02, 0.03, bx['h'][2] * 1.02)))
    for (nx, ny, nz, nr) in c['nozzles']:
        for sx in ((-1, 1) if nx else (1,)):
            dk.append(tube((sx * nx, ny - 0.02, nz), (sx * nx, ny - 0.08, nz), nr * 0.97, 24))
    out['dark'] = merge(dk)
    ms, md = [], []
    for (mx, y0, y1, mz) in c.get('missiles', []):                  # a missile on each wingtip rail
        for sx in (-1, 1):
            X_ = sx * mx; zc = mz + 0.11
            ms.append(tube((X_, y0, zc), (X_, y1 - 0.32, zc), 0.072, 16)); md.append(tube((X_, y1 - 0.32, zc), (X_, y1, zc), 0.072, 16, 0.012))
            md.append(tube((X_, y0 + 0.9, zc), (X_, y0 + 1.0, zc), 0.074, 16))
            for a_ in (45, 135, 225, 315):
                ca, sa = math.cos(math.radians(a_)), math.sin(math.radians(a_))
                for (yc, hl, hh) in ((y0 + 0.20, 0.17, 0.11), (y1 - 0.75, 0.08, 0.06)):
                    v_, f_ = box_mesh((0, yc, 0), (0.006, hl, hh))
                    v_ = v_.copy(); v_[:, 2] += 0.072 + hh; xr = v_[:, 0] * ca - v_[:, 2] * sa; zr = v_[:, 0] * sa + v_[:, 2] * ca
                    v_[:, 0] = xr + X_; v_[:, 2] = zr + zc; ms.append((v_, f_))
    if ms: out['missile'] = merge(ms); out['missile_dark'] = merge(md)
    nx, ny, nz = c['nav']
    out['nav_port'] = ellipsoid((-nx, ny, nz + 0.05), (0.045, 0.07, 0.035), 10, 6)     # red on the left wingtip, green on the right, as on every aircraft
    out['nav_star'] = ellipsoid((nx, ny, nz + 0.05), (0.045, 0.07, 0.035), 10, 6)
    return out


# ------------------------------------------------------------------ render
def render(jobfile):
    for p in (os.path.join(HERE, '..', '..', 'toolkit', 'blend'),):
        if os.path.exists(os.path.join(p, 'bl_common.py')): sys.path.insert(0, p)
    import bl_common as B
    import bpy
    from mathutils import Euler

    def mnode(nt, op, a=None, b=None, c_=None, clamp=False):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate((a, b, c_)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    def mix(nt, kind_, fac, a, b):
        n = nt.nodes.new('ShaderNodeMix'); n.data_type = kind_
        for sock, v in ((n.inputs['Factor'], fac), (n.inputs['A'], a), (n.inputs['B'], b)):
            if isinstance(v, (int, float)): sock.default_value = v
            elif isinstance(v, tuple): sock.default_value = (*v, 1) if len(v) == 3 else v
            else: nt.links.new(v, sock)
        return n.outputs['Result']

    def mat_hull(kind, job_metal=0.35):
        """Gloss paint over armour plate. Upward faces take the craft's own painted map; flanks, fins and bellies take the
        same plating as a box-projected tile. Dirt gathers wherever the surface is hemmed in; plate edges are chipped to metal."""
        c = KIT[kind]; pj = json.load(open(os.path.join(BUILD, kind + '_paint.json')))
        m = bpy.data.materials.new('hull'); m.use_nodes = True
        nt = m.node_tree; L = nt.links; bsdf = nt.nodes['Principled BSDF']
        N = lambda k: nt.nodes.new(k)
        tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0]); sx, sy, sz = sep.outputs
        nsep = N('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], nsep.inputs[0])
        u = mnode(nt, 'MULTIPLY_ADD', sx, 1 / (pj['X1'] - pj['X0']), -pj['X0'] / (pj['X1'] - pj['X0']))
        v = mnode(nt, 'MULTIPLY_ADD', sy, 1 / (pj['Y1'] - pj['Y0']), -pj['Y0'] / (pj['Y1'] - pj['Y0']))
        uv = N('ShaderNodeCombineXYZ'); L.new(u, uv.inputs[0]); L.new(v, uv.inputs[1])

        def tex(path, cs, box=False):
            t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.image.colorspace_settings.name = cs; t.interpolation = 'Cubic'
            if box:
                t.projection = 'BOX'; t.projection_blend = 0.25; t.extension = 'REPEAT'
                mp = N('ShaderNodeVectorMath'); mp.operation = 'SCALE'; mp.inputs['Scale'].default_value = 1 / 5.12; L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs['Vector'])
            else:
                t.extension = 'EXTEND'; L.new(uv.outputs[0], t.inputs['Vector'])
            return t
        P = os.path.join(BUILD, kind)
        tcol, taux, taux2 = tex(P + '_col.png', 'sRGB'), tex(P + '_aux.png', 'Non-Color'), tex(P + '_aux2.png', 'Non-Color')
        sA, sB = tex(os.path.join(BUILD, 'side_a.png'), 'Non-Color', True), tex(os.path.join(BUILD, 'side_b.png'), 'Non-Color', True)
        sa = N('ShaderNodeSeparateColor'); L.new(taux.outputs['Color'], sa.inputs[0])
        sb = N('ShaderNodeSeparateColor'); L.new(taux2.outputs['Color'], sb.inputs[0])
        qa = N('ShaderNodeSeparateColor'); L.new(sA.outputs['Color'], qa.inputs[0])
        qb = N('ShaderNodeSeparateColor'); L.new(sB.outputs['Color'], qb.inputs[0])
        p_rough, p_height, p_metal, p_light = sa.outputs[0], sa.outputs[1], sa.outputs[2], sb.outputs[2]
        s_tone, s_height, s_rough, s_bare, s_metal = qa.outputs[0], qa.outputs[1], qa.outputs[2], qb.outputs[0], qb.outputs[1]
        col_ = c['color']
        sc_ = N('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; sc_.inputs[0].default_value = (col_[0] * 1.25, col_[1] * 1.25, col_[2] * 1.25); L.new(s_tone, sc_.inputs['Scale'])
        side = mix(nt, 'RGBA', s_bare, sc_.outputs[0], (0.40, 0.40, 0.41))
        top = N('ShaderNodeMapRange'); top.interpolation_type = 'SMOOTHSTEP'
        top.inputs['From Min'].default_value = 0.50; top.inputs['From Max'].default_value = 0.72
        L.new(nsep.outputs['Z'], top.inputs['Value']); topf = top.outputs[0]
        col = mix(nt, 'RGBA', topf, side, tcol.outputs['Color'])
        ao = N('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.45; ao.samples = 8
        aof = mnode(nt, 'POWER', ao.outputs['AO'], 1.6)
        dirt = N('ShaderNodeVectorMath'); dirt.operation = 'SCALE'; L.new(col, dirt.inputs[0]); L.new(mnode(nt, 'MULTIPLY_ADD', aof, 0.72, 0.28), dirt.inputs['Scale'])
        noise = N('ShaderNodeTexNoise'); L.new(tc.outputs['Object'], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 3.0; noise.inputs['Detail'].default_value = 6.0
        rough = mnode(nt, 'ADD', mnode(nt, 'MULTIPLY', mix(nt, 'FLOAT', topf, s_rough, p_rough), 0.62), mnode(nt, 'MULTIPLY_ADD', noise.outputs[0], 0.10, -0.05), clamp=True)
        hgt = mix(nt, 'FLOAT', topf, s_height, p_height)
        metal = mnode(nt, 'MAXIMUM', mix(nt, 'FLOAT', topf, s_metal, p_metal), job_metal)          # candy paint: colour carried in the reflection
        bump = N('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.85; bump.inputs['Distance'].default_value = 0.03
        L.new(hgt, bump.inputs['Height'])
        L.new(dirt.outputs[0], bsdf.inputs['Base Color']); L.new(rough, bsdf.inputs['Roughness']); L.new(metal, bsdf.inputs['Metallic']); L.new(bump.outputs[0], bsdf.inputs['Normal'])
        bsdf.inputs['Coat Weight'].default_value = 1.0; bsdf.inputs['Coat Roughness'].default_value = 0.035
        bsdf.inputs['Emission Color'].default_value = (*c['light'], 1)
        L.new(mnode(nt, 'MULTIPLY', mnode(nt, 'MULTIPLY', p_light, topf), 34.0), bsdf.inputs['Emission Strength'])
        return m

    def plain(name, color, rough, metal_=0.0, emit=None, coat=0.0):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal_
        if emit:
            b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
        if coat:
            b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.02
        return m

    def worn_metal(name, color, rough):
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt = m.node_tree; L = nt.links; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 1.0
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); L.new(tc.outputs['Object'], no.inputs['Vector'])
        no.inputs['Scale'].default_value = 11.0; no.inputs['Detail'].default_value = 6.0
        mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'; mul.inputs[0].default_value = color
        L.new(mnode(nt, 'MULTIPLY_ADD', no.outputs[0], 0.7, 0.65), mul.inputs['Scale']); L.new(mul.outputs[0], b.inputs['Base Color'])
        L.new(mnode(nt, 'MULTIPLY_ADD', no.outputs[0], 0.3, rough - 0.15), b.inputs['Roughness'])
        return m

    def ground_world(sc, level):
        """Black sky above. Below, the mare as the game shows it, with darker patches, so gloss paint and glass have real ground to reflect."""
        B.world_ground_bounce(sc, strength=level, sky=(0.55, 0.62, 0.80), sky_strength=0.02)
        nt = sc.world.node_tree; L = nt.links
        geo = next(n for n in nt.nodes if n.bl_idname == 'ShaderNodeNewGeometry'); e1 = next(n for n in nt.nodes if n.bl_idname == 'ShaderNodeEmission' and n.inputs['Strength'].default_value > 0.01)
        sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Incoming'], sp.inputs[0])
        dz = nt.nodes.new('ShaderNodeMath'); dz.operation = 'MAXIMUM'; dz.inputs[1].default_value = 0.06; L.new(sp.outputs['Z'], dz.inputs[0])
        px = nt.nodes.new('ShaderNodeMath'); px.operation = 'DIVIDE'; L.new(sp.outputs['X'], px.inputs[0]); L.new(dz.outputs[0], px.inputs[1])
        py = nt.nodes.new('ShaderNodeMath'); py.operation = 'DIVIDE'; L.new(sp.outputs['Y'], py.inputs[0]); L.new(dz.outputs[0], py.inputs[1])
        cv = nt.nodes.new('ShaderNodeCombineXYZ'); L.new(px.outputs[0], cv.inputs[0]); L.new(py.outputs[0], cv.inputs[1])
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5.0; no.inputs['Roughness'].default_value = 0.62
        L.new(cv.outputs[0], no.inputs['Vector'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.34; mr.inputs['From Max'].default_value = 0.68
        mr.inputs['To Min'].default_value = 0.25; mr.inputs['To Max'].default_value = 1.0; L.new(no.outputs[0], mr.inputs['Value'])
        ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = level; L.new(mr.outputs[0], ml.inputs[0])
        e1.inputs['Color'].default_value = (0.52, 0.50, 0.47, 1); L.new(ml.outputs[0], e1.inputs['Strength'])

    for job in json.load(open(jobfile)):
        t0 = time.time(); kind = job['kind']; c = KIT[kind]
        sc = B.reset(samples=job.get('samples', 128), res=tuple(job.get('res', (288, 288))), transparent=True)
        sun = job.get('sun', [-145, 30, 2.0])
        # Lit for beauty, like a product shot: a soft key from the sun's side, a box high behind that only curved and tilted faces can see, so flat
        # panels keep their colour and edges take the shine, a cool rim from the left and a warm one from the right, a top box. The real sun stays for hard glints.
        B.studio_world(sc, [
            dict(dir=(-0.50, -0.71, 0.50), cos0=0.80, cos1=0.90, color=(1.0, 0.96, 0.90), strength=job.get('key', 2.2)),
            dict(dir=(0.0, 0.60, 0.80), cos0=0.90, cos1=0.96, color=(0.90, 0.95, 1.0), strength=job.get('sheen', 3.0)),
            dict(dir=(-0.85, 0.35, 0.38), cos0=0.78, cos1=0.90, color=(0.55, 0.80, 1.0), strength=job.get('rim', 3.6)),
            dict(dir=(0.85, 0.35, 0.38), cos0=0.78, cos1=0.90, color=(1.0, 0.80, 0.66), strength=job.get('rim', 3.6) * 0.8),
            dict(dir=(0.0, 0.1, 1.0), cos0=0.86, cos1=0.95, color=(1, 1, 1), strength=job.get('top', 1.2))],
            ground_strength=job.get('ground', 0.12))
        B.add_sun(sc, sun[0], sun[1], sun[2])
        d = np.load(os.path.join(BUILD, kind + '_mesh.npz'))
        root = bpy.data.objects.new('enemy', None); sc.collection.objects.link(root)
        o = B.add_mesh_fast(sc, 'hull', d['verts'], d['faces'], d['normals']); o.data.materials.append(mat_hull(kind)); o.parent = root
        mats = {'canopy': plain('glass', (0.008, 0.010, 0.014), 0.03, 0.0, coat=1.0), 'frame': worn_metal('frame', (0.50, 0.50, 0.52), 0.20),
                'metal': worn_metal('metal', (0.42, 0.42, 0.44), 0.22), 'dark': plain('dark', (0.01, 0.006, 0.006), 0.8, emit=(c['light'], 1.6)),
                'missile': plain('missile', (0.50, 0.50, 0.48), 0.35, coat=0.5), 'missile_dark': plain('mdark', (0.03, 0.03, 0.035), 0.4),
                'nav_port': plain('np', (0.2, 0.01, 0.01), 0.3, emit=((1.0, 0.05, 0.03), 40.0)), 'nav_star': plain('ns', (0.01, 0.2, 0.03), 0.3, emit=((0.05, 1.0, 0.25), 40.0))}
        for k_, (v_, f_) in parts(kind).items():
            o = B.add_mesh_fast(sc, k_, v_, f_)
            try: o.data.shade_auto_smooth(angle=math.radians(40))
            except Exception: pass
            o.data.materials.append(mats[k_]); o.parent = root
        root.rotation_mode = 'ZXY'                                   # enemies fly toward the camera: nose to -Y
        root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), math.radians(job.get('roll', 0.0)), math.radians(180 + job.get('yaw', 0.0))), 'ZXY')
        cam = job['cam']; B.add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'))
        if job.get('depth'):                                         # a depth picture of the same view, near = white: the guide a picture model paints over
            dm = bpy.data.materials.new('depth'); dm.use_nodes = True; nt = dm.node_tree; nt.nodes.clear()
            cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange')
            mr.inputs['From Min'].default_value = job['depth'][0]; mr.inputs['From Max'].default_value = job['depth'][1]; mr.inputs['To Min'].default_value = 1.0; mr.inputs['To Max'].default_value = 0.06
            nt.links.new(cd.outputs['View Z Depth'], mr.inputs['Value'])
            em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(mr.outputs[0], em.inputs['Color'])
            om = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], om.inputs['Surface'])
            for o_ in sc.objects:
                if o_.type == 'MESH': o_.data.materials.clear(); o_.data.materials.append(dm)
            sc.cycles.samples = 12
            exr = job['out'].rsplit('.', 1)[0] + '.exr'; a = B.render_linear(sc, exr)
            import cv2
            cv2.imwrite(job['out'], (np.clip(a[..., 0], 0, 1) * np.clip(a[..., 3], 0, 1) * 255 + 0.5).astype(np.uint8))
            try: os.remove(exr)
            except Exception: pass
            print('job', job['out'], round(time.time() - t0, 1), 's'); continue
        exr = job['out'].rsplit('.', 1)[0] + '.exr'
        a = B.render_linear(sc, exr)
        if job.get('npy', True): np.save(job['out'].rsplit('.', 1)[0] + '.npy', a.astype(np.float16))
        B.save_png(job['out'], a, exposure=job.get('exposure', 1.0), bg=job.get('bg'))
        try: os.remove(exr)
        except Exception: pass
        print('job', job['out'], round(time.time() - t0, 1), 's')


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'mesh': build(sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.026)
    elif cmd == 'paint': paint(sys.argv[2])
    elif cmd == 'tile': side_tile()
    elif cmd == 'render': render(sys.argv[2])
