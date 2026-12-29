"""Delta fighter (the hero ship, second design): shared geometry in metres.
A tailless blended delta with a notched nose, a centre spine and two side ridges
that each end in an engine: three engines in a row, as on the ship in the earlier
JJHQ shooter. X right, Y forward, Z up. Structure first: planform, keel line,
engine axes and gun mounts live here; hull, paint and parts all read them.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator

# ---------------- planform (right half, x >= 0) ----------------
PLAN = np.array([
    [0.00,  4.70],   # bottom of the nose notch
    [0.26,  5.10],
    [0.60,  7.05],   # prong tip
    [0.98,  6.30],
    [1.30,  4.10],   # chine
    [1.95,  2.10],   # leading-edge break
    [6.55, -3.55],   # wingtip, leading corner
    [6.70, -4.55],   # wingtip, trailing corner
    [4.60, -3.85],   # trailing edge runs forward toward the body
    [2.95, -4.35],
    [2.45, -5.35],   # side engine fairing
    [0.85, -5.35],
    [0.80, -5.75],   # centre engine fairing
    [0.00, -5.75],
])
PLAN_LE = PLAN[2:7]                 # prong tip -> wingtip
PLAN_TE = PLAN[7:10]                # wingtip -> body
Y_TAIL_C, Y_TAIL_S = -5.75, -5.35


def sd_polygon(px, py, poly):
    px, py = np.broadcast_arrays(np.asarray(px, float), np.asarray(py, float))
    d = np.full(px.shape, 1e18)
    inside = np.zeros(px.shape, bool)
    n = len(poly)
    for i in range(n):
        a = poly[i]; b = poly[(i + 1) % n]
        ex, ey = b[0] - a[0], b[1] - a[1]
        wx, wy = px - a[0], py - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        dx, dy = wx - ex * t, wy - ey * t
        d = np.minimum(d, dx * dx + dy * dy)
        c1 = (a[1] <= py) & (b[1] > py); c2 = (b[1] <= py) & (a[1] > py)
        cross = ex * wy - ey * wx
        inside ^= (c1 & (cross > 0)) | (c2 & (cross < 0))
    d = np.sqrt(d)
    return np.where(inside, -d, d)


def sd_polyline(px, py, pts):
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


def plan_d2(x, y):
    """Signed distance to the full (mirrored) planform; negative inside."""
    ax = np.abs(x)
    # the half polygon is closed along the centreline; distance to that closing edge must not count
    half = np.vstack([PLAN, [[-0.5, PLAN[-1, 1]], [-0.5, PLAN[0, 1]]]])
    return sd_polygon(ax, y, half)


def wing_zmid(x):
    return 0.035 * np.clip(np.abs(x) - 2.0, 0, None)


def wing_tmax(x):
    return np.interp(np.abs(x), [0.0, 2.0, 3.2, 6.7], [0.34, 0.30, 0.17, 0.045])


# ---------------- centre spine (keel line) ----------------
_ys = np.array([-6.2, -5.75, -4.0, -2.0, 0.0, 1.2, 2.6, 3.6, 4.4, 5.2])
_w  = np.array([0.70, 0.72, 0.78, 0.76, 0.72, 0.66, 0.60, 0.50, 0.36, 0.22])
_zt = np.array([0.66, 0.68, 0.74, 0.72, 0.74, 0.82, 0.95, 0.74, 0.40, 0.14])
_zb = np.array([-0.36, -0.38, -0.44, -0.46, -0.46, -0.44, -0.40, -0.34, -0.24, -0.12])
_fw, _fzt, _fzb = (PchipInterpolator(_ys, a) for a in (_w, _zt, _zb))
Y_SP0, Y_SP1 = -5.75, 4.65


def spine_w(y):
    return np.maximum(_fw(np.clip(y, -6.2, 5.2)), 1e-3)


def spine_zt(y):
    return _fzt(np.clip(y, -6.2, 5.2))


def spine_zb(y):
    return _fzb(np.clip(y, -6.2, 5.2))


# ---------------- side ridges: (x, y, z, radius) from prong tip back to the side engines ----------------
RIDGE = np.array([
    [0.61,  6.70, 0.02, 0.10],
    [0.78,  5.20, 0.07, 0.21],
    [1.05,  3.60, 0.13, 0.30],
    [1.40,  1.80, 0.19, 0.45],
    [1.70,  0.00, 0.21, 0.58],
    [1.72, -2.50, 0.21, 0.64],
    [1.68, -5.35, 0.21, 0.60],
])
RIDGE_ZS = 0.82                      # ridges are a little flattened

ENGINES = [(0.0, 0.20, Y_TAIL_C, 0.56), (-1.68, 0.21, Y_TAIL_S, 0.50), (1.68, 0.21, Y_TAIL_S, 0.50)]   # x, z, y of the face, radius
GUN_X, GUN_Y0, GUN_Y1 = 2.62, 0.2, 2.35       # wing-root cannon fairings
CANOPY = (1.55, 3.75)                         # y range of the glass


# ---------------- the real-time model: the same ship, its outline and engines moved to where the approved picture has them ----------------
GAME_PLAN = np.array([
    [0.00, 4.55], [0.24, 5.00], [0.56, 7.05], [0.80, 6.40], [1.22, 4.60], [1.55, 3.20], [2.05, 2.15],     # notch, prong, chine
    [6.30, -2.55], [6.55, -4.20],                                                                        # wingtip
    [4.80, -3.30], [3.45, -2.72], [2.80, -3.85],                                                         # sawtooth trailing edge
    [2.10, -4.50], [0.78, -4.50], [0.74, -4.80], [0.00, -4.80]])
GAME_ENGINES = [(0.0, 0.18, -4.80, 0.60), (-1.46, 0.14, -4.50, 0.68), (1.46, 0.14, -4.50, 0.68)]          # x, z, y of the face, radius
GAME_NOZ = 0.50                                                                                           # how far a nozzle sticks out
GAME_GUN_X = 2.74


def use_game():
    global PLAN, RIDGE
    PLAN = GAME_PLAN
    RIDGE = RIDGE.copy(); RIDGE[2:, 0] = [0.98, 1.24, 1.44, 1.46, 1.46]
