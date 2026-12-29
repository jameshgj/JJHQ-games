# Path-traced Norway lemming built on a skeleton, walking on snow that reacts to it.
# Run:  PHI=0.08 RES=640 SPP=20 NHAIR=80000 OUT=/path/out.png python3 lemming2.py
#       VIEW=xray  -> the skeleton inside the body, side view, with labels (no fur)
import os, sys, math, json, numpy as np, bpy
from mathutils import Vector
from skimage import measure
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from scipy.interpolate import CubicSpline
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig
from rig import smooth, ell, cap, smin

RES = int(os.environ.get("RES", 640)); SPP = int(os.environ.get("SPP", 20)); NHAIR = int(os.environ.get("NHAIR", 80000))
OUT = os.environ.get("OUT", "./out/lem2.png"); SEED = int(os.environ.get("SEED", 3))
VIEW = os.environ.get("VIEW", "beauty"); PHI = float(os.environ.get("PHI", 0.88)); FUR = int(os.environ.get("FUR", 1))
LABELS = int(os.environ.get("LABELS", 1)); CAMV = os.environ.get("CAM", "trail")
XRAY = VIEW == "xray"
rng = np.random.default_rng(SEED)
P = rig.set_pose(PHI); BOB = np.array([0.0, P['bob'], 0.0])
SINK = 0.55                                   # how far the soles sit below the untouched snow surface
LIMBS = ('FL', 'FR', 'HL', 'HR')

# ================================================================= geometry from the rig
def mc(fn, lo, hi, h):
    xs = np.arange(lo[0], hi[0], h); ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h)
    G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1)
    vol = fn(G.reshape(-1, 3)).reshape(G.shape[:3])
    V, F, _, _ = measure.marching_cubes(vol, 0.0, spacing=(h, h, h))
    return V + np.array([xs[0], ys[0], zs[0]]), F
V, F = mc(lambda p: rig.lem(p)[0], (-15.0, -0.6, -6.8), (16.6, 10.6, 6.8), 0.14)
print("body mesh", V.shape, F.shape)
paws = []
for key in LIMBS:
    lb = P[key]; root = lb['W'] if lb['kind'] == 'F' else lb['A']
    pp = np.array([q for tup in rig.paw_points(lb) for q in tup] + [lb['B'], root])
    Vp, Fp = mc(lambda p, lb=lb: rig.paw_sdf(p, lb)[0], pp.min(0) - 0.85, pp.max(0) + 0.85, 0.05)
    paws.append((key, lb, Vp, Fp, rig.paw_sdf(Vp, lb)[1]))

# ================================================================= noise
_NZ = [np.random.default_rng(100 + i).random((256, 256)) for i in range(7)]
def vn(x, z, scale, i):
    return map_coordinates(_NZ[i], [np.mod(x / scale, 256.0), np.mod(z / scale, 256.0)], order=3, mode='grid-wrap') - 0.5
def vnoise3(p):
    i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f)
    def hsh(ix, iy, iz):
        n = ix.astype(np.uint64) * np.uint64(374761393) + iy.astype(np.uint64) * np.uint64(668265263) + iz.astype(np.uint64) * np.uint64(1274126177)
        n = (n ^ (n >> np.uint64(13))) * np.uint64(1274126177); n = n ^ (n >> np.uint64(16))
        return (n & np.uint64(0xFFFFFF)).astype(np.float64) / float(0xFFFFFF)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out = out + w * hsh(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz)
    return out - 0.5

# ================================================================= snow that remembers where the feet went
def trail(x):
    t = np.minimum(np.asarray(x, float) + 12.0, 0.0); return -0.006 * t * t, np.arctan(-0.012 * t)
PRINTS = []
for (px, pz, kind, side, age) in rig.footprints(PHI, 7):
    zc, yaw = trail(px); PRINTS.append((px, pz + float(zc), float(yaw), kind, side, age))
CLUMPS = [(-31.0, 17.0), (17.0, 15.0), (-46.0, -21.0), (37.0, -5.0), (-66.0, 26.0), (40.0, 34.0), (-58.0, 62.0), (8.0, 76.0), (-22.0, 104.0), (34.0, 52.0), (-92.0, 44.0)]
def print_shapes(kind, side):
    D = rig.FORE_DIG if kind == 'F' else rig.HIND_DIG
    shp = [(-0.45, 0.0, 0.80, 0.66)] if kind == 'F' else [(-1.25, 0.0, 1.45, 0.56)]
    for zl, sp, ln in zip(D['z'], D['splay'], D['ln']):
        sr = math.radians(sp); u0 = -0.15; w0 = side * zl * 0.9
        for t, r in ((0.45, 0.24), (0.95, 0.22)): shp.append((u0 + ln * t * math.cos(sr), w0 + side * ln * t * math.sin(sr), r, r))
        cl = ln + D['claw'] * 0.8; shp.append((u0 + cl * math.cos(sr), w0 + side * cl * math.sin(sr), 0.11, 0.11))
    return shp
def ground(x, z, fine=True):
    shape = np.shape(x); x = np.asarray(x, float).ravel(); z = np.asarray(z, float).ravel()
    m = smooth(14, 50, np.hypot(x, z))
    g = SINK + m * (2.4 * vn(x, z, 130, 0) + 1.0 * vn(x, z, 47, 1) + 0.4 * vn(x, z, 15, 2))
    g = g + 0.032 * vn(x * 0.8 + z * 0.6, (z * 0.8 - x * 0.6) * 0.28, 4.4, 5) * (0.3 + 0.7 * m) * (0.4 + 1.2 * (vn(x, z, 60, 1) + 0.5))      # wind ripples
    g = g + 0.013 * np.clip(z, 0, None) ** 1.25                                                   # rises gently behind
    if fine: g = g + 0.11 * vn(x, z, 0.42, 3) + 0.055 * vn(x, z, 0.17, 4)                          # coarse spring-snow grain
    zc, yaw = trail(x); w = z - zc
    tr = np.exp(-(w / 2.9) ** 2) * smooth(3.0, -4.0, x); g = g - 0.07 * tr                         # belly fur brushed the surface
    if fine: g = g + 0.05 * tr * vn(x * 0.35, w, 0.5, 6)
    for (cx, cz) in CLUMPS: g = g - 0.22 * np.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / 3.2))       # hollow round each grass clump
    for (px, pz, yaw, kind, side, age) in PRINTS:
        msk = (np.abs(x - px) < 4.5) & (np.abs(z - pz) < 4.5)
        if not msk.any(): continue
        dx = x[msk] - px; dz = z[msk] - pz; cy, sy = math.cos(yaw), math.sin(yaw)
        u = dx * cy + dz * sy; w_ = -dx * sy + dz * cy; dep = np.zeros(u.shape); rim = np.zeros(u.shape)
        for (cu, cw, ru, rw) in print_shapes(kind, side):
            qq = np.sqrt(((u - cu) / ru) ** 2 + ((w_ - cw) / rw) ** 2)
            dep = np.maximum(dep, smooth(1.22, 0.78, qq)); rim = np.maximum(rim, np.exp(-((qq - 1.5) / 0.3) ** 2))
        g[msk] = g[msk] * (1 - dep) + 0.02 * dep + 0.11 * rim * (1 - dep)
    return g.reshape(shape)

