# knitted bobble hat and scarf for the lemming: real geometry (yarn strands as curves over a thin knitted shell), built inside the generator's scene
import numpy as np, math, bpy
U_ = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
CREAM_Y = np.array([0.78, 0.70, 0.52])

class Hat:
    def __init__(s, L):
        F, Up, Lt = L.HF; s.L = L; s.hr = L.hr; s.C = L.Ch
        s.A = U_(Up - F * 0.24); s.e1 = U_(F - s.A * (F @ s.A)); s.e2 = np.cross(s.A, s.e1); s.th = math.radians(61.0)
    def point(s, psi, th, off):
        psi = np.asarray(psi, float); th = np.asarray(th, float)
        u = s.A * np.cos(th)[..., None] + (s.e1 * np.cos(psi)[..., None] + s.e2 * np.sin(psi)[..., None]) * np.sin(th)[..., None]
        q = u @ s.L.HF.T; r = 1.0 / np.sqrt(np.sum((q / (np.array([1.04, 1.0, 1.15]) * s.hr)) ** 2, axis=-1))
        cr = np.clip(1 - th / s.th, 0, 1)
        return s.C + u * (r + off)[..., None] + (s.A * 0.35 - s.L.HF[0] * 1.2) * (cr ** 2)[..., None]     # a soft point, slouching back
    def clear_of_ears(s, p, k=0.92):
        ok = np.ones(p.shape[:-1], bool)
        for ec in s.L.earc: ok &= np.linalg.norm(p - ec, axis=-1) > k * s.L.er
        return ok
    def covers(s, p, g):
        d = p - s.C; r = np.linalg.norm(d, axis=1); th = np.arccos(np.clip((d / np.maximum(r, 1e-9)[:, None]) @ s.A, -1, 1))
        return (g == 1) & (th < s.th + 0.04) & (r < 1.5 * s.hr) & s.clear_of_ears(p, 1.10)      # round the ears there is no wool, so the fur stays

def shell(G, name, P, ok, colour):
    """thin solid sheet under the stitches. P: (n, m, 3) grid; ok: which points are kept"""
    n, m = P.shape[:2]; i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij'); a = i * m + j
    F = np.stack([a, a + m, a + m + 1, a + 1], -1).reshape(-1, 4); F = F[ok.ravel()[F].all(1)]
    G['mesh_np'](name, G['B'](P.reshape(-1, 3)), F, G['wool_mat']("base", True), colors=np.tile(colour * 0.62, (n * m, 1)))

def strands(G, name, pts, col, rad, mat=None):
    K = pts.shape[1]; R = np.tile(rad * (0.55 + 0.45 * np.sin(np.linspace(0.18, math.pi - 0.18, K))), (len(pts), 1))
    G['curves_obj'](name, pts, R, col, mat or G['wool_mat']("yarn", False))

def knit(G, name, surf, ns, nt, colour_of, rad, lift, rg, ok=None, outward=None):
    """rows of V stitches over surf(s, t) -> points, s and t in 0..1; t=0 is the lower edge, so each V points down"""
    K = 7; u = np.linspace(0, 1, K); S = []; T = []; C = []
    for j in range(nt):
        for i in range(ns):
            for side in (-1, 1):
                S.append((i + 0.5 + side * (0.06 + 0.38 * u)) / ns); T.append((j + 0.02 + 1.18 * u ** 0.9) / nt); C.append(colour_of(i, j))
    S = np.array(S) % 1.0 if outward is None else np.array(S); T = np.clip(np.array(T), 0, 1); P = surf(S, T)
    e = 0.004; du = surf(S + e, T) - surf(S - e, T); dv = surf(S, np.clip(T + e, 0, 1)) - surf(S, np.clip(T - e, 0, 1)); N = U_(np.cross(du, dv))
    centre = outward(S, T); N = np.where((np.sum(N * (P - centre), axis=-1) < 0)[..., None], -N, N)
    P = P + N * (lift * np.sin(np.pi * u))[None, :, None] + rg.normal(0, 0.025, P.shape)
    C = np.array(C) * (0.88 + 0.24 * rg.random(len(C)))[:, None]
    keep = np.ones(len(P), bool) if ok is None else ok(P).all(1)
    strands(G, name, P[keep], np.repeat(C[keep][:, None], K, 1), rad)
    # loose fibres: the halo that makes it wool and not plastic
    n = int(keep.sum()) * 5; src = P[keep].reshape(-1, 3); nn = N[keep].reshape(-1, 3); idx = rg.integers(0, len(src), n); d = U_(nn[idx] * 0.6 + rg.normal(0, 0.8, (n, 3)))
    fp = src[idx][:, None, :] + d[:, None, :] * (rg.uniform(0.2, 0.75, n)[:, None] * np.linspace(0, 1, 5)[None, :])[..., None] + rg.normal(0, 0.05, (n, 5, 3))
    fc = np.repeat(np.repeat(C[keep], K, 0)[idx][:, None], 5, 1); strands(G, name + "fz", fp, np.clip(fc * 1.15, 0, 1), 0.017)

