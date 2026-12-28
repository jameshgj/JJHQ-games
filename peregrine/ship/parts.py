"""Detail parts built as plain meshes: engine bells, pod nozzles, gun barrels, antennas."""
import math
import numpy as np
from geom import *


def revolve(profile, cx, cz, nseg=56, close_start=False, close_end=False):
    """profile: list of (y, r). Axis along Y through (cx, cz)."""
    V, F = [], []
    ang = np.arange(nseg) * (2 * math.pi / nseg)
    ca, sa = np.cos(ang), np.sin(ang)
    for (yy, r) in profile:
        for k in range(nseg):
            V.append((cx + r * ca[k], yy, cz + r * sa[k]))
    n = len(profile)
    for i in range(n - 1):
        for k in range(nseg):
            a = i * nseg + k
            b = i * nseg + (k + 1) % nseg
            c = (i + 1) * nseg + (k + 1) % nseg
            d = (i + 1) * nseg + k
            F.append((a, b, c)); F.append((a, c, d))
    if close_start:
        ci = len(V); V.append((cx, profile[0][0], cz))
        for k in range(nseg):
            F.append((ci, (k + 1) % nseg, k))
    if close_end:
        ci = len(V); V.append((cx, profile[-1][0], cz))
        o = (n - 1) * nseg
        for k in range(nseg):
            F.append((ci, o + k, o + (k + 1) % nseg))
    return np.array(V, np.float32), np.array(F, np.int32)


def bell_r(s, rt, re):
    return rt + (re - rt) * (0.75 * (1 - (1 - s) ** 1.9) + 0.25 * s)


def bell(cx, cz, y_t, y_e, rt, re, wall=0.012, bands=9, nseg=64):
    ss = np.linspace(0, 1, 90)
    outer, inner = [], []
    L = abs(y_e - y_t)
    for s in ss:
        yy = y_t + (y_e - y_t) * s
        r = bell_r(s, rt, re)
        # stiffening hat-bands on the outside
        ridge = 0.0
        for b in range(bands):
            sb = 0.10 + 0.86 * b / (bands - 1)
            ridge += math.exp(-((s - sb) * L / 0.014) ** 2)
        lip = 0.010 * math.exp(-((1 - s) * L / 0.02) ** 2)
        outer.append((yy, r + wall + 0.011 * min(ridge, 1.0) + lip))
        inner.append((yy, r))
    prof_o = outer + [(y_e - 0.004, bell_r(1, rt, re) + wall * 0.5)]
    Vo, Fo = revolve(prof_o, cx, cz, nseg)
    Vi, Fi = revolve(inner[::-1], cx, cz, nseg, close_end=True)       # exit -> throat, capped at throat
    return (Vo, Fo), (Vi, Fi)


def merge(meshes):
    V, F, o = [], [], 0
    for (v, f) in meshes:
        V.append(v); F.append(f + o); o += len(v)
    return np.vstack(V), np.vstack(F)


def box(c, h):
    c = np.array(c, np.float32); h = np.array(h, np.float32)
    s = np.array([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], np.float32)
    V = c + s * h
    F = np.array([[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]], np.int32)
    return V, F


def fus_top_z(x, y):
    w = float(fus_w(np.array([y]))[0]); zc = float(fus_zc(np.array([y]))[0]); zt = float(fus_ztop(np.array([y]))[0])
    t = min(abs(x) / w, 0.999)
    return zc + (zt - zc) * (1 - t ** 2.35) ** (1 / 2.35)


