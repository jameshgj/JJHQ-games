# Norway lemming rig: skeleton, trot gait, two-bone IK and the body as a signed-distance field.
# numpy only, so it can be tested without Blender.  Units: 1 = 5 mm.  Body space: x forward, y up, z left.
import math, numpy as np

# ------------------------------------------------------------------ small helpers
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ell(p, c, r):
    c = np.asarray(c, float); r = np.asarray(r, float); q = (p - c) / r
    k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / r, axis=-1)
    return np.where(k0 < 1e-6, -r.min(), k0 * (k0 - 1.0) / np.maximum(k1, 1e-9))
def cap(p, a, b, ra, rb):
    a = np.asarray(a, float); b = np.asarray(b, float); pa = p - a; ba = b - a
    t = np.clip((pa @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(pa - ba * t[..., None], axis=-1) - (ra + (rb - ra) * t)
def smin(d1, d2, k):
    h = np.clip(0.5 + 0.5 * (d2 - d1) / k, 0, 1); return d2 + (d1 - d2) * h - k * h * (1 - h)
def smin2(d1, T1, d2, T2, k):
    h = np.clip(0.5 + 0.5 * (d2 - d1) / k, 0, 1)
    return d2 + (d1 - d2) * h - k * h * (1 - h), T2 + (T1 - T2) * h

# ------------------------------------------------------------------ skeleton (rest measurements)
# Bone lengths follow a ~140 mm animal: humerus 14 mm, forearm 14.5, femur 17, tibia 19.5, hind foot ~19.
LEN = dict(scap=2.9, hum=2.8, rad=2.9, palm=1.1, fem=3.4, tib=3.9, meta=2.4)
SCAP_TOP = np.array([4.7, 7.4, 1.5]); SCAP_A0 = math.radians(33); SCAP_SWING = math.radians(13)
HIP = np.array([-6.8, 4.9, 2.2])
FORE_X0, HIND_X0 = 6.6, -4.6          # where the ball of each foot sits at mid-stance
FORE_Z, HIND_Z = 3.3, 3.5             # half the trail width at the ball of the foot
STRIDE, DUTY = 14.0, 0.5              # 70 mm stride, half the cycle on the ground: a trot
SOLE = 0.28                           # joint centre above the sole
PHASES = dict(FR=0.0, HL=0.0, FL=0.5, HR=0.5)     # trot: opposite front and hind legs move together
SIDE = dict(L=1.0, R=-1.0)
EAR_C = np.array([8.2, 8.3, 2.7]); EYE_XY = (11.95, 6.65); NOSE_C = np.array([15.0, 4.7, 0.0])
SPINE = [(-8.4, 6.9), (-6.0, 7.8), (-3.0, 8.3), (0.5, 8.2), (3.4, 7.7), (5.8, 7.0), (7.6, 6.6)]
SKULL = [(8.2, 6.5), (14.6, 4.7)]
TAILB = [(-8.4, 6.9), (-10.0, 6.0), (-11.6, 5.0), (-13.0, 4.35)]

def ik2(a, c, L1, L2, bend):
    """middle joint of a two-bone chain from a to c; returns (joint, reachable end point)"""
    d = c - a; dist = float(np.linalg.norm(d)); u = d / max(dist, 1e-9)
    dc = min(max(dist, abs(L1 - L2) * 1.02 + 1e-6), (L1 + L2) * 0.995)
    x = (L1 * L1 - L2 * L2 + dc * dc) / (2 * dc); h = math.sqrt(max(L1 * L1 - x * x, 0.0))
    b = bend - u * float(np.dot(bend, u)); b = b / max(np.linalg.norm(b), 1e-9)
    return a + u * x + b * h, a + u * dc

def foot_cycle(psi, kind):
    """one foot through the stride. returns dx, dy of the ball of the foot, palm/sole pitch, digit pitch (deg)"""
    a = DUTY * STRIDE / 2
    if psi < DUTY:                                   # stance: planted, the body rolls over it
        s = psi / DUTY; dx = a * (1 - 2 * s); dy = 0.0
        alpha = 8 + 50 * smooth(0.55, 1.0, s) if kind == 'F' else 10 + 58 * smooth(0.45, 1.0, s)
        dig = 0.0; stance = True
    else:                                            # swing: lifted and carried forward
        s = (psi - DUTY) / (1 - DUTY); e = 0.5 - 0.5 * math.cos(math.pi * s)
        dx = -a + 2 * a * e; dy = (1.0 if kind == 'F' else 0.85) * math.sin(math.pi * s)
        if kind == 'F': alpha = 58 + 10 * smooth(0, 0.15, s) - 62 * smooth(0.15, 0.95, s)
        else:           alpha = 68 + 8 * smooth(0, 0.15, s) - 66 * smooth(0.15, 0.95, s)
        dig = -alpha * smooth(0, 0.18, s) * (1 - 0.8 * smooth(0.7, 1.0, s)) - 16 * math.sin(math.pi * s); stance = False
    reach = 2.0 if kind == 'F' else 1.75
    dig = max(dig, -math.degrees(math.asin(min(1.0, max(0.0, (dy + 0.12) / reach)))))
    return dx, dy, float(alpha), float(dig), stance, s

def solve_fore(side, psi, bob):
    sg = SIDE[side]; a = DUTY * STRIDE / 2
    dx, dy, alpha, dig, stance, s = foot_cycle(psi, 'F'); al = math.radians(alpha)
    B = np.array([FORE_X0 + dx, SOLE + dy, sg * FORE_Z])
    W = B + LEN['palm'] * np.array([-math.cos(al), math.sin(al), 0.0]) + np.array([0, 0, -sg * 0.12])
    th = SCAP_A0 + SCAP_SWING * (dx / a)
    S = SCAP_TOP * np.array([1, 1, sg]) + np.array([0, bob, 0])
    G = S + np.array([LEN['scap'] * math.sin(th), -LEN['scap'] * math.cos(th), sg * 0.9])
    E, W2 = ik2(G, W, LEN['hum'], LEN['rad'], np.array([-1.0, 0.1, sg * 0.35]))
    B = B + (W2 - W); W = W2
    return dict(kind='F', side=sg, S=S, G=G, E=E, W=W, B=B, alpha=alpha, dig=dig, stance=stance, s=s)

def solve_hind(side, psi, bob):
    sg = SIDE[side]
    dx, dy, alpha, dig, stance, s = foot_cycle(psi, 'H'); al = math.radians(alpha)
    B = np.array([HIND_X0 + dx, SOLE + dy, sg * HIND_Z])
    A = B + LEN['meta'] * np.array([-math.cos(al), math.sin(al), 0.0]) + np.array([0, 0, -sg * 0.15])
    H = HIP * np.array([1, 1, sg]) + np.array([0, bob, 0])
    K, A2 = ik2(H, A, LEN['fem'], LEN['tib'], np.array([1.0, 0.15, sg * 0.35]))
    B = B + (A2 - A); A = A2
    return dict(kind='H', side=sg, H=H, K=K, A=A, B=B, alpha=alpha, dig=dig, stance=stance, s=s)

POSE = None
def set_pose(phi):
    """phi in [0,1): where we are in the stride"""
    global POSE
    bob = 0.12 * math.cos(4 * math.pi * phi)
    P = dict(phi=phi, bob=bob)
    for sd in 'LR':
        P['F' + sd] = solve_fore(sd, (phi + PHASES['F' + sd]) % 1.0, bob)
        P['H' + sd] = solve_hind(sd, (phi + PHASES['H' + sd]) % 1.0, bob)
    POSE = P; return P

# ------------------------------------------------------------------ body as a signed-distance field
def ear_d(qz):
    e = qz - EAR_C; ca, sa = math.cos(-0.5), math.sin(-0.5)
    q = np.stack([e[..., 0], e[..., 1] * ca - e[..., 2] * sa, e[..., 1] * sa + e[..., 2] * ca], -1)
    return ell(q, [0, 0.4, 0], [0.9, 0.95, 0.26])

def _trunk(p):
    P = POSE; one = np.ones(p.shape[:-1])
    q = p - np.array([0, P['bob'], 0]); qz = np.stack([q[..., 0], q[..., 1], np.abs(q[..., 2])], -1)
    d, T = ell(q, [-1.8, 5.6, 0], [9.0, 3.7, 4.4]), 3.6 * one                      # trunk (skin, not coat)
    d, T = smin2(d, T, ell(q, [-6.6, 5.2, 0], [5.2, 3.5, 4.3]), 3.9, 2.6)          # rump
    d, T = smin2(d, T, ell(q, [4.0, 5.5, 0], [5.4, 3.6, 4.1]), 3.1, 2.6)           # chest and shoulders
    dh, Th = ell(q, [9.6, 5.8, 0], [4.5, 3.5, 3.85]), 1.9 * one                     # skull and jaw muscles
    dh, Th = smin2(dh, Th, ell(q, [13.0, 4.6, 0], [2.2, 1.75, 1.8]), 0.5, 1.7)     # muzzle
    dh, Th = smin2(dh, Th, ell(qz, [11.0, 4.4, 2.2], [2.5, 2.0, 1.8]), 2.0, 1.3)   # cheeks and whisker pads
    d, T = smin2(d, T, dh, Th, 2.6)
    return d, T, q, qz
def trunk_d(p): return _trunk(p)[0]
def seg_list(P=None):
    """the fourteen limb segments (a, b, radius) in a fixed order"""
    P = P or POSE; out = []
    for sd in 'LR':
        f = P['F' + sd]; h = P['H' + sd]
        out += [(f['S'], f['G'], 1.4), (f['G'], f['E'], 1.0), (f['E'], f['W'], 0.65), (f['W'], f['B'], 0.46), (h['H'], h['K'], 1.6), (h['K'], h['A'], 0.85), (h['A'], h['B'], 0.5)]
    return out
def seg_frame(a, b):
    x = (b - a) / np.linalg.norm(b - a); y = np.cross(np.array([0, 0, 1.0]), x); y /= np.linalg.norm(y); return np.stack([x, y, np.cross(x, y)], 1)
def lem(p):
    """(distance, fur length) at points p[...,3]"""
    P = POSE; d, T, q, qz = _trunk(p)
    for sd in 'LR':
        f = P['F' + sd]; h = P['H' + sd]
        d, T = smin2(d, T, cap(p, f['S'], f['G'], 1.5, 1.3), 2.4, 1.5)             # shoulder blade and its muscle
        d, T = smin2(d, T, cap(p, f['G'], f['E'], 1.15, 0.9), 2.0, 0.9)           # upper arm
        d, T = smin2(d, T, cap(p, f['E'], f['W'], 0.8, 0.48), 0.9, 0.5)          # forearm
        d, T = smin2(d, T, cap(p, f['W'], f['B'], 0.48, 0.44), 0.22, 0.25)         # wrist into hand
        d, T = smin2(d, T, cap(p, h['H'], h['K'], 1.9, 1.35), 2.8, 1.8)             # thigh
        d, T = smin2(d, T, cap(p, h['K'], h['A'], 1.1, 0.56), 1.3, 0.7)          # shin
        d, T = smin2(d, T, cap(p, h['A'], h['B'], 0.56, 0.48), 0.28, 0.3)          # heel into foot
    d, T = smin2(d, T, cap(q, [-10.6, 5.0, 0], [-13.0, 4.3, 0], 0.6, 0.35), 1.5, 0.8)   # tail
    d, T = smin2(d, T, ear_d(qz), 0.5, 0.45)
    ev = qz - EYE_C; ev = ev * np.where(ev[..., :1] > 0, np.array([1 / 2.4, 1.0, 1.0]), np.array([1.0, 1.0, 1.0]))   # fur in front of the eye is short, so it cannot lie back over it
    de = np.linalg.norm(ev, axis=-1); dn = np.linalg.norm(q - NOSE_C, axis=-1)
    T = T * np.clip((de - 0.40) / 0.8, 0.10, 1) * np.clip((dn - 0.38) / 0.9, 0.10, 1)
    return d, T

def grad(p, e=0.05):
    g = np.zeros_like(p)
    for i in range(3):
        o = np.zeros(3); o[i] = e; g[..., i] = lem(p + o)[0] - lem(p - o)[0]
    return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

def limb_field(p):
    """(distance to the nearest lower limb, unit direction down that limb) for combing leg fur"""
    P = POSE; best = np.full(p.shape[:-1], 1e9); dirn = np.zeros(p.shape)
    for sd in 'LR':
        f = P['F' + sd]; h = P['H' + sd]
        for a, b, r in ((f['G'], f['E'], 1.0), (f['E'], f['W'], 0.65), (h['K'], h['A'], 0.85), (h['A'], h['B'], 0.5)):
            dd = cap(p, a, b, r, r); u = (b - a) / np.linalg.norm(b - a); m = dd < best
            best = np.where(m, dd, best); dirn[m] = u
    return best, dirn

EYE_C = np.array([EYE_XY[0], EYE_XY[1], 2.95])
def snap_side(x, y, z0=9.0):
    """z of the skin on the left side at trunk-local (x, y)"""
    bob = POSE['bob']; lo, hi = 0.0, z0
    for _ in range(40):
        mid = 0.5 * (lo + hi)
        if lem(np.array([[x, y + bob, mid]]))[0][0] < 0: lo = mid
        else: hi = mid
    return 0.5 * (lo + hi)

# ------------------------------------------------------------------ paws, modelled finger by finger
FORE_DIG = dict(z=[-0.52, -0.18, 0.18, 0.52], splay=[-30, -10, 10, 30], ln=[0.95, 1.15, 1.15, 0.9], claw=0.95)
HIND_DIG = dict(z=[-0.56, -0.29, 0.0, 0.29, 0.56], splay=[-27, -13, 0, 13, 27], ln=[0.8, 1.15, 1.3, 1.2, 0.9], claw=0.5)
def paw_frame(lb):
    root = lb['W'] if lb['kind'] == 'F' else lb['A']; B = lb['B']
    e1 = B - root; Lp = float(np.linalg.norm(e1)); e1 = e1 / Lp
    e3 = np.array([0.0, 0.0, 1.0]); e2 = np.cross(e3, e1)
    return root, B, e1, e2, e3, Lp
def paw_points(lb):
    """finger bases, tips and claw tips, for bounding boxes, prints and bones"""
    root, B, e1, e2, e3, Lp = paw_frame(lb); sg = lb['side']; D = FORE_DIG if lb['kind'] == 'F' else HIND_DIG
    dg = math.radians(lb['dig']); f = np.array([math.cos(dg), math.sin(dg), 0.0]); up = np.array([-math.sin(dg), math.cos(dg), 0.0])
    out = []
    for zl, sp, ln in zip(D['z'], D['splay'], D['ln']):
        sr = math.radians(sp); dirn = math.cos(sr) * f + math.sin(sr) * (sg * e3)
        base = B + e3 * (sg * zl * 0.9) - f * 0.15; mid = base + dirn * (ln * 0.5) + up * 0.10; tip = base + dirn * ln - up * 0.06
        cmid = tip + dirn * (D['claw'] * 0.5) + up * 0.02; ctip = tip + dirn * (D['claw'] * 0.93) - up * (D['claw'] * 0.33)
        out.append((base, mid, tip, cmid, ctip))
    return out
def paw_sdf(p, lb):
    root, B, e1, e2, e3, Lp = paw_frame(lb); sg = lb['side']; q = p - root
    loc = np.stack([q @ e1, q @ e2, q @ e3], -1)
    if lb['kind'] == 'F':
        d = ell(loc, [Lp * 0.55, 0.0, 0], [Lp * 0.55 + 0.42, 0.34, 0.70])
        nb = root + e1 * (Lp * 0.55) + e3 * (sg * -0.72) - e2 * 0.05
        d = smin(d, np.linalg.norm(p - nb, axis=-1) - 0.2, 0.15)                   # thumb stub
    else:
        d = ell(loc, [Lp * 0.5, 0.0, 0], [Lp * 0.5 + 0.5, 0.40, 0.62])
        d = smin(d, np.linalg.norm(loc - np.array([0.0, 0.05, 0.0]), axis=-1) - 0.5, 0.3)   # heel
    claw = np.full(d.shape, 1e9)
    for base, mid, tip, cmid, ctip in paw_points(lb):
        d = smin(d, cap(p, base, mid, 0.21, 0.19), 0.12); d = smin(d, cap(p, mid, tip, 0.19, 0.15), 0.08)
        claw = np.minimum(claw, np.minimum(cap(p, tip, cmid, 0.115, 0.085), cap(p, cmid, ctip, 0.085, 0.025)))
    return smin(d, claw, 0.05), claw

def footprints(phi, n_back=7):
    """where each foot has touched down so far: list of (x, z, kind, side, age in strides)"""
    a = DUTY * STRIDE / 2; out = []
    for name, off in PHASES.items():
        kind, sd = name[0], name[1]; psi = (phi + off) % 1.0
        x0 = (FORE_X0 if kind == 'F' else HIND_X0) + a; z = SIDE[sd] * (FORE_Z if kind == 'F' else HIND_Z)
        for m in range(n_back):
            age = psi + m                                  # strides since that touchdown
            out.append((x0 - STRIDE * age, z, kind, SIDE[sd], age))
    return out

if __name__ == "__main__":
    # stick-figure check of the gait: eight phases, side view
    from PIL import Image, ImageDraw
    W_, H_ = 1600, 560; im = Image.new("RGB", (W_, H_), (20, 22, 26)); dr = ImageDraw.Draw(im)
    worst = 0
    for i in range(8):
        P = set_pose(i / 8.0); ox = 100 + (i % 4) * 400; oy = 250 + (i // 4) * 270; sc = 11.0
        def pt(v): return (ox + (v[0] + 5) * sc, oy - v[1] * sc)
        dr.line([(ox - 110, oy), (ox + 280, oy)], fill=(70, 70, 70))
        dr.line([pt((x, y + P['bob'])) for x, y in SPINE + SKULL], fill=(200, 200, 200), width=2)
        for sd, colr in (('L', (90, 110, 160)), ('R', (255, 200, 80))):
            f = P['F' + sd]; h = P['H' + sd]
            dr.line([pt(f['S']), pt(f['G']), pt(f['E']), pt(f['W']), pt(f['B'])], fill=colr, width=3)
            dr.line([pt(h['H']), pt(h['K']), pt(h['A']), pt(h['B'])], fill=colr, width=3)
            for lb in (f, h):
                for base, mid, tip, cmid, ctip in paw_points(lb): dr.line([pt(base), pt(mid), pt(tip), pt(ctip)], fill=colr, width=1)
            worst = max(worst, np.linalg.norm(f['W'] - f['G']) / (LEN['hum'] + LEN['rad']), np.linalg.norm(h['A'] - h['H']) / (LEN['fem'] + LEN['tib']))
        dr.text((ox - 90, oy - 235), "phase %.3f" % (i / 8.0), fill=(220, 220, 220))
    im.save("gait_check.png"); print("worst reach ratio", round(worst, 3))