def hat_and_scarf(G, L, colour, tag="", stripe=None):
    """colour: the wool; stripe: its second colour (cream when not given).  Returns points round the neck where the scarf lies"""
    rg = np.random.default_rng(31); hat = Hat(L); col = np.array(colour); th0 = hat.th; C2 = CREAM_Y if stripe is None else np.array(stripe)
    # ---- cap
    def cap_s(s, t): return hat.point(s * 2 * math.pi, th0 * (1 - 0.985 * t), 0.72)
    ps, th = np.meshgrid(np.linspace(0, 2 * math.pi, 145), np.linspace(th0, 0.0, 60), indexing='ij'); Pg = hat.point(ps, th, 0.58)
    shell(G, "capshell" + tag, Pg, hat.clear_of_ears(Pg, 0.98), col)
    nring = 9
    knit(G, "cap" + tag, cap_s, 44, nring, lambda i, j: C2 if j == 3 else col, 0.27, 0.22, rg, ok=lambda P: hat.clear_of_ears(P, 1.04), outward=lambda s, t: np.broadcast_to(hat.C, s.shape + (3,)))
    # ---- turned-up ribbed brim
    nb = 60; K = 9; u = np.linspace(0, 1, K); P = []; C = []
    for i in range(nb):
        for k, dp in enumerate((-0.16, 0.16)):
            ps = (i + 0.5 + dp) * 2 * math.pi / nb; th = th0 + math.radians(5.0) - math.radians(17.0) * u
            P.append(hat.point(np.full(K, ps), th, 0.82 + 0.52 * np.sin(np.pi * u) ** 0.6)); C.append(col * (1.0 if k else 0.86))
    P = np.array(P); C = np.array(C); keep = hat.clear_of_ears(P, 1.08).all(1)
    strands(G, "brim" + tag, P[keep], np.repeat(C[keep][:, None], K, 1), 0.34)
    n = 3000; idx = rg.integers(0, keep.sum(), n); k_ = rg.integers(0, K, n); src = P[keep][idx, k_]; d = U_(U_(src - hat.C) * 0.6 + rg.normal(0, 0.8, (n, 3)))
    fp = src[:, None, :] + d[:, None, :] * (rg.uniform(0.3, 0.9, n)[:, None] * np.linspace(0, 1, 5)[None, :])[..., None]
    strands(G, "brimfz" + tag, fp, np.repeat(np.clip(C[keep][idx] * 1.15, 0, 1)[:, None], 5, 1), 0.018)
    # ---- pom-pom
    top = hat.point(0.0, 0.001, 1.0); cen = top + hat.A * 0.85 - L.HF[0] * 1.3; R = 1.9; n = 2600
    d = U_(rg.normal(0, 1, (n, 3))); ln = R * rg.uniform(0.75, 1.08, n); w = U_(rg.normal(0, 1, (n, 3))); t = np.linspace(0, 1, 7)
    pp = cen + d[:, None, :] * (ln[:, None] * (0.25 + 0.75 * t[None, :]))[..., None] + w[:, None, :] * (0.28 * np.sin(t * math.pi * 1.5))[None, :, None]
    pc = (C2 * 0.35 + col * 0.65) * rg.uniform(0.85, 1.3, n)[:, None]; pc = np.where((rg.random(n) < 0.18)[:, None], C2, pc)
    strands(G, "pom" + tag, pp, np.repeat(np.clip(pc, 0, 1)[:, None], 7, 1), 0.085)
    # ---- scarf: find the crease between head and body all the way round, and wind it there
    F, Up, Lt = L.TF; tl = L.tl; parts = [(f, k) for g, f, k in L.parts if g in (0, 1)]
    def sdf(p):
        d = None
        for f, k in parts:
            di = f(p); d = di if d is None else G['smin'](d, di, k)
        return d
    n = 72; ang = np.linspace(0, 2 * math.pi, n, endpoint=False); ys = np.linspace(0.62 * tl, 1.20 * tl, 30); rs = np.arange(0.5, 15.0, 0.15)
    R = np.zeros((n, len(ys)))
    for i, a in enumerate(ang):
        d = F * math.cos(a) + Lt * math.sin(a); pts = L.P0 + Up * ys[:, None, None] + d * rs[None, :, None]; ins = sdf(pts.reshape(-1, 3)).reshape(len(ys), len(rs)) < 0
        R[i] = np.where(ins.any(1), rs[len(rs) - 1 - np.argmax(ins[:, ::-1], 1)], 0.5)
    def smooth_c(v, w=6): k = np.exp(-0.5 * (np.arange(-2 * w, 2 * w + 1) / w) ** 2); k /= k.sum(); return np.convolve(np.concatenate([v[-2 * w:], v, v[:2 * w]]), k, 'valid')
    pick = np.argmin(R + 0.55 * np.abs(ys - 0.90 * tl)[None, :], axis=1); y = smooth_c(ys[pick]) - L.P.get("scarf_drop", 0.0)
    r = np.array([np.interp(y[i], ys, R[i]) for i in range(n)]); r = np.maximum(smooth_c(r, 4), r - 0.4) + 1.15; r = smooth_c(r, 3)
    ang2 = np.append(ang, 2 * math.pi)
    def centre(s):
        a = (s % 1.0) * 2 * math.pi; rr = np.interp(a, ang2, np.append(r, r[0])); yy = np.interp(a, ang2, np.append(y, y[0]))
        return L.P0 + Up * yy[..., None] + (F * np.cos(a)[..., None] + Lt * np.sin(a)[..., None]) * rr[..., None]
    def ring(s, t, rad=1.30):
        a = (s % 1.0) * 2 * math.pi; out = F * np.cos(a)[..., None] + Lt * np.sin(a)[..., None]; v = (t - 0.5) * 2 * math.pi
        return centre(s) + out * (rad * 0.92 * np.cos(v))[..., None] + Up * (rad * 1.10 * np.sin(v))[..., None]
    ss, tt = np.meshgrid(np.linspace(0, 1, 121), np.linspace(0, 1, 25), indexing='ij'); Pr = ring(ss, tt, 1.12)
    shell(G, "scarfshell" + tag, Pr, np.ones(Pr.shape[:2], bool), col)
    knit(G, "scarf" + tag, ring, 56, 10, lambda i, j: col, 0.25, 0.2, rg, outward=lambda s, t: centre(s))
    # ---- two tails hanging at the front, lying on the chest
    flut = 1.0 if L.P["root"][0] == 0 and L.P["yaw"] == 24 else 0.0; scarf_covers = []
    short = min(1.0, (0.9 * L.tl / L.P.get("stretch", 1.0) + 5.5 - 0.9 * L.c) / 11.35) ** 1.5      # a rounder, lower body gets shorter tails, clear of the ground
    for a0, length, lean, extra in ((-0.30, 7.4, -0.10, 0.45), (-0.95, 5.8, -0.28, 0.0)):
        key = int(length); length = length * short * (0.70 if L.P["prop"] in ("twig", "crumbs") else 1.0)      # shorter while it works, clear of paws and twig
        m = 24; t = np.linspace(0, 1, m); a = a0 + lean * t; yy = np.interp((a0 % (2 * math.pi)), ang2, np.append(y, y[0])) - length * t
        d = F * np.cos(a)[:, None] + Lt * np.sin(a)[:, None]; side = -F * np.sin(a)[:, None] + Lt * np.cos(a)[:, None]
        base = L.P0 + Up * yy[:, None]; rr = np.zeros(m); edge = [-1.3, 0, 1.3]
        for e in edge:
            pts = base[:, None, :] + side[:, None, :] * e + d[:, None, :] * rs[None, :, None]; ins = sdf(pts.reshape(-1, 3)).reshape(m, len(rs)) < 0
            rr = np.maximum(rr, np.where(ins.any(1), rs[len(rs) - 1 - np.argmax(ins[:, ::-1], 1)], 0.5))
        rr = rr + 2.05 + extra; rr[0] = np.interp(a0 % (2 * math.pi), ang2, np.append(r, r[0])) + 0.9
        for i in range(1, m): rr[i] = max(rr[i], rr[i - 1] - 0.22)
        k = np.ones(5) / 5; rr = np.convolve(np.pad(rr, 2, 'edge'), k, 'valid')
        spine = base + d * rr[:, None] - F * (flut * 2.2 * t ** 2)[:, None]
        if L.P["root"][1] <= 0.8: spine[:, 1] = np.maximum(spine[:, 1], 1.4)      # on the ground the ends lie on it, they do not go through
        def interp(q, arr): return np.stack([np.interp(q, t, arr[:, c]) for c in range(3)], -1)
        def tail(s, tt_, spine=spine, d=d, side=side, off=0.0):
            q = 1 - tt_; return interp(q, spine) + interp(q, side) * ((s - 0.5) * (2.35 + 0.35 * q))[..., None] + interp(q, d) * off
        ss, tt2 = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 30), indexing='ij'); Pt = tail(ss, tt2, off=-0.22)
        shell(G, "tailshell%d%s" % (key, tag), Pt, np.ones(Pt.shape[:2], bool), col)
        nrow = int(length / 0.75)
        knit(G, "tail%d%s" % (key, tag), tail, 3, nrow, lambda i, j: C2 if j in (1, 3) else col, 0.27, 0.2, rg, outward=lambda s, tt_, sp=spine, dd=d: interp(1 - tt_, sp) - interp(1 - tt_, dd) * 3.0)
        nf = 44; x = rg.random(nf); start = tail(x, np.zeros(nf)); u = np.linspace(0, 1, 5)
        fr = start[:, None, :] + (-Up)[None, None, :] * (u[None, :, None] * rg.uniform(0.8, 1.35, nf)[:, None, None]) + rg.normal(0, 0.07, (nf, 5, 3))
        strands(G, "fringe%d%s" % (key, tag), fr, np.tile(col * 1.05, (nf, 5, 1)), 0.11)
    scarf_pts = ring(*np.meshgrid(np.linspace(0, 1, 200), np.array([0.5]), indexing='ij'), rad=0.0).reshape(-1, 3)
    return scarf_pts
