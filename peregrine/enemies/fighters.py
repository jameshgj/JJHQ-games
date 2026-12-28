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
    'dart': dict(                                   # red: a needle body, cropped delta, a long lance on each wingtip
        color=(0.40, 0.022, 0.018), dark=0.36, accent=(0.60, 0.58, 0.54), light=(1.0, 0.045, 0.02), seed=8,
        fus=[(-4.8, 0.42, 0.36, -0.30), (-2.2, 0.60, 0.52, -0.42), (0.6, 0.58, 0.60, -0.40), (2.6, 0.42, 0.46, -0.30), (4.4, 0.20, 0.22, -0.16), (5.6, 0.03, 0.04, -0.03)], p=2.3,
        wings=[dict(poly=[(0.45, 1.9), (3.6, -2.6), (3.75, -3.7), (2.3, -3.3), (0.45, -3.9)], t=(0.16, 0.045), z0=-0.06, dz=-0.025)],
        caps=[dict(a=(3.68, -3.9, -0.15), b=(3.68, 1.2, -0.15), r=0.115, k=0.05, mat='metal'),
              dict(a=(0.86, -4.7, -0.02), b=(0.86, 0.7, -0.02), r=0.37, k=0.16)],
        carve=[dict(a=(0.90, 0.25, -0.02), b=(0.90, 1.5, -0.02), r=0.27)],
        fins=[dict(poly=[(-4.6, 0.0), (-2.1, 0.0), (-3.6, 1.55), (-4.5, 1.55)], x=0.80, z=0.28, cant=24, t=0.05)],
        canopy=((0, 2.25, 0.47), (0.30, 1.05, 0.27)), nozzles=[(0.0, -4.8, 0.03, 0.34)],
        guns=[], nav=(3.68, -3.6, -0.15), frame=12.0, number='07'),
    'scout': dict(                                  # orange: a round crew pod under a big bubble, an engine pod each side
        color=(0.60, 0.110, 0.012), dark=0.30, accent=(0.035, 0.035, 0.04), light=(1.0, 0.40, 0.04), seed=11,
        fus=[(-3.0, 0.80, 0.72, -0.58), (-1.0, 1.22, 0.98, -0.80), (1.2, 1.14, 0.94, -0.76), (2.8, 0.64, 0.52, -0.48), (3.5, 0.06, 0.04, -0.10)], p=2.2,
        wings=[dict(poly=[(0.7, 1.05), (2.3, 0.55), (2.3, -1.75), (0.7, -2.2)], t=(0.15, 0.12), z0=0.06, dz=0.0)],
        caps=[dict(a=(2.3, -2.8, 0.08), b=(2.3, 1.6, 0.08), r=0.62, k=0.14)],
        carve=[dict(a=(2.3, 1.1, 0.08), b=(2.3, 2.8, 0.08), r=0.47)],
        fins=[dict(poly=[(-2.8, 0.0), (-1.1, 0.0), (-2.2, 1.05), (-2.85, 1.05)], x=2.3, z=0.62, cant=10, t=0.05)],
        canopy=((0, 1.50, 0.60), (0.84, 1.36, 0.56)), nozzles=[(2.3, -2.8, 0.08, 0.50)],
        guns=[(0.42, 2.8, -0.50, 1.0)], nav=(2.92, -0.6, 0.08), frame=10.0, number='23'),
    'diver': dict(                                  # purple: a drooped beak and wings swept forward, built to stoop
        color=(0.165, 0.050, 0.400), dark=0.42, accent=(0.62, 0.06, 0.40), light=(0.10, 0.24, 1.0), seed=29,
        fus=[(-5.0, 0.55, 0.42, -0.34), (-2.0, 0.84, 0.66, -0.46), (1.0, 0.74, 0.70, -0.46), (3.2, 0.50, 0.52, -0.42), (5.0, 0.24, 0.20, -0.44), (6.0, 0.04, -0.22, -0.40)], p=2.4,
        wings=[dict(poly=[(0.5, -0.6), (4.4, 1.9), (4.7, 1.1), (1.9, -3.2), (0.5, -3.8)], t=(0.18, 0.045), z0=0.04, dz=-0.10)],
        caps=[dict(a=(1.06, -5.1, 0.14), b=(1.06, -1.0, 0.14), r=0.42, k=0.16),
              dict(a=(4.52, 0.9, -0.44), b=(4.52, 3.1, -0.44), r=0.10, k=0.05, mat='metal')],
        carve=[dict(a=(1.10, -1.45, 0.14), b=(1.10, -0.2, 0.14), r=0.31)],
        fins=[dict(poly=[(-4.9, 0.0), (-2.7, 0.0), (-4.1, 1.45), (-4.95, 1.45)], x=1.06, z=0.48, cant=32, t=0.05)],
        canopy=((0, 2.45, 0.58), (0.36, 1.2, 0.30)), nozzles=[(1.06, -5.1, 0.14, 0.38)],
        guns=[], nav=(4.52, 1.0, -0.44), frame=13.0, number='41'),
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
        d = smin(d, dw, 0.16)

    def capsule(a, b, r):
        a = np.array(a); b = np.array(b); ba = b - a
        px, py, pz = ax - a[0], Y - a[1], Z - a[2]
        h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / (ba @ ba), 0, 1)
        return (np.sqrt((px - ba[0] * h) ** 2 + (py - ba[1] * h) ** 2 + (pz - ba[2] * h) ** 2) - r).astype(np.float32)
    for cp in c['caps']:
        d = smin(d, capsule(cp['a'], cp['b'], cp['r']), cp.get('k', 0.14))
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
    v, f, n, _ = measure.marching_cubes(d, level=0.0, spacing=(vox, vox, vox))
    v += np.array([xs[0], ys[0], zs[0]], np.float32); n = -n; v[:, 0] = np.maximum(v[:, 0], 0)
    p0, p1, p2 = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    f = f[np.linalg.norm(np.cross(p1 - p0, p2 - p0), axis=1) > 1e-10]
    vm = v.copy(); vm[:, 0] *= -1; nm = n.copy(); nm[:, 0] *= -1
    V = np.vstack([v, vm]); F = np.vstack([f, f[:, ::-1] + len(v)]); N = np.vstack([n, nm])
    np.savez_compressed(os.path.join(BUILD, f'{kind}_mesh.npz'), verts=V, faces=F, normals=N)
    print(kind, 'mesh', len(V), 'verts', len(F), 'tris', 'grid', X.shape)