# ================================================================= coat pattern, matched to the reference photos
def mask_line(x): return 6.0 - (x - 11.95) * 0.36
def coat(q, n, limbw):
    x, y, z = q[:, 0], q[:, 1], q[:, 2]; az = np.abs(z)
    orange = np.array([0.50, 0.20, 0.045]); rust = np.array([0.40, 0.125, 0.03]); buff = np.array([0.62, 0.42, 0.16])
    cream = np.array([0.78, 0.68, 0.46]); black = np.array([0.020, 0.018, 0.018]); paw = np.array([0.70, 0.64, 0.50])
    nz = 0.5 * vnoise3(q * 0.55) + 0.25 * vnoise3(q * 1.3 + 7.0)
    c = orange + (rust - orange) * smooth(1.0, -9.0, x)[:, None]
    c = c + (buff - c) * (smooth(7.4, 3.8, y + 1.2 * nz) * 0.92)[:, None]                          # flanks
    under = np.maximum(smooth(-0.15, -0.6, n[:, 1]) * smooth(5.6, 3.2, y), smooth(3.4, 2.2, y + 0.8 * nz))
    line = mask_line(x)
    face = smooth(line + 0.15, line - 0.65, y + 0.5 * nz) * smooth(6.0, 7.4, x)                    # cheeks, chin
    throat = smooth(4.8, 3.6, y) * smooth(3.0, 5.0, x)
    c = c + (cream - c) * np.clip(np.maximum(np.maximum(under, face), throat), 0, 1)[:, None]
    mask = smooth(line - 0.3, line + 0.4, y) * smooth(6.4, 7.6, x)                                 # black from nose to crown
    earp = np.exp(-(((x - 8.6) / 1.5) ** 2 + ((y - 7.8) / 1.0) ** 2 + ((az - 2.9) / 1.3) ** 2))
    lower = 8.6 - 4.6 * np.exp(-((x - 4.4) / 2.0) ** 2)
    mantle = smooth(lower - 0.4, lower + 0.5, y) * smooth(-0.5, 1.5, x) * smooth(7.8, 6.4, x)      # nape, shoulders, collar
    stripe = 0.9 * np.exp(-(z / 1.2) ** 2) * smooth(8.2, 9.0, y) * smooth(-8.5, -3.5, x) * (1 - smooth(-0.5, 1.5, x))
    bk = np.maximum(np.maximum(mask, mantle), stripe) * (1 - smooth(0.35, 0.7, earp))
    bk = smooth(0.40, 0.62, bk + 0.24 * nz)
    c = c + (black - c) * bk[:, None]
    c = c + (paw - c) * (limbw * smooth(2.8, 1.6, y))[:, None]                                    # silvery lower legs
    return c, bk

# ================================================================= fur strands
# Every hair is defined once, on a rest pose, and carried to the current pose with the skin.
# Its identity, length and colour stay fixed from frame to frame, so the coat does not flicker in animation.
K = 7
have_fur = FUR and not XRAY
SPRITE = VIEW == "sprite"
REST_PHI = 0.25; FURCACHE = os.environ.get("FURCACHE", ""); HAIRW = float(os.environ.get("HAIRW", 1.0))
if SPRITE: SINK = 0.15
def build_rest(n):
    rg = np.random.default_rng(777)
    Pc = rig.set_pose(REST_PHI); bob0 = np.array([0.0, Pc['bob'], 0.0])
    V0, F0 = mc(lambda p: rig.lem(p)[0], (-15.0, -0.6, -6.8), (16.6, 10.6, 6.8), 0.14)
    a = V0[F0[:, 0]]; b = V0[F0[:, 1]]; c = V0[F0[:, 2]]
    area = 0.5 * np.linalg.norm(np.cross(b - a, c - a), axis=1)
    idx = rg.choice(len(F0), size=int(n * 1.1), p=area / area.sum())
    u = rg.random(len(idx)); v = rg.random(len(idx)); mm = u + v > 1; u[mm] = 1 - u[mm]; v[mm] = 1 - v[mm]
    r0_ = a[idx] + (b[idx] - a[idx]) * u[:, None] + (c[idx] - a[idx]) * v[:, None]
    _, T0 = rig.lem(r0_); keep = T0 > 0.06; r0_ = r0_[keep]; T0 = T0[keep]; N = len(r0_)
    n0 = rig.grad(r0_); q0 = r0_ - bob0; segs = rig.seg_list(Pc)
    D = np.stack([np.maximum(rig.trunk_d(r0_), 0)] + [np.maximum(cap(r0_, sa, sb, sr, sr), 0) for sa, sb, sr in segs], 1)
    Wt = np.exp(-D / 0.55); Wt /= Wt.sum(1, keepdims=True)                     # how much each root rides the trunk or a limb segment
    ld, _ = rig.limb_field(r0_); lw0 = smooth(0.55, 0.05, ld)
    base, bk = coat(q0, n0, lw0); gd = rg.random(N) < 0.03
    return dict(roots0=r0_, T0=T0, W=Wt, bob0=bob0, segA=np.array([s_[0] for s_ in segs]), segB=np.array([s_[1] for s_ in segs]), base=base, bk=bk,
                skirt=(0.30 + 0.70 * smooth(1.4, 5.0, q0[:, 1])) * (1 - 0.25 * smooth(-6.0, -9.5, q0[:, 0])), lenj=0.8 + 0.45 * rg.random(N), guard=rg.random(N) < 0.14,
                fr0=rg.normal(0, 0.10, (N, 3)), frk=rg.normal(0, 0.05, (N, K - 1, 3)), gd=gd, gi=cKDTree(r0_[gd]).query(r0_)[1],
                cl=0.28 + 0.35 * rg.random(N), var=0.82 + 0.36 * rg.random(N), tipd=rg.random(N) < 0.22, pale=rg.random(N) < 0.10)
