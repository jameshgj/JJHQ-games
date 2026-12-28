"""Peregrine hero ship: shared geometry definitions (metres).
X = right (span), Y = forward (nose +Y), Z = up.
Structure first: these functions define the hard points (keel line, wing
planform, fin roots, engine mounts); the hull, paint map and detail parts are
all derived from them so they always agree.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator

# ---------------- fuselage (lifting body) ----------------
Y_TAIL, Y_NOSE = -6.5, 7.0
_ys   = np.array([-7.2, -6.5, -5.0, -3.0, -1.0, 1.0, 3.0, 4.4, 5.4, 7.2])
_w    = np.array([1.10, 1.14, 1.26, 1.36, 1.40, 1.34, 1.16, 0.98, 0.84, 0.70])
_zt   = np.array([0.80, 0.82, 0.90, 0.95, 0.97, 0.99, 1.04, 0.97, 0.80, 0.50])
_zb   = np.array([-0.62, -0.62, -0.66, -0.68, -0.68, -0.68, -0.66, -0.62, -0.55, -0.36])
_fw, _fzt, _fzb = (PchipInterpolator(_ys, a) for a in (_w, _zt, _zb))
Y_N0 = 3.6                       # nose rounding starts here


def nose_s(y):
    t = np.clip((y - Y_N0) / (Y_NOSE - Y_N0), 0.0, 1.0)
    return np.sqrt(np.clip(1.0 - t ** 2.2, 0.0, 1.0))


def fus_w(y):
    return np.maximum(_fw(np.clip(y, -7.2, 7.2)) * nose_s(y), 1e-3)


def fus_zc(y):                   # height of maximum breadth (the chine)
    yy = np.clip(y, -7.2, 7.2)
    return _fzb(yy) + 0.30 * (_fzt(yy) - _fzb(yy))


def fus_ztop(y):
    yy = np.clip(y, -7.2, 7.2)
    zc = fus_zc(y)
    return zc + np.maximum((_fzt(yy) - zc) * nose_s(y), 1e-3)


def fus_zbot(y):
    yy = np.clip(y, -7.2, 7.2)
    zc = fus_zc(y)
    return zc - np.maximum((zc - _fzb(yy)) * nose_s(y), 1e-3)


# ---------------- wing: falcon "M" planform (right side) ----------------
# shoulder -> wrist (forward) -> pointed tip (swept back) -> notch -> elevon
WING = np.array([
    [0.40,  4.90],   # strake apex on the forebody
    [1.30,  3.15],
    [1.62,  2.30],   # shoulder
    [3.30,  2.95],   # wrist: forward-most point, gun mount
    [3.72,  2.55],
    [5.70, -2.55],   # tip
    [5.42, -3.00],   # tip trailing corner
    [3.35, -1.05],   # notch behind the wrist
    [2.35, -3.55],   # elevon outer corner
    [0.40, -3.95],   # root trailing edge
])
# leading-edge polyline (for the dark heat-shield band) and trailing edges
WING_LE = WING[0:6]
WING_TE = [WING[6:8], WING[8:10]]
WRIST = np.array([3.30, 2.95])
WING_ROUND = 0.10


def wing_zmid(x):
    ax = np.abs(x)
    inner = -0.40 + 0.055 * (ax - 1.2)
    outer = (-0.40 + 0.055 * 2.1) - 0.11 * (ax - 3.3)
    k = 0.5 + 0.5 * np.tanh((ax - 3.3) / 0.35)
    return inner * (1 - k) + outer * k


def wing_tmax(x):
    ax = np.abs(x)
    return np.interp(ax, [0.6, 1.6, 3.3, 5.7], [0.30, 0.27, 0.17, 0.06])


def sd_polygon(px, py, poly):
    """Signed distance to a closed polygon (negative inside). px,py arrays."""
    px, py = np.broadcast_arrays(np.asarray(px, float), np.asarray(py, float))
    d = np.full(px.shape, 1e18)
    inside = np.zeros(px.shape, bool)
    n = len(poly)
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        ex, ey = b[0] - a[0], b[1] - a[1]
        wx, wy = px - a[0], py - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        dx, dy = wx - ex * t, wy - ey * t
        d = np.minimum(d, dx * dx + dy * dy)
        c1 = (a[1] <= py) & (b[1] > py)
        c2 = (b[1] <= py) & (a[1] > py)
        cross = ex * wy - ey * wx
        inside ^= (c1 & (cross > 0)) | (c2 & (cross < 0))
    d = np.sqrt(d)
    return np.where(inside, -d, d)


def wing_d2(x, y):
    """2D signed distance to the (rounded) wing planform, both sides."""
    return sd_polygon(np.abs(x), y, WING) - 0.0


# ---------------- fins (twin, canted) ----------------
FIN_O = np.array([0.93, 0.0, 0.62])
FIN_CANT = np.radians(27.0)
FIN_U = np.array([np.sin(FIN_CANT), 0.0, np.cos(FIN_CANT)])
FIN_N = np.array([np.cos(FIN_CANT), 0.0, -np.sin(FIN_CANT)])
FIN = np.array([            # (y, u)
    [-3.55, -0.5],
    [-3.55, 0.0],
    [-5.45, 1.95],
    [-6.85, 1.95],
    [-6.45, 0.0],
    [-6.45, -0.5],
])

# ---------------- pods, engines, guns ----------------
POD_C = np.array([0.92, -4.95, 0.50])
POD_R = np.array([0.52, 1.95, 0.47])
ENGINES = [(-0.60, 0.06), (0.60, 0.06)]      # (x, z) of the two main bells
ENG_THROAT_Y, ENG_EXIT_Y = -6.35, -7.75
ENG_R_THROAT, ENG_R_EXIT = 0.17, 0.55
GUN_Y0, GUN_Y1 = 1.2, 3.45
GUN_R = 0.165


def sd_polyline(px, py, pts):
    """Unsigned distance to an open polyline."""
    px, py = np.broadcast_arrays(np.asarray(px, float), np.asarray(py, float))
    d = np.full(px.shape, 1e18)
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        ex, ey = b[0] - a[0], b[1] - a[1]
        wx, wy = px - a[0], py - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        dx, dy = wx - ex * t, wy - ey * t
        d = np.minimum(d, dx * dx + dy * dy)
    return np.sqrt(d)