# ------------------------------------------------------------------ paint
def paint(kind):
    import cv2
    import cairocffi as cairo
    c = KIT[kind]; ext = extents(c)
    PX = 0.01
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
    a, b = c['wings'][0]['poly'][0], c['wings'][0]['poly'][1]
    ex, ey = b[0] - a[0], b[1] - a[1]; le_len = math.hypot(ex, ey); ex /= le_len; ey /= le_len
    s_al = (AX - a[0]) * ex + (YY - a[1]) * ey                    # along the leading edge
    s_pp = (AX - a[0]) * ey - (YY - a[1]) * ex                    # distance behind it
    dle = seg_dist(AX, YY, a, b).astype(np.float32)
    dcp = np.full((H, W), 1e9, np.float32); dcm = np.full((H, W), 1e9, np.float32)
    for cp in c['caps']:
        dd = (seg_dist(AX, YY, cp['a'][:2], cp['b'][:2]) - cp['r']).astype(np.float32)
        if cp.get('mat') == 'metal': dcm = np.minimum(dcm, dd)
        else: dcp = np.minimum(dcp, dd)
    body = np.minimum(dfus, dcp)
    d_on = np.minimum(np.minimum(body, dwing), dcm)
    on = aa(d_on - 0.03); near = aa(d_on - 0.12)
    onwing = (dwing < 0) & (body > 0)

    col = np.zeros((H, W, 3), np.float32); rough = np.full((H, W), 0.50, np.float32); height = np.full((H, W), 0.5, np.float32)
    metal = np.zeros((H, W), np.float32); glow = np.zeros((H, W), np.float32)
    S = dict(col=col, rough=rough, metal=metal, height=height)

    def put(mask, cc=None, r=None, m=None, h=None):
        if cc is not None:
            cc = np.asarray(cc, np.float32)
            if cc.ndim == 1: cc = cc[None, None, :]
            S['col'] = S['col'] * (1 - mask[..., None]) + cc * mask[..., None]
        if r is not None: S['rough'] = S['rough'] * (1 - mask) + r * mask
        if m is not None: S['metal'] = S['metal'] * (1 - mask) + m * mask
        if h is not None: S['height'] = S['height'] * (1 - mask) + h * mask

    # ---- two tones in hard-edged splinters, the way aggressor squadrons paint (cells round random points)
    BASE = np.array(c['color'], np.float32)
    n_s = 11; sx_ = rng.uniform(X0, X1, n_s); sy_ = rng.uniform(Y0, Y1, n_s); st = (np.arange(n_s) % 2 == 0)
    best = np.full((H, W), 1e9, np.float32); lab = np.zeros((H, W), bool)
    for i in range(n_s):
        dd = (XX - sx_[i]) ** 2 * 0.55 + (YY - sy_[i]) ** 2
        m_ = dd < best; best = np.where(m_, dd, best); lab = np.where(m_, st[i], lab)
    # ---- skin panels: rows parallel to the leading edge on the wing, frames and stringers on the body
    u = np.where(onwing, s_pp / 0.62, YY / 0.80); v = np.where(onwing, s_al / 0.95, AX / 0.46)
    iu = np.floor(u).astype(np.int32); v = v + 0.5 * (iu & 1); iv = np.floor(v).astype(np.int32)
    RT = rng.random((1024, 1024)).astype(np.float32)
    pr = RT[(iu + onwing * 37) % 1024, (iv * 7 + (XX > 0) * 131) % 1024]
    tone = 0.84 + 0.30 * pr + 0.12 * (noise(1.6, 3, 1) - 0.5)
    fade = 1.0 + 0.22 * np.clip(noise(2.2, 3, 2) - 0.5, 0, 1)          # sun-chalked patches lift toward pale
    two = np.where(lab, c['dark'], 1.0).astype(np.float32)
    base = BASE[None, None, :] * (tone * two)[..., None]
    base = base * (2 - fade)[..., None] + (fade - 1)[..., None] * (BASE.mean() * 1.6)
    S['col'] = base.astype(np.float32).copy()
    fu, fv = u - np.floor(u), v - np.floor(v)
    edge = np.minimum(np.minimum(fu, 1 - fu) * np.where(onwing, 0.62, 0.80), np.minimum(fv, 1 - fv) * np.where(onwing, 0.95, 0.46))
    line = aa(edge - 0.005, 0.004) * on
    put(line * 0.85, cc=BASE * 0.10, r=0.65, h=0.20)
    rivet = aa(np.abs(edge - 0.028) - 0.004, 0.003) * (((s_al * 29 + AX * 17 + YY * 23) % 1.0) < 0.5) * on
    put(rivet * (1 - line) * 0.6, cc=base * 0.7, h=0.44)
    # ---- dark erosion strips on the leading edges, control-surface hinge lines
    put(aa(dle - 0.11) * aa(dwing - 0.02), cc=np.array([0.028, 0.030, 0.034]) * (0.8 + 0.5 * noise(0.3, 3, 4))[..., None], r=0.55)
    te = c['wings'][0]['poly']
    dte = np.minimum.reduce([seg_dist(AX, YY, te[i], te[i + 1]) for i in range(2, len(te) - 1)]).astype(np.float32)
    put(aa(np.abs(dte - 0.55) - 0.007, 0.004) * (dwing < -0.05) * (body > 0.1), cc=BASE * 0.06, h=0.12)
    # ---- bare metal: lances and pods flagged as metal, intake lips, hot section at the tail
    hn = noise(0.4, 4, 9, aniso=(0.3, 2.0))
    ti = np.stack([0.36 + 0.10 * hn, 0.35 + 0.09 * hn, 0.34 + 0.08 * hn], -1)
    put(aa(dcm - 0.01), cc=ti, r=0.30, m=0.95)
    for cv in c['carve']:
        lip = aa(np.abs(seg_dist(AX, YY, cv['a'][:2], cv['b'][:2]) - cv['r'] - 0.035) - 0.04, 0.01) * (YY > cv['a'][1] + 0.25)
        put(lip, cc=ti * 1.2, r=0.22, m=0.95)
    for (nx, ny, nz, nr) in c['nozzles']:
        k = np.clip((ny + 1.1 - YY) / 1.1, 0, 1) * aa(np.abs(AX - nx) - nr - 0.12, 0.08) * on
        tint = np.stack([0.26 + 0.08 * hn, 0.22 + 0.06 * hn, 0.30 + 0.12 * hn], -1)
        put(k, cc=ti * 0.8 * (1 - k[..., None]) + tint * k[..., None], r=0.32, m=0.9)
    # ---- formation lights: thin strips in the squadron colour, one along each leading edge, two down the spine
    cy, cr = c['canopy']
    glow = np.maximum(glow, onwing * aa(np.abs(s_pp - 0.24) - 0.011, 0.006) * (s_al > 0.12 * le_len) * (s_al < 0.80 * le_len))
    glow = np.maximum(glow, aa(np.abs(AX - 0.17) - 0.009, 0.006) * (YY < cy[1] - cr[1] - 0.15) * (YY > fy[0] + 0.9) * (dfus < -0.05))
    coam = aa(np.hypot((AX - cy[0]) / (cr[0] + 0.07), (YY - cy[1]) / (cr[1] + 0.09)) - 1.0, 0.02)                 # dark coaming under and round the glass
    put(coam, cc=(0.012, 0.012, 0.014), r=0.6)
    put(glow, cc=np.array(c['light']) * 0.6, r=0.25)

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

    PALE = (0.66, 0.64, 0.60); ACC = c['accent']
    mid = lambda t_, back: (a[0] + ex * le_len * t_ + ey * back, a[1] + ey * le_len * t_ - ex * back)
    if kind == 'dart':
        for sx in (-1, 1):                                          # a pale band across each wing, parallel to the leading edge
            cx.new_path(); cx.set_source_rgb(*ACC)
            p0, p1, p2, p3 = mid(0.22, 0.95), mid(0.92, 0.95), mid(0.92, 1.62), mid(0.22, 1.62)
            cx.move_to(sx * p0[0], p0[1]); cx.line_to(sx * p1[0], p1[1]); cx.line_to(sx * p2[0], p2[1]); cx.line_to(sx * p3[0], p3[1]); cx.close_path(); cx.fill()
        cx.new_path(); cx.set_source_rgb(0.02, 0.02, 0.022)          # anti-glare panel ahead of the windscreen
        cx.move_to(-0.20, 3.2); cx.line_to(0.20, 3.2); cx.line_to(0.08, 4.9); cx.line_to(-0.08, 4.9); cx.close_path(); cx.fill()
        DK = (0.10, 0.012, 0.010); q = mid(0.60, 1.285)
        text(c['number'], -q[0] + 0.42, q[1] + 0.21, 0.48, rgb=DK, spacing=0.04); emblem(q[0], q[1], 0.23, DK)
        for sx in (-1, 1):
            cx.set_source_rgb(0.30, 0.02, 0.02); cx.rectangle(sx * 3.68 - 0.13, 0.55, 0.26, 0.22); cx.fill()
    elif kind == 'scout':
        cx.new_path(); cx.set_source_rgb(0.02, 0.02, 0.022)
        cx.move_to(-0.52, 2.55); cx.line_to(0.52, 2.55); cx.line_to(0.20, 3.45); cx.line_to(-0.20, 3.45); cx.close_path(); cx.fill()
        for sx in (-1, 1):
            cx.set_source_rgb(*ACC); cx.rectangle(sx * 1.5 - 0.42, -1.9, 0.84, 2.7); cx.fill()     # black walkway on each stub wing
            for k in range(7):                                      # hazard band round each pod: yellow and black
                cx.set_source_rgb(*((0.62, 0.42, 0.02) if k % 2 else (0.02, 0.02, 0.022)))
                cx.rectangle(sx * 2.3 - 0.66 + k * 0.19, 0.10, 0.19, 0.30); cx.fill()
            cx.set_source_rgb(*PALE); cx.rectangle(sx * 2.3 - 0.66, -1.55, 1.32, 0.22); cx.fill()
        text(c['number'], 0.42, -1.35, 0.60, rgb=(0.03, 0.03, 0.035), spacing=0.05); emblem(0.0, -2.35, 0.30, (0.03, 0.03, 0.035))
    else:
        for sx in (-1, 1):                                          # a thin bright stripe behind each leading edge
            cx.new_path(); cx.set_source_rgb(*ACC)
            p0, p1, p2, p3 = mid(0.10, 0.58), mid(0.97, 0.58), mid(0.97, 0.80), mid(0.10, 0.80)
            cx.move_to(sx * p0[0], p0[1]); cx.line_to(sx * p1[0], p1[1]); cx.line_to(sx * p2[0], p2[1]); cx.line_to(sx * p3[0], p3[1]); cx.close_path(); cx.fill()
        cx.new_path(); cx.set_source_rgb(0.02, 0.02, 0.022)
        cx.move_to(-0.22, 3.6); cx.line_to(0.22, 3.6); cx.line_to(0.10, 5.3); cx.line_to(-0.10, 5.3); cx.close_path(); cx.fill()
        text(c['number'], -1.55, -1.75, 0.58, rgb=PALE, spacing=0.05); emblem(2.15, -1.45, 0.32, PALE)
    for sx in (-1, 1):                                              # small stencils every aircraft carries
        text('NO STEP', sx * (a[0] + 1.3) + 0.25, a[1] + ey * 1.3 - 1.1, 0.075, rgb=PALE)
        cx.set_source_rgb(0.62, 0.42, 0.02); cx.set_line_width(0.012)
        cx.rectangle(sx * (cy[0] + cr[0] + 0.16) - 0.09, cy[1] - 0.25, 0.18, 0.12); cx.stroke()
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32) / 255.0
    ma = buf[..., 3]
    mrgb = np.where(ma[..., None] > 1e-4, buf[..., 2::-1] / np.maximum(ma[..., None], 1e-4), 0)
    mrgb = np.where(mrgb <= 0.04045, mrgb / 12.92, ((mrgb + 0.055) / 1.055) ** 2.4)
    ma = ma * (0.74 + 0.26 * (noise(0.07, 3, 31) > 0.33)) * on * (1 - glow) * (dcm > 0.02)
    col = S['col'] * (1 - ma[..., None]) + mrgb * ma[..., None] * (0.85 + 0.3 * noise(0.8, 3, 33))[..., None]
    col = col * (1 - 0.5 * line[..., None] * ma[..., None])          # panel lines show through the markings
    # ---- wear: soot back from the intakes and guns and round the tail, streaks trailing aft, chipped leading edges
    soot = np.zeros((H, W), np.float32)
    for cv in c['carve']:
        soot = np.maximum(soot, 0.35 * np.exp(-((AX - cv['a'][0]) / (cv['r'] * 1.3)) ** 2) * np.clip(1 - (cv['a'][1] - YY) / 3.2, 0, 1) * (YY < cv['a'][1]))
    soot = np.maximum(soot, 0.55 * np.clip((fy[0] + 1.0 - YY) / 1.0, 0, 1))
    soot = np.clip(soot * (0.5 + 1.0 * noise(0.15, 3, 41)), 0, 1) * on * (1 - glow)
    col = col * (1 - 0.8 * soot[..., None]) + np.array([0.02, 0.018, 0.016]) * 0.25 * soot[..., None]
    S['rough'] = np.clip(S['rough'] + 0.2 * soot, 0, 1)
    streak = noise(0.5, 4, 51, aniso=(0.10, 6.0))
    grime = 1.0 - 0.28 * np.clip(noise(1.4, 4, 52) - 0.35, 0, 1) - 0.24 * np.clip(streak - 0.45, 0, 1) * 2
    col *= np.where(glow > 0.3, 1.0, grime)[..., None]
    chip = (noise(0.05, 3, 61) > 0.72) * near * aa(dle - 0.09) * aa(dwing - 0.02) * 0.8
    col = col * (1 - chip[..., None]) + np.array([0.38, 0.38, 0.39]) * chip[..., None]
    metal = np.maximum(S['metal'], chip * 0.9)

    to_srgb = lambda a_: np.where(np.clip(a_, 0, 1) <= 0.0031308, np.clip(a_, 0, 1) * 12.92, 1.055 * np.power(np.clip(a_, 0, 1), 1 / 2.4) - 0.055)
    P = os.path.join(BUILD, kind)
    cv2.imwrite(P + '_col.png', (to_srgb(col)[..., ::-1] * 255 + 0.5).astype(np.uint8))
    cv2.imwrite(P + '_aux.png', (np.stack([metal, np.clip(S['height'], 0, 1), np.clip(S['rough'], 0, 1)], -1) * 255 + 0.5).astype(np.uint8))   # R rough, G height, B metal
    cv2.imwrite(P + '_aux2.png', (np.stack([glow, on, np.zeros_like(on)], -1) * 255 + 0.5).astype(np.uint8))                                # G on, B lights
    prev = to_srgb(col * on[..., None] + glow[..., None] * np.array(c['light']))
    cv2.imwrite(P + '_paint_preview.jpg', cv2.resize((prev[..., ::-1] * 255).astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_AREA))
    json.dump(dict(X0=X0, X1=X1, Y0=Y0, Y1=Y1), open(P + '_paint.json', 'w'))
    print(kind, 'paint', W, H)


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