if have_fur:
    cache = FURCACHE and (FURCACHE if FURCACHE.endswith(".npz") else FURCACHE + ".npz")
    if cache and os.path.exists(cache): R = dict(np.load(cache))
    else:
        R = build_rest(NHAIR)
        if cache: np.savez(cache, **R)
    P = rig.set_pose(PHI)                                                       # back to the pose being rendered
    roots0 = R['roots0']; N = len(roots0); Wt = R['W']; T = R['T0']
    roots = Wt[:, 0:1] * (roots0 + (BOB - R['bob0']))
    for i_, (a1, b1, r_) in enumerate(rig.seg_list(P)):
        Rm = rig.seg_frame(a1, b1) @ rig.seg_frame(R['segA'][i_], R['segB'][i_]).T
        roots = roots + Wt[:, i_ + 1:i_ + 2] * ((roots0 - R['segA'][i_]) @ Rm.T + a1)
    for _ in range(3):                                                          # settle the carried roots back onto the skin
        d_, _t = rig.lem(roots); roots = roots - rig.grad(roots) * d_[:, None]
    nrm = rig.grad(roots); q = roots - BOB
    ld, ldir = rig.limb_field(roots); lw = smooth(0.55, 0.05, ld)
    low = smooth(5.2, 2.2, q[:, 1])[:, None]
    comb = np.array([-1.0, -0.25, 0.0]) * (1 - low) + np.array([-0.55, -0.85, 0.0]) * low
    rear = (0.8 * smooth(-6.0, -9.5, q[:, 0]))[:, None]; comb = comb * (1 - rear) + np.array([-0.40, -0.92, 0.0]) * rear
    comb = comb * (1 - lw[:, None]) + ldir * lw[:, None]; comb /= np.linalg.norm(comb, axis=1, keepdims=True)
    ct = comb - nrm * np.sum(comb * nrm, axis=1, keepdims=True); ct /= np.maximum(np.linalg.norm(ct, axis=1, keepdims=True), 1e-6)
    guard = R['guard']; length = T * R['skirt'] * R['lenj']; length = np.where(guard, length * 1.28, length)
    d = nrm * 0.80 + ct * 0.75 + R['fr0']; d /= np.linalg.norm(d, axis=1, keepdims=True)
    pts = np.zeros((N, K, 3)); pts[:, 0] = roots; seg = (length / (K - 1))[:, None]
    for k in range(1, K):
        d = d + ct * 0.20 + np.array([0, -0.09, 0]) + R['frk'][:, k - 1]; d /= np.linalg.norm(d, axis=1, keepdims=True)
        pts[:, k] = pts[:, k - 1] + d * seg
    gp = pts[R['gd']][R['gi']]
    sK = (np.arange(K) / (K - 1))[None, :, None]; cl = R['cl'][:, None, None]
    pts = pts + (gp - pts) * cl * sK ** 1.6 * np.clip(T / 2.4, 0.2, 1)[:, None, None]
    gy = (SINK + 0.05) if SPRITE else ground(pts[..., 0], pts[..., 2], fine=False) + 0.05          # fur rests on the snow
    pts[..., 1] = np.maximum(pts[..., 1], gy)
    base, bk = R['base'], R['bk']
    var = R['var'][:, None]; col = np.zeros((N, K, 3))
    pale_tip = (bk > 0.5) & R['pale']
    for k in range(K):
        sk = np.full(N, k / (K - 1))
        root_c = base * 0.30 + np.array([0.03, 0.03, 0.035]); mid = base * var
        tip = np.where((guard | R['tipd'])[:, None], base * 0.25, np.clip(base * 1.35, 0, 1))
        tip = np.where(pale_tip[:, None], np.array([0.30, 0.26, 0.20]), tip)
        cc = root_c + (mid - root_c) * smooth(0.12, 0.45, sk)[:, None]
        col[:, k] = cc + (tip - cc) * smooth(0.72, 0.98, sk)[:, None]
    r0 = np.where(guard, 0.026, 0.020) * np.clip(T / 1.2, 0.5, 1.0) * HAIRW
    rad = r0[:, None] * (1 - 0.86 * (np.arange(K) / (K - 1))[None, :] ** 1.3)
    print("hairs", N)
    rng = np.random.default_rng(4242)                                           # whiskers and paw hair: fixed too
    # whiskers from the whisker pads, and a couple over each eye
    wp = []
    for sgn in (1, -1):
        for i in range(15):
            if i < 15: x0 = rng.uniform(12.7, 14.3); y0 = rng.uniform(3.9, 5.0); L = rng.uniform(4.0, 8.5); dd = np.array([-0.10 + rng.normal(0, 0.22), -0.12 + rng.normal(0, 0.28), 1.0])
            else: x0 = 11.6 + 0.5 * (i - 15); y0 = 7.2; L = rng.uniform(3.0, 4.5); dd = np.array([-0.2, 0.75, 0.7])
            z0 = rig.snap_side(x0, y0) - 0.05; st = np.array([x0, y0, z0 * sgn]) + BOB; dd = dd * np.array([1, 1, sgn]); dd /= np.linalg.norm(dd); pw = [st]
            for k in range(1, K):
                dd = dd + np.array([-0.07, -0.035, 0]); dd /= np.linalg.norm(dd); pw.append(pw[-1] + dd * L / (K - 1))
            wp.append(pw)
    wp = np.array(wp)
    # short silvery hairs over the backs of the feet
    ph_pts = []; ph_rad = []
    for key, lb, Vp, Fp, claw in paws:
        root, Bp, e1, e2, e3, Lp = rig.paw_frame(lb)
        fa = Vp[Fp[:, 0]]; fb = Vp[Fp[:, 1]]; fc = Vp[Fp[:, 2]]; fn = np.cross(fb - fa, fc - fa); ar = 0.5 * np.linalg.norm(fn, axis=1)
        fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9)
        if (fn * (fa - Vp.mean(0))).sum() < 0: fn = -fn
        cen = (fa + fb + fc) / 3; okf = (fn @ e2 > 0.05) & (claw[Fp].min(1) > 0.12) & ((cen - Bp) @ e1 < 0.75)
        ii = rng.choice(np.where(okf)[0], size=max(500, NHAIR // 45), p=ar[okf] / ar[okf].sum())
        rr = cen[ii] + rng.normal(0, 0.03, (len(ii), 3)); dg = math.radians(lb['dig'])
        fwd = np.array([math.cos(dg), math.sin(dg), 0.0]); dd = fn[ii] * 0.45 + fwd * 0.9 + rng.normal(0, 0.18, (len(ii), 3)); dd /= np.linalg.norm(dd, axis=1, keepdims=True)
        Lh = rng.uniform(0.3, 0.75, len(ii))[:, None]; pp_ = np.zeros((len(ii), K, 3)); pp_[:, 0] = rr
        for k in range(1, K):
            dd = dd + fwd * 0.12 - e2 * 0.06; dd /= np.linalg.norm(dd, axis=1, keepdims=True); pp_[:, k] = pp_[:, k - 1] + dd * Lh / (K - 1)
        ph_pts.append(pp_); ph_rad.append(np.tile(0.016 * (1 - 0.8 * (np.arange(K) / (K - 1))), (len(ii), 1)))
    ph_pts = np.concatenate(ph_pts); ph_rad = np.concatenate(ph_rad)

# ================================================================= Blender helpers
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def B(p): p = np.asarray(p, float); return np.stack([p[..., 0], p[..., 2], p[..., 1]], -1)       # body space -> Blender (z up)
def setin(node, names, val):
    for nm in names:
        if nm in node.inputs: node.inputs[nm].default_value = val; return True
    return False
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links
def mesh_np(name, Vb, Fb, mat=None, colors=None, flip=False):
    """Vb already in Blender coordinates"""
    Fb = np.asarray(Fb); nf, kk = Fb.shape
    if flip: Fb = Fb[:, ::-1]
    me = bpy.data.meshes.new(name); me.vertices.add(len(Vb)); me.vertices.foreach_set("co", np.asarray(Vb, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(Fb, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    me.update(calc_edges=True); me.validate()
    try: me.shade_smooth()
    except Exception:
        for poly in me.polygons: poly.use_smooth = True
    if colors is not None:
        ca = me.color_attributes.new("vc", "FLOAT_COLOR", "POINT"); ca.data.foreach_set("color", np.concatenate([colors, np.ones((len(Vb), 1))], 1).astype(np.float32).ravel())
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if mat is not None: me.materials.append(mat)
    return ob
def curves_obj(name, Pn, Rn, Cn, mat):
    n, k = Pn.shape[:2]; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", B(Pn).reshape(-1, 3).ravel().astype(np.float32))
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", Rn.ravel().astype(np.float32))
    fc = cu.attributes.new("fcol", "FLOAT_COLOR", "POINT"); fc.data.foreach_set("color", np.concatenate([Cn.reshape(-1, 3), np.ones((n * k, 1))], 1).ravel().astype(np.float32))
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); cu.materials.append(mat); return ob
def hair_mat(name, rough=0.34, radial=0.60, color=None):
    m, nodes, links = new_mat(name)
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]; hb = nodes.new("ShaderNodeBsdfHairPrincipled")
    try: hb.parametrization = 'COLOR'
    except Exception as e: print("param", e)
    if color is None:
        at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "fcol"; links.new(at.outputs["Color"], hb.inputs["Color"])
    else: setin(hb, ["Color"], color)
    setin(hb, ["Roughness"], rough); setin(hb, ["Radial Roughness"], radial); setin(hb, ["Coat"], 0.05); setin(hb, ["Random Roughness"], 0.25)
    links.new(hb.outputs[0], outn.inputs["Surface"]); return m
def vc_mat(name, rough=0.6, sss=0.3, emit=0.0):
    m, nodes, links = new_mat(name); bs = nodes["Principled BSDF"]; at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "vc"
    links.new(at.outputs["Color"], bs.inputs["Base Color"]); setin(bs, ["Roughness"], rough); setin(bs, ["Subsurface Weight", "Subsurface"], sss)
    if emit > 0:
        links.new(at.outputs["Color"], bs.inputs["Emission Color"] if "Emission Color" in bs.inputs else bs.inputs["Emission"]); setin(bs, ["Emission Strength"], emit)
    return m
def xray_mat(name, color, strength, blend):
    m, nodes, links = new_mat(name)
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]
    lw_ = nodes.new("ShaderNodeLayerWeight"); lw_.inputs["Blend"].default_value = blend
    tr = nodes.new("ShaderNodeBsdfTransparent"); em = nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = strength
    mx = nodes.new("ShaderNodeMixShader"); links.new(lw_.outputs["Facing"], mx.inputs[0]); links.new(tr.outputs[0], mx.inputs[1]); links.new(em.outputs[0], mx.inputs[2])
    links.new(mx.outputs[0], outn.inputs["Surface"]); return m
def sphere(name, cpos, r, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=tuple(B(cpos)))
    o = bpy.context.active_object; o.name = name; o.scale = scale; bpy.ops.object.shade_smooth(); return o
def sun(name, dirn, strength, color, angle):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = strength; l.color = color; l.angle = math.radians(angle)
    o = bpy.data.objects.new(name, l); o.rotation_euler = Vector(dirn).normalized().to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o

# ================================================================= the animal
SKINC = np.array([0.20, 0.13, 0.11]); PAWC = np.array([0.50, 0.31, 0.27]); CLAWC = np.array([0.50, 0.44, 0.36])
eye_z = rig.snap_side(*rig.EYE_XY)
if XRAY:
    xs_skin = xray_mat("xskin", (0.40, 0.66, 1.0), 0.75, 0.16); xs_coat = xray_mat("xcoat", (1.0, 0.76, 0.46), 0.42, 0.12)
    mesh_np("skin", B(V), F, xs_skin, flip=True)
    _, TV = rig.lem(V); nV = rig.grad(V); Vc = V + nV * (TV * 0.62)[:, None]; Vc[:, 1] = np.maximum(Vc[:, 1], 0.03)
    mesh_np("coat", B(Vc), F, xs_coat, flip=True)
    for key, lb, Vp, Fp, claw in paws: mesh_np("paw" + key, B(Vp), Fp, xs_skin, flip=True)
else:
    earm = rig.ear_d(np.stack([(V - BOB)[:, 0], (V - BOB)[:, 1], np.abs((V - BOB)[:, 2])], -1)) < 0.2
    baseV, bkV = coat(V - BOB, rig.grad(V), smooth(0.55, 0.05, rig.limb_field(V)[0]))             # skin takes the colour of the fur over it, so thin fur never shows pink
    vcol = 0.25 * SKINC + 0.75 * baseV * 0.6
    vcol = np.where(earm[:, None], np.array([0.06, 0.045, 0.04]), vcol)
    skin_m = vc_mat("skin", 0.62, 0.35); mesh_np("skin", B(V), F, skin_m, colors=vcol, flip=True)
    paw_m = vc_mat("paw", 0.5, 0.45)
    for key, lb, Vp, Fp, claw in paws:
        t = smooth(0.06, -0.02, claw)[:, None]; tipw = smooth(0.0, 1.0, ((Vp - lb['B']) @ rig.paw_frame(lb)[2]) / 2.6)[:, None]
        mesh_np("paw" + key, B(Vp), Fp, paw_m, colors=PAWC + (CLAWC * (0.85 + 0.5 * tipw) - PAWC) * t, flip=True)
    em, nodes, links = new_mat("eye"); eb = nodes["Principled BSDF"]
    setin(eb, ["Base Color"], (0.010, 0.007, 0.006, 1)); setin(eb, ["Roughness"], 0.04); setin(eb, ["Coat Weight", "Clearcoat"], 1.0); setin(eb, ["Coat Roughness", "Clearcoat Roughness"], 0.02)
    for sgn in (1, -1):
        o = sphere("eye", np.array([rig.EYE_XY[0], rig.EYE_XY[1], (eye_z - 0.10) * sgn]) + BOB, 0.50); o.data.materials.append(em)
    nm_, nodes, links = new_mat("nose"); nb = nodes["Principled BSDF"]
    setin(nb, ["Base Color"], (0.05, 0.032, 0.03, 1)); setin(nb, ["Roughness"], 0.30); setin(nb, ["Subsurface Weight", "Subsurface"], 0.15)
    o = sphere("nose", rig.NOSE_C + BOB + np.array([-0.08, 0.02, 0]), 0.40, (0.72, 1.2, 0.9)); o.data.materials.append(nm_)
if have_fur:
    curves_obj("fur", pts, rad, col, hair_mat("fur"))
    wrad = np.tile(0.021 * (1 - 0.9 * (np.arange(K) / (K - 1))), (len(wp), 1))
    curves_obj("whiskers", wp, wrad, np.ones((len(wp), K, 3)) * 0.7, hair_mat("whisk", 0.2, 0.5, (0.86, 0.83, 0.76, 1)))
    curves_obj("pawfur", ph_pts, ph_rad, np.ones((len(ph_pts), K, 3)) * np.array([0.84, 0.81, 0.74]), hair_mat("pawfur", 0.3, 0.6, (0.84, 0.81, 0.74, 1)))

# ================================================================= bones, for the anatomy view
def tube(pts_, radii, n=10, ref=(0, 0, 1.0)):
    pts_ = np.asarray(pts_, float); m = len(pts_); radii = np.broadcast_to(np.asarray(radii, float), (m,))
    t = np.gradient(pts_, axis=0); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9)
    ref = np.asarray(ref, float); ang = np.linspace(0, 2 * np.pi, n, endpoint=False); rings = []
    for i in range(m):
        a_ = np.cross(t[i], ref)
        if np.linalg.norm(a_) < 1e-3: a_ = np.cross(t[i], np.array([0, 1.0, 0]))
        a_ /= np.linalg.norm(a_); b_ = np.cross(t[i], a_)
        rings.append(pts_[i] + radii[i] * (np.cos(ang)[:, None] * a_ + np.sin(ang)[:, None] * b_))
    Vt = np.concatenate(rings + [pts_[:1], pts_[-1:]]); Ft = []
    for i in range(m - 1):
        for j in range(n):
            a0 = i * n + j; a1 = i * n + (j + 1) % n; Ft.append((a0, a1, a1 + n)); Ft.append((a0, a1 + n, a0 + n))
    c0 = m * n; c1 = m * n + 1
    for j in range(n):
        Ft.append((c0, (j + 1) % n, j)); Ft.append((c1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n))
    return Vt, np.array(Ft)
def ball(cpos, M):
    th = np.linspace(0.12, np.pi - 0.12, 9); pp = np.stack([np.cos(th), 0 * th, 0 * th], 1)
    Vt, Ft = tube(pp, np.sin(th), n=12); return np.asarray(cpos, float) + Vt @ np.asarray(M, float).T, Ft
def sph(cpos, r): return ball(cpos, np.eye(3) * r)
def bone(a_, b_, r, ref=(0, 0, 1.0)):
    a_ = np.asarray(a_, float); b_ = np.asarray(b_, float); ts = np.array([0, 0.07, 0.22, 0.5, 0.78, 0.93, 1.0])
    return tube(a_ + (b_ - a_) * ts[:, None], r * np.array([1.2, 1.5, 0.92, 0.8, 0.92, 1.45, 1.15]), ref=ref)
def skull_sdf(p):
    q = p - BOB; qz = np.stack([q[..., 0], q[..., 1], np.abs(q[..., 2])], -1)
    d = ell(q, [9.7, 6.25, 0], [1.75, 1.2, 1.5])                                    # braincase
    d = smin(d, ell(q, [12.3, 5.7, 0], [2.5, 0.85, 0.85]), 0.5)                     # snout
    d = smin(d, cap(qz, [12.4, 5.2, 0.95], [11.2, 4.95, 2.2], 0.2, 0.18), 0.25)     # cheek arch
    d = smin(d, cap(qz, [11.2, 4.95, 2.2], [9.5, 5.5, 1.75], 0.18, 0.22), 0.2)
    d = smin(d, ell(qz, [8.9, 5.35, 1.0], [0.75, 0.6, 0.6]), 0.2)                   # ear capsule
    inc = np.minimum(cap(qz, [14.35, 5.25, 0.2], [14.75, 4.5, 0.2], 0.17, 0.15), cap(qz, [14.75, 4.5, 0.2], [14.5, 4.0, 0.2], 0.15, 0.11))
    jaw = cap(qz, [9.9, 5.0, 1.55], [13.3, 3.7, 0.4], 0.36, 0.3)
    jaw = smin(jaw, cap(qz, [9.9, 5.0, 1.55], [9.3, 3.75, 1.6], 0.3, 0.26), 0.25)
    jaw = smin(jaw, cap(qz, [10.6, 4.7, 1.5], [10.4, 5.6, 1.7], 0.22, 0.14), 0.2)
    linc = cap(qz, [13.2, 3.7, 0.22], [14.45, 4.15, 0.18], 0.14, 0.10); teeth = np.minimum(inc, linc)
    return np.minimum(np.minimum(d, jaw), teeth), teeth
JOINTS = {}
def build_bones():
    parts = []                                                      # (V, F, colour)
    BONE = np.array([0.92, 0.89, 0.80]); TOOTH = np.array([0.95, 0.55, 0.12]); CLAW = np.array([0.55, 0.47, 0.38])
    def add(vf, colr=BONE): parts.append((vf[0], vf[1], np.tile(colr, (len(vf[0]), 1))))
    Vs, Fs = mc(lambda p: skull_sdf(p)[0], (7.6, 2.9 + BOB[1], -2.7), (15.4, 8.0 + BOB[1], 2.7), 0.07)
    teeth = skull_sdf(Vs)[1]; parts.append((Vs, Fs[:, ::-1], np.where((teeth < 0.04)[:, None], TOOTH, BONE)))
    sp = np.array(rig.SPINE); cs = CubicSpline(sp[:, 0], sp[:, 1]); xv = np.linspace(sp[0, 0], sp[-1, 0] + 0.5, 27)
    cen = np.stack([xv, cs(xv), 0 * xv], 1) + BOB
    add(tube(cen, 0.2, n=8))
    for i, cpos in enumerate(cen):
        add(ball(cpos, np.diag([0.2, 0.33, 0.42])))
        tx = np.array([1.0, float(cs(xv[i], 1)), 0.0]); tx /= np.linalg.norm(tx); up = np.array([-tx[1], tx[0], 0.0])
        ln = 0.95 if 16 <= i <= 21 else 0.6
        add(tube([cpos + up * 0.25, cpos + up * (0.25 + ln) - tx * 0.25], [0.09, 0.05], n=6))
    tb = np.array(rig.TAILB); ct_ = CubicSpline(-tb[:, 0], tb[:, 1]); tx_ = np.linspace(tb[0, 0], tb[-1, 0], 10)
    for i, x_ in enumerate(tx_[1:]): add(ball(np.array([x_, float(ct_(-x_)), 0]) + BOB, np.diag([0.22, 0.2, 0.2]) * (1 - 0.06 * i)))
    for sg in (1, -1):                                              # ribs
        for i in range(11):
            t = i / 10; xi = 5.5 - 4.6 * t; ys = float(cs(xi)); Rz = 2.2 + 1.15 * math.sin(math.pi * (t * 0.85 + 0.1)); Ry = 1.75 + 0.5 * math.sin(math.pi * t * 0.9 + 0.2)
            th = np.radians(np.linspace(5, 150 if i < 8 else 115, 12))
            rp = np.stack([xi - 0.55 * (1 - np.cos(th)) - 0.25 * th, ys - 0.15 - Ry * (1 - np.cos(th)), sg * Rz * np.sin(th)], 1) + BOB
            add(tube(rp, 0.12, n=6, ref=(1.0, 0, 0)))
    add(tube(np.array([[6.0, 3.5, 0], [4.4, 3.15, 0], [2.6, 3.0, 0]]) + BOB, 0.2, n=8))    # breastbone
    for sd in 'LR':
        f = P['F' + sd]; h = P['H' + sd]; sg = f['side']; z3 = np.array([0, 0, 1.0])
        S, G, E, W = f['S'], f['G'], f['E'], f['W']; uu = (G - S) / np.linalg.norm(G - S); vv = np.cross(z3, uu)
        add(ball((S + G) / 2, np.stack([uu * 1.5, vv * 0.8, z3 * 0.13], 1))); add(tube([S + z3 * sg * 0.16, G + z3 * sg * 0.16], [0.07, 0.13], n=6))
        add(tube([G, np.array([6.1, 3.6, 0.3 * sg]) + BOB], 0.07, n=6))                   # collarbone
        add(bone(G, E, 0.27)); add(bone(E, W, 0.19)); ue = (E - W) / np.linalg.norm(E - W)
        add(tube([E + ue * 0.5 - np.array([0.18, 0, 0]), W - np.array([0.16, 0, 0])], [0.2, 0.11], n=6)); add(sph(W, 0.3))
        for (base, mid, tip, cmid, ctip), zl in zip(rig.paw_points(f), rig.FORE_DIG['z']):
            add(tube([W + z3 * (sg * zl * 0.5), base], 0.085, n=6)); add(tube([base, mid, tip], [0.085, 0.08, 0.065], n=6)); add(tube([tip, cmid, ctip], [0.075, 0.055, 0.015], n=6), CLAW)
        H, Kn, A = h['H'], h['K'], h['A']
        add(tube([np.array([-5.6, 7.5, sg * 1.1]) + BOB, np.array([-6.6, 6.3, sg * 1.9]) + BOB, H], [0.2, 0.33, 0.4], n=8))
        add(tube([H, np.array([-8.6, 4.7, sg * 2.0]) + BOB, np.array([-9.6, 4.4, sg * 1.6]) + BOB], [0.38, 0.26, 0.3], n=8))
        add(tube([H, np.array([-8.3, 3.75, sg * 0.7]) + BOB, np.array([-9.6, 4.4, sg * 1.6]) + BOB], 0.15, n=6))
        add(bone(H, Kn, 0.3)); add(sph(Kn + np.array([0.3, 0.05, 0]), 0.17)); add(bone(Kn, A, 0.24))
        add(tube([Kn + np.array([-0.25, -0.1, sg * 0.15]), A + np.array([-0.1, 0.25, sg * 0.1])], 0.08, n=6))
        root, Bp, e1, e2, e3, Lp = rig.paw_frame(h); add(sph(A, 0.3)); add(tube([A, A - e1 * 0.6 + e2 * 0.05], [0.24, 0.2], n=6))
        for (base, mid, tip, cmid, ctip), zl in zip(rig.paw_points(h), rig.HIND_DIG['z']):
            add(tube([A + z3 * (sg * zl * 0.45) + e1 * 0.3, base], 0.09, n=6)); add(tube([base, mid, tip], [0.09, 0.08, 0.065], n=6)); add(tube([tip, cmid, ctip], [0.07, 0.05, 0.015], n=6), CLAW)
        if sd == 'R':
            JOINTS.update(shoulder_blade=(S + G) / 2, elbow=E, wrist=W, hip=H, knee=Kn, heel=A, toes=rig.paw_points(h)[2][2], fingers=rig.paw_points(f)[1][2])
    JOINTS.update(skull=np.array([10.6, 7.3, 0]) + BOB, spine=np.array([-1.5, float(cs(-1.5)) + 0.4, 0]) + BOB, ribs=np.array([3.0, 4.4, 0]) + BOB, tail=np.array([-12.4, 4.7, 0]) + BOB)
    off = 0; Vs_, Fs_, Cs_ = [], [], []
    for v_, f_, c_ in parts: Vs_.append(v_); Fs_.append(f_ + off); Cs_.append(c_); off += len(v_)
    return np.concatenate(Vs_), np.concatenate(Fs_), np.concatenate(Cs_)

# ================================================================= scene: anatomy view or the snow
sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 0.005
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wt = w.node_tree
ASPECT = float(os.environ.get("ASPECT", 9 / 14))
if XRAY:
    Vb_, Fb_, Cb_ = build_bones(); mesh_np("bones", B(Vb_), Fb_, vc_mat("bone", 0.5, 0.0, 0.10), colors=Cb_)
    bg = wt.nodes.get("Background"); bg.inputs[0].default_value = (0.05, 0.065, 0.10, 1); bg.inputs[1].default_value = 1.0
    fm, nodes, links = new_mat("floor"); fb_ = nodes["Principled BSDF"]; setin(fb_, ["Base Color"], (0.03, 0.035, 0.045, 1)); setin(fb_, ["Roughness"], 0.9)
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, -0.02)); bpy.context.active_object.data.materials.append(fm)
    sun("key", (-0.45, 0.62, -0.64), 4.2, (1.0, 0.97, 0.92), 4.0)
    ORTHO = 39.0; CX, CZ = 0.6, 5.0
    cam.type = 'ORTHO'; cam.ortho_scale = ORTHO; co.location = (CX, -200, CZ); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_end = 2000