def build_parts():
    P = {}
    outs, inns, podin = [], [], []
    for (ex, ez) in ENGINES:
        o, i = bell(ex, ez, ENG_THROAT_Y, ENG_EXIT_Y, ENG_R_THROAT, ENG_R_EXIT, wall=0.014, bands=10)
        outs.append(o); inns.append(i)
        # powerhead / gimbal collar reaching into the well
        outs.append(revolve([(Y_TAIL + 0.14, 0.20), (Y_TAIL + 0.14, 0.255), (ENG_THROAT_Y + 0.02, 0.255), (ENG_THROAT_Y - 0.05, 0.215),
                             (ENG_THROAT_Y - 0.10, ENG_R_THROAT + 0.03)], ex, ez, 40))
        # heat-shield ring around the well
        ring = [(Y_TAIL - 0.005 - 0.03 * math.cos(a), 0.315 + 0.03 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 14)]
        outs.append(revolve(ring, ex, ez, 48))
    for sx in (-1, 1):
        px_, pz_ = sx * POD_C[0], POD_C[2] + 0.02
        o, i = bell(px_, pz_, Y_TAIL - 0.02, Y_TAIL - 0.50, 0.065, 0.225, wall=0.008, bands=4, nseg=40)
        outs.append(o); podin.append(i)
    P['bell_outer'] = merge(outs)
    P['bell_inner'] = merge(inns)
    P['pod_inner'] = merge(podin)
    # guns
    gz = float(wing_zmid(np.array([WRIST[0]]))[0]) + 0.02
    guns, bores = [], []
    for sx in (-1, 1):
        gx = sx * WRIST[0]
        prof = [(GUN_Y1 - 0.2, 0.052), (GUN_Y1 + 0.78, 0.052), (GUN_Y1 + 0.78, 0.078), (GUN_Y1 + 0.80, 0.082), (GUN_Y1 + 0.98, 0.082),
                (GUN_Y1 + 1.00, 0.076), (GUN_Y1 + 1.00, 0.036)]
        guns.append(revolve(prof, gx, gz, 28))
        bores.append(revolve([(GUN_Y1 + 1.00, 0.036), (GUN_Y1 + 0.6, 0.036)], gx, gz, 20, close_end=True))
        # recoil sleeve + clamp rings
        guns.append(revolve([(GUN_Y1 - 0.05, 0.10), (GUN_Y1 + 0.10, 0.10), (GUN_Y1 + 0.16, 0.06)], gx, gz, 28))
        for yy in (GUN_Y1 + 0.42, GUN_Y1 + 0.60):
            guns.append(revolve([(yy, 0.052), (yy, 0.066), (yy + 0.03, 0.066), (yy + 0.03, 0.052)], gx, gz, 24))
    P['gun'] = merge(guns)
    P['bore'] = merge(bores)
    # antennas / small fittings on the spine
    ant = []
    zt = fus_top_z(0, -1.2)
    ant.append(box((0, -1.2, zt + 0.10), (0.012, 0.13, 0.11)))
    zt = fus_top_z(0, 3.05)
    ant.append(box((0, 3.05, zt + 0.07), (0.010, 0.09, 0.08)))
    for sx in (-1, 1):
        zt = fus_top_z(sx * 0.42, 2.45)
        dome = [(2.45 - 0.085 * math.cos(a), 0.085 * math.sin(a)) for a in np.linspace(0, math.pi, 10)]
        v, f = revolve(dome, 0, 0, 20)
        # reorient: dome axis up (swap y/z) and place on the hull
        v2 = np.stack([v[:, 0] + sx * 0.42, (v[:, 2]) + 2.45, (v[:, 1] - 2.45) * 0.6 + zt - 0.02], 1)
        ant.append((v2.astype(np.float32), f))
    P['antenna'] = merge(ant)
    # base-plate fittings
    base = []
    base.append(box((0, Y_TAIL - 0.015, 0.50), (0.26, 0.02, 0.07)))
    base.append(box((0, Y_TAIL - 0.015, -0.36), (0.10, 0.02, 0.12)))
    for sx in (-1, 1):
        base.append(box((sx * 0.98, Y_TAIL - 0.015, -0.28), (0.07, 0.02, 0.10)))
        base.append(revolve([(Y_TAIL, 0.045), (Y_TAIL - 0.07, 0.045), (Y_TAIL - 0.07, 0.03)], sx * 0.20, 0.52 if sx > 0 else -0.42, 14, close_end=True))
    P['base'] = merge(base)
    return P


if __name__ == '__main__':
    P = build_parts()
    for k, (v, f) in P.items():
        print(k, v.shape, f.shape)