def parts(kind):
    c = KIT[kind]; out = {}
    cc, cr = c['canopy']
    out['canopy'] = ellipsoid(cc, cr, 64, 32)
    out['tub'] = ellipsoid((cc[0], cc[1], cc[2] - cr[2] * 0.10), (cr[0] * 0.90, cr[1] * 0.93, cr[2] * 0.42), 32, 16)       # the dark well under the glass
    # these are robot craft: under the glass sits a sensor ball on a gimbal, its lens looking where the nose points
    er = min(cr[0], cr[2]) * 0.50; ec = (cc[0], cc[1] + cr[1] * 0.30, cc[2] + cr[2] * 0.30)
    out['eyeball'] = ellipsoid(ec, (er, er, er), 24, 14)
    out['lens'] = ellipsoid((ec[0], ec[1] + er * 0.62, ec[2] + er * 0.52), (er * 0.52, er * 0.34, er * 0.44), 16, 10)
    fr = []                                                         # the canopy bow
    for yy in (cc[1] - cr[1] * 0.30,):
        k = math.sqrt(max(1 - ((yy - cc[1]) / cr[1]) ** 2, 0)); pts = []
        for i in range(37):
            th = math.radians(-6 + 192 * i / 36)
            pts.append((cc[0] + (cr[0] * k + 0.012) * math.cos(th), yy, cc[2] + (cr[2] * k + 0.012) * math.sin(th)))
        fr += [tube(pts[i], pts[i + 1], 0.026, 8) for i in range(36)]
    fy = c['fus'][-1][0]
    fr.append(tube((0, fy - 0.1, c['fus'][-1][2] - 0.03), (0, fy + 0.75, c['fus'][-1][2] - 0.03), 0.022, 8, 0.008))    # pitot probe
    out['frame'] = merge(fr)
    mt = []
    for (gx, gy, gz, gl) in c['guns']:
        for sx in (-1, 1):
            mt.append(tube((sx * gx, gy - 0.1, gz), (sx * gx, gy + gl, gz), 0.045)); mt.append(tube((sx * gx, gy + gl - 0.16, gz), (sx * gx, gy + gl, gz), 0.07))
    for cp in c['caps']:
        if cp.get('mat') == 'metal':
            for sx in (-1, 1):                                      # a muzzle sleeve on each lance
                mt.append(tube((sx * cp['a'][0], cp['b'][1] + cp['r'] - 0.02, cp['a'][2]), (sx * cp['a'][0], cp['b'][1] + cp['r'] + 0.55, cp['a'][2]), 0.05, 12))
    for (nx, ny, nz, nr) in c['nozzles']:
        for sx in ((-1, 1) if nx else (1,)):
            mt.append(tube((sx * nx, ny + 0.10, nz), (sx * nx, ny - 0.42, nz), nr, 24, nr * 0.86))
    out['metal'] = merge(mt)
    dk = []
    for cv in c['carve']:
        for sx in (-1, 1):
            dk.append(tube((sx * cv['a'][0], cv['a'][1] + 0.10, cv['a'][2]), (sx * cv['a'][0], cv['a'][1] + 0.16, cv['a'][2]), cv['r'] * 1.05, 20))
    out['dark'] = merge(dk)
    nx, ny, nz = c['nav']
    out['nav_port'] = ellipsoid((-nx, ny, nz + 0.02), (0.07, 0.10, 0.07), 10, 6)       # red on the left wingtip, green on the right, as on every aircraft
    out['nav_star'] = ellipsoid((nx, ny, nz + 0.02), (0.07, 0.10, 0.07), 10, 6)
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

    def mat_hull(kind):
        c = KIT[kind]; pj = json.load(open(os.path.join(BUILD, kind + '_paint.json')))
        m = bpy.data.materials.new('hull'); m.use_nodes = True
        nt = m.node_tree; L = nt.links; bsdf = nt.nodes['Principled BSDF']
        N = lambda k: nt.nodes.new(k)
        tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0]); sx, sy, sz = sep.outputs
        nsep = N('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], nsep.inputs[0])
        u = mnode(nt, 'MULTIPLY_ADD', sx, 1 / (pj['X1'] - pj['X0']), -pj['X0'] / (pj['X1'] - pj['X0']))
        v = mnode(nt, 'MULTIPLY_ADD', sy, 1 / (pj['Y1'] - pj['Y0']), -pj['Y0'] / (pj['Y1'] - pj['Y0']))
        uv = N('ShaderNodeCombineXYZ'); L.new(u, uv.inputs[0]); L.new(v, uv.inputs[1])

        def tex(suffix, cs):
            t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(BUILD, kind + suffix)); t.image.colorspace_settings.name = cs
            t.extension = 'EXTEND'; t.interpolation = 'Cubic'; L.new(uv.outputs[0], t.inputs['Vector']); return t
        tcol, taux, taux2 = tex('_col.png', 'sRGB'), tex('_aux.png', 'Non-Color'), tex('_aux2.png', 'Non-Color')
        sa = N('ShaderNodeSeparateColor'); L.new(taux.outputs['Color'], sa.inputs[0])
        sb = N('ShaderNodeSeparateColor'); L.new(taux2.outputs['Color'], sb.inputs[0])
        p_rough, p_height, p_metal, p_light = sa.outputs[0], sa.outputs[1], sa.outputs[2], sb.outputs[2]
        col_ = c['color']
        sv = N('ShaderNodeCombineXYZ'); L.new(sy, sv.inputs[0]); L.new(sz, sv.inputs[1])
        brick = N('ShaderNodeTexBrick'); brick.offset = 0.5; L.new(sv.outputs[0], brick.inputs['Vector'])
        brick.inputs['Color1'].default_value = (col_[0] * 0.50, col_[1] * 0.50, col_[2] * 0.50, 1); brick.inputs['Color2'].default_value = (col_[0] * 0.66, col_[1] * 0.66, col_[2] * 0.66, 1)
        brick.inputs['Mortar'].default_value = (col_[0] * 0.10, col_[1] * 0.10, col_[2] * 0.10, 1); brick.inputs['Scale'].default_value = 1.0
        brick.inputs['Mortar Size'].default_value = 0.005; brick.inputs['Brick Width'].default_value = 0.8; brick.inputs['Row Height'].default_value = 0.42
        top = N('ShaderNodeMapRange'); top.interpolation_type = 'SMOOTHSTEP'
        top.inputs['From Min'].default_value = 0.05; top.inputs['From Max'].default_value = 0.30
        L.new(nsep.outputs['Z'], top.inputs['Value']); topf = top.outputs[0]
        noise = N('ShaderNodeTexNoise'); L.new(tc.outputs['Object'], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 2.4; noise.inputs['Detail'].default_value = 6.0
        wob = mnode(nt, 'MULTIPLY_ADD', noise.outputs[0], 0.18, -0.09)
        col = mix(nt, 'RGBA', topf, brick.outputs['Color'], tcol.outputs['Color'])
        rough = mnode(nt, 'ADD', mix(nt, 'FLOAT', topf, 0.5, p_rough), wob, clamp=True)
        hgt = mix(nt, 'FLOAT', topf, mnode(nt, 'SUBTRACT', 0.5, mnode(nt, 'MULTIPLY', brick.outputs['Fac'], 0.3)), p_height)
        hgt = mnode(nt, 'ADD', hgt, mnode(nt, 'MULTIPLY', noise.outputs[0], 0.30))
        metal = mnode(nt, 'MAXIMUM', mnode(nt, 'MULTIPLY', p_metal, topf), 0.06)
        bump = N('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.45; bump.inputs['Distance'].default_value = 0.012
        L.new(hgt, bump.inputs['Height'])
        L.new(col, bsdf.inputs['Base Color']); L.new(rough, bsdf.inputs['Roughness']); L.new(metal, bsdf.inputs['Metallic']); L.new(bump.outputs[0], bsdf.inputs['Normal'])
        try:
            bsdf.inputs['Coat Weight'].default_value = 0.12; bsdf.inputs['Coat Roughness'].default_value = 0.35
        except Exception: pass
        bsdf.inputs['Emission Color'].default_value = (*c['light'], 1)
        L.new(mnode(nt, 'MULTIPLY', mnode(nt, 'MULTIPLY', p_light, topf), 2.4), bsdf.inputs['Emission Strength'])
        return m

    def plain(name, color, rough, metal_=0.0, emit=None, coat=0.0):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal_
        if emit:
            b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
        if coat:
            try:
                b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.03
            except Exception: pass
        return m

    def smoked():                                                   # smoked canopy glass: you see in, dimly, and the sun glints off it
        m = bpy.data.materials.new('smoked'); m.use_nodes = True
        nt = m.node_tree; L = nt.links; nt.nodes.remove(nt.nodes['Principled BSDF'])
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (0.36, 0.27, 0.15, 1)
        gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.03
        fr_ = nt.nodes.new('ShaderNodeFresnel'); fr_.inputs['IOR'].default_value = 1.6
        mx = nt.nodes.new('ShaderNodeMixShader'); L.new(fr_.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
        return m

    for job in json.load(open(jobfile)):
        t0 = time.time(); kind = job['kind']; c = KIT[kind]
        sc = B.reset(samples=job.get('samples', 128), res=tuple(job.get('res', (288, 288))), transparent=True)
        sun = job.get('sun', [-145, 30, 4.0])
        B.world_ground_bounce(sc, strength=job.get('bounce', 0.17), sky=(0.55, 0.62, 0.80), sky_strength=0.02)
        B.add_sun(sc, sun[0], sun[1], sun[2])
        d = np.load(os.path.join(BUILD, kind + '_mesh.npz'))
        root = bpy.data.objects.new('enemy', None); sc.collection.objects.link(root)
        o = B.add_mesh_fast(sc, 'hull', d['verts'], d['faces'], d['normals']); o.data.materials.append(mat_hull(kind)); o.parent = root
        mats = {'canopy': smoked(), 'tub': plain('tub', (0.010, 0.010, 0.012), 0.7), 'eyeball': plain('ball', (0.05, 0.05, 0.055), 0.30, 0.9),
                'lens': plain('lens', (0.02, 0.02, 0.02), 0.1, emit=(c['light'], 7.0), coat=1.0), 'frame': plain('frame', (0.03, 0.03, 0.035), 0.45),
                'metal': plain('metal', (0.20, 0.20, 0.21), 0.34, 1.0), 'dark': plain('dark', (0.006, 0.006, 0.007), 0.8),
                'nav_port': plain('np', (0.2, 0.01, 0.01), 0.3, emit=((1.0, 0.05, 0.03), 40.0)), 'nav_star': plain('ns', (0.01, 0.2, 0.03), 0.3, emit=((0.05, 1.0, 0.25), 40.0))}
        for k_, (v_, f_) in parts(kind).items():
            o = B.add_mesh_fast(sc, k_, v_, f_)
            try: o.data.shade_auto_smooth(angle=math.radians(50))
            except Exception: pass
            o.data.materials.append(mats[k_]); o.parent = root
        root.rotation_mode = 'ZXY'                                   # enemies fly toward the camera: nose to -Y
        root.rotation_euler = Euler((math.radians(job.get('pitch', 0.0)), math.radians(job.get('roll', 0.0)), math.radians(180 + job.get('yaw', 0.0))), 'ZXY')
        cam = job['cam']; B.add_camera(sc, cam['pos'], cam['target'], fov_deg=cam.get('fov'))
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
    elif cmd == 'render': render(sys.argv[2])