elif SPRITE:
    # ---- game sprite: pure side view, no ground, transparent background, lit like the snow level
    for nd in list(wt.nodes): wt.nodes.remove(nd)
    wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); tc = wt.nodes.new("ShaderNodeTexCoord")
    sep = wt.nodes.new("ShaderNodeSeparateXYZ"); mp = wt.nodes.new("ShaderNodeMath"); mp.operation = 'MULTIPLY_ADD'; mp.inputs[1].default_value = 0.5; mp.inputs[2].default_value = 0.5
    ramp = wt.nodes.new("ShaderNodeValToRGB"); wt.links.new(tc.outputs["Generated"], sep.inputs[0]); wt.links.new(sep.outputs["Z"], mp.inputs[0]); wt.links.new(mp.outputs[0], ramp.inputs["Fac"])
    ramp.color_ramp.elements[0].position = 0.44; ramp.color_ramp.elements[0].color = (0.80, 0.86, 0.97, 1)       # light bouncing up off the snow
    ramp.color_ramp.elements[1].position = 0.56; ramp.color_ramp.elements[1].color = (0.36, 0.52, 0.86, 1)       # sky
    wt.links.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 0.9)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
    LX = float(os.environ.get("LIGHTX", 0.41))                                  # the level's key light comes from the upper left and front
    KD = [float(v) for v in os.environ["KEYDIR"].split(",")] if os.environ.get("KEYDIR") else [LX, 0.84, -0.35]; LX = KD[0]   # KEYDIR: the way the level's sun travels (x right, y into the screen, z up)
    sun("key", tuple(KD), float(os.environ.get("SUN", 3.6)), (1.0, 0.95, 0.88), float(os.environ.get("SUNANGLE", 6.0)))
    eyeb = B(np.array([rig.EYE_XY[0], rig.EYE_XY[1], -eye_z]) + BOB); tol = np.array([-LX, -0.8, 0.45]); tol = tol / np.linalg.norm(tol)
    cl_ = bpy.data.lights.new("catch", 'AREA'); cl_.shape = 'DISK'; cl_.size = 130.0; cl_.energy = float(os.environ.get("CATCH", 250000.0))
    clo = bpy.data.objects.new("catch", cl_); clo.location = tuple(eyeb + tol * 260.0); clo.rotation_euler = Vector(-tol).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(clo)
    ORTHO = 44.0; CX, CZ = 0.5, 5.6
    cam.type = 'ORTHO'; cam.ortho_scale = ORTHO; co.location = (CX, -200, CZ); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_end = 2000
    if os.environ.get("SPRCAM"):                                               # "azimuth,elevation,width": seen from behind (0 is straight behind, positive toward its left side) and above, for a chase view
        az_, el_, ow_ = [float(v) for v in os.environ["SPRCAM"].split(",")]; az_, el_ = math.radians(az_), math.radians(el_)
        dv = np.array([-math.cos(el_) * math.cos(az_), math.cos(el_) * math.sin(az_), math.sin(el_)]); ctr = np.array([float(os.environ.get("SPRCX", 1.5)), 0.0, float(os.environ.get("SPRCZ", 6.5))])
        cam.ortho_scale = ow_; co.location = tuple(ctr + dv * 300.0); co.rotation_euler = Vector(tuple(-dv)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.film_transparent = True
else:
    # ---- snow surface: fine where the animal and its trail are, coarser further out
    def axis(lo_f, hi_f, step, lo, hi, ratio=1.13):
        a_ = list(np.arange(lo_f, hi_f + 1e-6, step)); s_ = step; x_ = a_[-1]
        while x_ < hi: s_ *= ratio; x_ += s_; a_.append(x_)
        s_ = step; x_ = lo_f; pre = []
        while x_ > lo: s_ *= ratio; x_ -= s_; pre.append(x_)
        return np.array(pre[::-1] + a_)
    ax = axis(-78.0, 30.0, 0.15, -900.0, 900.0); az = axis(-16.0, 16.0, 0.15, -330.0, 1800.0)
    nx, nzz = len(ax), len(az); X, Z = np.meshgrid(ax, az, indexing='ij'); Y = ground(X, Z)
    ii, jj = np.meshgrid(np.arange(nx - 1), np.arange(nzz - 1), indexing='ij'); v0 = (ii * nzz + jj).ravel()
    sm, nodes, links = new_mat("snow"); sb = nodes["Principled BSDF"]
    setin(sb, ["Base Color"], (0.88, 0.91, 0.95, 1)); setin(sb, ["Roughness"], 0.48)
    setin(sb, ["Subsurface Weight", "Subsurface"], 0.7); setin(sb, ["Subsurface Radius"], (0.55, 0.8, 1.15)); setin(sb, ["Subsurface Scale"], 0.6)
    nzn = nodes.new("ShaderNodeTexNoise"); nzn.inputs["Scale"].default_value = 3.5; nzn.inputs["Detail"].default_value = 12.0
    bp = nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.9; bp.inputs["Distance"].default_value = 0.35
    links.new(nzn.outputs["Fac"], bp.inputs["Height"]); links.new(bp.outputs["Normal"], sb.inputs["Normal"])
    mesh_np("snow", np.stack([X, Z, Y], -1).reshape(-1, 3), np.stack([v0, v0 + nzz, v0 + nzz + 1, v0 + 1], 1), sm)
    print("snow verts", nx * nzz)
    # ---- loose snow: crumbs round fresh prints, a spray off the lifting hind foot, grains caught in the fur
    ico_v = []; t_ = (1 + 5 ** 0.5) / 2
    for a_, b_ in ((-1, t_), (1, t_), (-1, -t_), (1, -t_)): ico_v += [(a_, b_, 0), (0, a_, b_), (b_, 0, a_)]
    ico_v = np.array(ico_v, float); ico_v /= np.linalg.norm(ico_v, axis=1, keepdims=True)
    from scipy.spatial import ConvexHull
    ico_f = ConvexHull(ico_v).simplices
    cen_ = ico_v[ico_f].mean(1); nn_ = np.cross(ico_v[ico_f[:, 1]] - ico_v[ico_f[:, 0]], ico_v[ico_f[:, 2]] - ico_v[ico_f[:, 0]])
    flipm = (nn_ * cen_).sum(1) < 0; ico_f[flipm] = ico_f[flipm][:, ::-1]
    fc_, fr_ = [], []
    for (px, pz, yaw, kind, side, age) in PRINTS:
        if age > 3.2: continue
        n_ = rng.integers(7, 15)
        for _ in range(n_):
            ang = rng.uniform(0, 6.283); rr_ = rng.uniform(1.3, 3.4); x_ = px + rr_ * math.cos(ang) - 0.6; z_ = pz + rr_ * math.sin(ang) * 0.75
            r_ = rng.uniform(0.03, 0.12) * (1.3 if age < 1 else 1.0); fc_.append((x_, float(ground(x_, z_, fine=False)) + r_ * 0.55, z_)); fr_.append(r_)
    hr = P['HR']
    if not hr['stance']:
        for _ in range(16):
            t = rng.random(); x_ = hr['B'][0] - 0.6 - 3.2 * t + rng.normal(0, 0.3); r_ = rng.uniform(0.04, 0.15)
            fc_.append((x_, 0.5 + 2.2 * t * (1 - t) * 1.7 + rng.uniform(0, 0.5), hr['B'][2] + rng.normal(0, 0.55))); fr_.append(r_)
    if have_fur:
        tips = pts[:, -1]; lowm = np.where(tips[:, 1] < SINK + 1.1)[0]
        for i_ in rng.choice(lowm, size=min(len(lowm), 260), replace=False): fc_.append(tuple(tips[i_] + np.array([0, 0.03, 0]))); fr_.append(rng.uniform(0.04, 0.1))
        for key, lb, Vp, Fp, claw in paws:
            if lb['stance']:
                for i_ in rng.choice(len(Vp), size=14, replace=False):
                    if Vp[i_][1] > 0.25: fc_.append(tuple(Vp[i_] + np.array([0, 0.04, 0]))); fr_.append(rng.uniform(0.04, 0.09))
    fc_ = np.array(fc_); fr_ = np.array(fr_); nfk = len(fc_)
    Vk = (ico_v[None] * fr_[:, None, None] * rng.uniform(0.75, 1.25, (nfk, 1, 3)) + fc_[:, None, :]).reshape(-1, 3)
    Fk = (ico_f[None] + (np.arange(nfk) * 12)[:, None, None]).reshape(-1, 3)
    km, nodes, links = new_mat("crumb"); kb = nodes["Principled BSDF"]; setin(kb, ["Base Color"], (0.92, 0.94, 0.97, 1)); setin(kb, ["Roughness"], 0.4); setin(kb, ["Subsurface Weight", "Subsurface"], 0.8); setin(kb, ["Subsurface Radius"], (0.6, 0.8, 1.1))
    mesh_np("crumbs", B(Vk), Fk, km, flip=True); print("snow crumbs", nfk)
    # ---- dry sedge stems poking through
    sp_, sr_, scol = [], [], []; KS = 10
    for (cx, cz) in CLUMPS:
        for _ in range(rng.integers(9, 17)):
            b0 = np.array([cx + rng.normal(0, 0.9), 0.0, cz + rng.normal(0, 0.9)]); b0[1] = float(ground(b0[0], b0[2], fine=False)) - 0.3
            L = rng.uniform(9, 24); az_ = rng.uniform(0, 6.283); lean = rng.uniform(0.05, 0.5)
            dd = np.array([math.cos(az_) * lean + 0.12, 1.0, math.sin(az_) * lean]); dd /= np.linalg.norm(dd); bend = rng.uniform(0.02, 0.13); pp_ = [b0]
            for k in range(1, KS):
                dd = dd + np.array([math.cos(az_) * bend + 0.02, -bend * 0.9 * k / KS, math.sin(az_) * bend]); dd /= np.linalg.norm(dd); pp_.append(pp_[-1] + dd * L / (KS - 1))
            sp_.append(pp_); r_ = rng.uniform(0.07, 0.13); sr_.append(r_ * (1 - 0.75 * (np.arange(KS) / (KS - 1))))
            scol.append(np.tile(np.array([0.50, 0.38, 0.19]) * rng.uniform(0.7, 1.25), (KS, 1)))
    stm = hair_mat("sedge", 0.55, 0.8)
    curves_obj("sedge", np.array(sp_), np.array(sr_), np.array(scol), stm)
    # ---- far, out-of-focus rocks and a rise for depth
    rm, nodes, links = new_mat("rock"); rb = nodes["Principled BSDF"]; setin(rb, ["Base Color"], (0.16, 0.155, 0.15, 1)); setin(rb, ["Roughness"], 0.85)
    tex = bpy.data.textures.new("rk", type='CLOUDS'); tex.noise_scale = 22.0
    for (x_, z_, r_) in [(-240, 330, 46), (-150, 420, 60), (-330, 430, 70), (-420, 560, 95), (-250, 600, 85), (-90, 560, 70), (-520, 470, 60), (40, 520, 55)]:
        zz = float(ground(x_, z_, fine=False))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=r_, location=(x_, z_, zz + r_ * 0.16)); o = bpy.context.active_object
        o.scale = (1.45, 1.0, 0.55); bpy.ops.object.shade_smooth(); o.data.materials.append(rm)
        md = o.modifiers.new("d", 'DISPLACE'); md.texture = tex; md.strength = r_ * 0.35
    # ---- sky and low sun
    for nd in list(wt.nodes): wt.nodes.remove(nd)
    wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); tc = wt.nodes.new("ShaderNodeTexCoord")
    sep = wt.nodes.new("ShaderNodeSeparateXYZ"); ramp = wt.nodes.new("ShaderNodeValToRGB")
    wt.links.new(tc.outputs["Generated"], sep.inputs[0]); wt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    LOW = CAMV == "low"                                   # low front shot under a bright overcast sky
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (0.86, 0.88, 0.91, 1) if LOW else (0.78, 0.83, 0.92, 1)
    ramp.color_ramp.elements[1].position = 0.5; ramp.color_ramp.elements[1].color = (0.60, 0.67, 0.78, 1) if LOW else (0.20, 0.40, 0.80, 1)
    wt.links.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 1.7 if LOW else 0.6)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
    if LOW:
        sun("key", (-0.55, 0.60, -0.58), float(os.environ.get("SUN", 1.6)), (1.0, 0.95, 0.88), 12.0)
        tgt = np.array([2.5, 0.0, 3.6]); pos = tgt + (np.array([115.0, -150.0, 26.0]) - tgt) * 0.80; foc = np.array([9.0, -3.3, 1.5]); tol = np.array([0.45, -0.75, 0.48])
    else:
        sun("key", (-0.80, 0.45, -0.40), float(os.environ.get("SUN", 7.5)), (1.0, 0.87, 0.68), 2.0)
        pos = np.array([50.0, -185.0, 58.0]); tgt = np.array([-10.0, 0.0, 3.5]); foc = np.array([3.0, -3.4, 4.0]); tol = np.array([0.80, -0.45, 0.40])
    # a broad soft light, mostly so the eye catches a highlight
    eyeb = B(np.array([rig.EYE_XY[0], rig.EYE_XY[1], -eye_z]) + BOB); tol = tol / np.linalg.norm(tol)
    cl_ = bpy.data.lights.new("catch", 'AREA'); cl_.shape = 'DISK'; cl_.size = 130.0; cl_.energy = float(os.environ.get("CATCH", 250000.0)); cl_.color = (1.0, 0.97, 0.92)
    clo = bpy.data.objects.new("catch", cl_); clo.location = tuple(eyeb + tol * 260.0); clo.rotation_euler = Vector(-tol).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(clo)
    co.location = tuple(pos); co.rotation_euler = Vector(tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = 135; cam.sensor_width = 36; cam.clip_end = 6000
    cam.dof.use_dof = True; cam.dof.focus_distance = float(np.linalg.norm(foc - pos)); cam.dof.aperture_fstop = float(os.environ.get("FSTOP", 11.0))

# ================================================================= render
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 32
try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
except Exception as e: print("denoise", e)
try: sc.cycles_curves.shape = 'THICK'; sc.cycles_curves.subdivisions = 2
except Exception as e: print("curves", e)
sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.resolution_x = RES; sc.render.resolution_y = int(RES * ASPECT); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
if SPRITE: sc.render.image_settings.color_mode = 'RGBA'
if os.environ.get("BORDER"):                               # render only part of the frame, for quick close checks
    bx = [float(v) for v in os.environ["BORDER"].split(",")]; sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = bx
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e:
    try: sc.view_settings.look = 'Medium High Contrast'
    except Exception as e2: print("look", e2)
sc.view_settings.exposure = float(os.environ.get("EXPO", 0.0 if XRAY else (-0.6 if SPRITE else (-0.75 if CAMV == "low" else -0.4))))
bpy.ops.render.render(write_still=True)
print("rendered", OUT)

# ================================================================= labels for the anatomy view
if XRAY:
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(OUT).convert("RGB"); Wp, Hp = im.size; dr = ImageDraw.Draw(im)
    fs = max(14, int(Wp * 0.027)); font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", fs)
    def px(pw): return (Wp / 2 + (pw[0] - CX) / ORTHO * Wp, Hp / 2 - (pw[1] - CZ) / ORTHO * Wp)
    top = [("skull", "skull"), ("shoulder blade", "shoulder_blade"), ("spine", "spine"), ("hip", "hip"), ("tail", "tail")]
    bot = [("fingers", "fingers"), ("wrist", "wrist"), ("elbow", "elbow"), ("knee", "knee"), ("toes", "toes"), ("heel", "heel")]
    def row(items, ytext, above):
        its = sorted([(px(JOINTS[k]), lab) for lab, k in items], key=lambda t: t[0][0]); xs_ = []
        for (pt, lab) in its:
            tw = dr.textlength(lab, font=font); x_ = pt[0] - tw / 2
            if xs_ and x_ < xs_[-1][1] + fs * 0.6: x_ = xs_[-1][1] + fs * 0.6
            xs_.append((x_, x_ + tw, pt, lab))
        over = xs_[-1][1] - (Wp - fs * 0.5)
        if over > 0: xs_ = [(a_ - over, b_ - over, pt, lab) for (a_, b_, pt, lab) in xs_]
        for (a_, b_, pt, lab) in xs_:
            xm = (a_ + b_) / 2; y0 = ytext + (fs * 1.25 if above else -fs * 0.25)
            dr.line([(xm, y0), pt], fill=(235, 235, 235), width=max(1, Wp // 700)); r_ = max(2, Wp // 260)
            dr.ellipse([pt[0] - r_, pt[1] - r_, pt[0] + r_, pt[1] + r_], fill=(255, 255, 255)); dr.text((a_, ytext), lab, font=font, fill=(255, 255, 255))
    gy_ = px((0, 0, 0))[1]; dr.line([(0, gy_), (Wp, gy_)], fill=(120, 130, 150), width=max(1, Wp // 600))
    if int(os.environ.get("TICKS", 0)):                      # ground marks that slide back as the animal walks on the spot
        for k_ in range(-8, 9):
            xt = px((((k_ * 3.5 - rig.STRIDE * PHI) + 28) % 56 - 28, 0, 0))[0]; dr.line([(xt, gy_), (xt, gy_ + Hp * 0.02)], fill=(150, 160, 180), width=max(1, Wp // 400))
    if LABELS: row(top, fs * 0.6, True); row(bot, Hp - fs * 1.9, False)
    im.save(OUT); print("labelled", OUT)
