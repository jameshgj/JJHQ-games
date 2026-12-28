"""Delta fighter detail parts: three nozzles, cannon barrels, nose probes."""
import math
import numpy as np
from geom import *


def revolve(profile, cx, cz, nseg=48, close_end=False):
    V, F = [], []
    ang = np.arange(nseg) * (2 * math.pi / nseg)
    for (yy, r) in profile:
        for k in range(nseg):
            V.append((cx + r * math.cos(ang[k]), yy, cz + r * math.sin(ang[k])))
    n = len(profile)
    for i in range(n - 1):
        for k in range(nseg):
            a, b = i * nseg + k, i * nseg + (k + 1) % nseg
            c, d = (i + 1) * nseg + (k + 1) % nseg, (i + 1) * nseg + k
            F.append((a, b, c)); F.append((a, c, d))
    if close_end:
        ci = len(V); V.append((cx, profile[-1][0], cz)); o = (n - 1) * nseg
        for k in range(nseg):
            F.append((ci, o + k, o + (k + 1) % nseg))
    return np.array(V, np.float32), np.array(F, np.int32)


def merge(ms):
    V, F, o = [], [], 0
    for (v, f) in ms:
        V.append(v); F.append(f + o); o += len(v)
    return np.vstack(V), np.vstack(F)


def build_parts():
    P = {}
    outer, inner, core = [], [], []
    for (ex, ez, ey, er) in ENGINES:
        L = 0.62 if abs(ex) < 0.1 else 0.52
        # nozzle petals: a converging ring with a lip, seated in the well
        prof = [(ey + 0.20, er * 0.80), (ey + 0.20, er * 0.90), (ey - 0.05, er * 0.90), (ey - L * 0.55, er * 0.84), (ey - L, er * 0.72), (ey - L, er * 0.67)]
        outer.append(revolve(prof, ex, ez, 56))
        # inside: wall running forward into the chamber, then the glowing throat
        prof_i = [(ey - L, er * 0.67), (ey - L * 0.4, er * 0.74), (ey + 0.10, er * 0.62), (ey + 0.45, er * 0.34)]
        inner.append(revolve(prof_i, ex, ez, 56))
        core.append(revolve([(ey + 0.45, er * 0.34), (ey + 0.47, 0.0)], ex, ez, 40))
    P['noz_outer'] = merge(outer); P['noz_inner'] = merge(inner); P['noz_core'] = merge(core)
    guns = []
    gz = 0.16
    for sx in (-1, 1):
        gx = sx * GUN_X
        guns.append(revolve([(GUN_Y1 - 0.2, 0.048), (GUN_Y1 + 0.70, 0.048), (GUN_Y1 + 0.70, 0.07), (GUN_Y1 + 0.88, 0.07), (GUN_Y1 + 0.88, 0.032)], gx, gz, 24))
        guns.append(revolve([(GUN_Y1 - 0.05, 0.095), (GUN_Y1 + 0.12, 0.095), (GUN_Y1 + 0.18, 0.055)], gx, gz, 24))
        # probes on the prong tips
        guns.append(revolve([(6.9, 0.03), (7.35, 0.012), (7.6, 0.008)], sx * 0.60, 0.02, 10, close_end=True))
    P['gun'] = merge(guns)
    return P


if __name__ == '__main__':
    for k, (v, f) in build_parts().items():
        print(k, v.shape, f.shape)
