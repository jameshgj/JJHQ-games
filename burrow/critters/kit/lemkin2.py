# lemkin2: the digging game's lemming in its winter woollies (WOOL, WOOL2) and, with CUTE above 1.0 (1.3 rounder, 1.6 roundest), the rounder shape.
# With no WOOL and CUTE=1.0 it renders today's frames.  VIEW=sprite reads no asset files.  THREADS sets the render threads.
# Upright lemming character with real fur: our own design for the digging game.
# The coat is the Norway lemming's (black cap and mantle, tawny back, buff sides, cream front); the body plan is a storybook one.
#   CUTE=0.5 POSE=wave RES=900 SPP=24 NHAIR=60000 OUT=out/kin.png python3 lemkin.py            one character on snow
#   VIEW=lineup RES=1600 NHAIR=110000 OUT=out/lineup.png python3 lemkin.py                     three levels of stylisation side by side
#   VIEW=sprite POSE=walkA RES=384 OUT=out/spr/walkA.png python3 lemkin.py                     game sprite, transparent, lit like the level
import os, sys, math, json, numpy as np, bpy
from mathutils import Vector
from skimage import measure
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.environ.get("ASSETS", os.path.join(HERE, "..", "assets"))
RES = int(os.environ.get("RES", 800)); SPP = int(os.environ.get("SPP", 20)); NHAIR = int(os.environ.get("NHAIR", 60000))
OUT = os.environ.get("OUT", os.path.join(HERE, "..", "out", "kin.png")); VIEW = os.environ.get("VIEW", "solo")
CUTE = float(os.environ.get("CUTE", 0.5)); POSE = os.environ.get("POSE", "wave"); HAIRW = float(os.environ.get("HAIRW", 1.0)); K = 7
SPRITE = VIEW == "sprite"

def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def unit(v): v = np.asarray(v, float); return v / max(np.linalg.norm(v), 1e-12)
def rot_axis(v, axis, ang): axis = unit(axis); return v * math.cos(ang) + np.cross(axis, v) * math.sin(ang) + axis * (axis @ v) * (1 - math.cos(ang))
def ellR(p, c, A, r):
    """distance (approximate) to an ellipsoid: centre c, rows of A are its unit axes, r its radii"""
    q = (p - c) @ A.T; r = np.asarray(r, float); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
    return np.where(k1 > 1e-9, k0 * (k0 - 1.0) / np.maximum(k1, 1e-9), -r.min())
def cap(p, a, b, ra, rb):
    pa = p - a; ba = b - a; h = np.clip(pa @ ba / (ba @ ba), 0, 1); return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra + (rb - ra) * h)
def ik2(S, T, l1, l2, pole):
    d = T - S; L = min(np.linalg.norm(d), (l1 + l2) * 0.995); u = unit(d); W = S + u * L
    a = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(l1 * l1 - a * a, 0.0)); pv = pole - u * (pole @ u); pv = unit(pv)
    return S + u * a + pv * h, W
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

# ================================================================= poses
# arms: where the wrist goes from the shoulder (forward, up, outward).  legs: where the ankle goes from the ground under the hip (forward, height, outward).
BASE = dict(yaw=30.0, lean=3.0, roll=0.0, root=(0.0, 0.0), head=(0.0, 15.0, 0.0), armL=(3.0, -2.4, -1.4), armR=(3.0, -2.4, -1.4), poleL=(-0.3, -1.0, 0.6), poleR=(-0.3, -1.0, 0.6),
            legL=(0.7, 1.05, 0.2), legR=(0.7, 1.05, 0.2), footL=None, footR=None, palmL=None, palmR=None, curlL=0.6, curlR=0.6, lid=0.60, brow=0.30, squint=0.22, mouth=0.0, smile=0.8, teeth=1.0, wind=(0.0, 0.0, 0.0), prop=None)
POSES = {
    "stand": dict(yaw=60, head=(2, 24, 6), armL=(1.2, -6.0, 2.2), armR=(1.2, -6.0, 2.2), smile=0.9, squint=0.26),
    "wave": dict(yaw=62, head=(-2, 24, 7), armL=(1.2, -6.0, 2.2), armR=(2.0, 3.8, 5.0), poleR=(-0.2, -0.6, 1.0), palmR=(1.0, 0.1, 0.0), curlR=0.12, mouth=0.55, smile=1.0, brow=0.6, lid=0.66, squint=0.36),
    "walkA": dict(yaw=24, lean=9, head=(-3, 16, 3), root=(0, 0.2), legL=(3.2, 1.25, 0.1), legR=(-2.6, 2.9, 0.1), footR=(0.88, -0.47), armL=(-2.6, -5.6, 1.6), armR=(4.6, -3.6, 1.2)),
    "walkB": dict(yaw=24, lean=9, head=(-3, 16, -3), root=(0, 0.2), legR=(3.2, 1.25, 0.1), legL=(-2.6, 2.9, 0.1), footL=(0.88, -0.47), armR=(-2.6, -5.6, 1.6), armL=(4.6, -3.6, 1.2)),
    "walkM": dict(yaw=24, lean=7, head=(-3, 16, 0), root=(0, 0.75), legL=(0.9, 1.05, 0.1), legR=(0.5, 2.6, 0.1), footR=(0.96, -0.28), armL=(1.4, -6.0, 1.8), armR=(0.2, -6.2, 1.8)),
    "guard": dict(yaw=88, lean=1, head=(4, 0, 0), armL=(0.8, -1.2, 6.5), armR=(0.8, -1.2, 6.5), poleL=(-0.2, -1, 0.2), poleR=(-0.2, -1, 0.2), palmL=(1, 0, 0), palmR=(1, 0, 0), curlL=0.1, curlR=0.1,
                  legL=(0.4, 1.05, 1.5), legR=(0.4, 1.05, 1.5), lid=0.40, brow=-0.9, smile=-0.8, squint=0.10),
    "fall": dict(yaw=62, lean=-8, roll=7, head=(-10, 14, -8), armL=(0.6, 3.0, 6.0), armR=(1.0, 2.2, 6.4), poleL=(-0.4, -1, 0.2), poleR=(-0.4, -1, 0.2), palmL=(1, 0, 0), palmR=(1, 0, 0), curlL=0.05, curlR=0.05,
                 legL=(1.6, 2.9, 1.8), legR=(-0.6, 2.2, 1.6), footL=(0.8, -0.6), footR=(0.5, -0.87), lid=1.0, brow=1.0, squint=0.0, mouth=1.0, smile=-0.5, wind=(0.0, 0.7, 0.0), root=(0, 1.8)),
    "float": dict(yaw=42, lean=2, roll=-3, head=(-10, 20, 4), armR=(0.8, 4.6, 5.0), poleR=(-0.2, -0.6, 1.0), curlR=1.5, armL=(1.6, -5.6, 2.4),
                  legL=(1.0, 2.0, 0.3), legR=(-0.2, 1.5, 0.2), footL=(0.6, -0.8), footR=(0.45, -0.89), lid=0.66, brow=0.8, squint=0.34, mouth=0.45, smile=1.0, root=(0, 1.0), prop="seed"),
    "dig": dict(yaw=34, lean=34, head=(34, 12, 0), root=(-1.0, -0.4), armL=(4.2, -4.6, 1.4), armR=(2.6, -5.8, 2.0), poleL=(-0.2, 0.2, 1), poleR=(-0.2, 0.2, 1), curlL=0.9, curlR=0.9,
                legL=(-0.4, 1.05, 1.5), legR=(-0.1, 1.05, 1.5), lid=0.50, brow=-0.6, smile=0.2, prop="crumbs"),
    "build": dict(yaw=30, lean=14, head=(8, 18, 0), armL=(5.2, -2.4, -0.6), armR=(5.2, -2.4, -0.6), curlL=1.3, curlR=1.3, legL=(1.6, 1.05, 0.2), legR=(-0.9, 1.05, 0.2), prop="twig"),
    # the frames between: turning round, landing, leaving by the door (seen from behind), a second falling pose
    "front": dict(yaw=90, lean=2, head=(0, 0, 0), armL=(0.8, -5.4, 2.8), armR=(0.8, -5.4, 2.8), legL=(0.3, 1.05, 0.7), legR=(0.3, 1.05, 0.7), brow=0.5, lid=0.66),
    "land": dict(yaw=42, lean=18, root=(0.2, -1.1), head=(10, 16, 0), armL=(1.6, -3.4, 4.8), armR=(1.6, -3.4, 5.0), palmL=(0, -1, 0), palmR=(0, -1, 0), curlL=0.2, curlR=0.2,
                 legL=(2.0, 1.05, 1.3), legR=(-1.3, 1.05, 1.3), lid=0.22, squint=0.7, brow=-0.3, mouth=0.3, smile=-0.3),
    "exitA": dict(yaw=-32, lean=7, head=(-2, -8, 2), root=(0, 0.3), legL=(2.9, 1.25, 0.1), legR=(-2.4, 2.8, 0.1), footR=(0.88, -0.47), armL=(-2.2, -5.6, 1.6), armR=(4.0, -3.8, 1.3)),
    "exitB": dict(yaw=-82, lean=6, head=(-3, 0, 3), root=(0, 0.3), legL=(2.6, 1.25, 0.2), legR=(-2.2, 2.7, 0.2), footR=(0.88, -0.47), armL=(-2.0, -5.6, 1.9), armR=(3.4, -4.0, 1.7)),
    "exitC": dict(yaw=-82, lean=6, head=(-3, 0, -3), root=(0, 0.3), legR=(2.6, 1.25, 0.2), legL=(-2.2, 2.7, 0.2), footL=(0.88, -0.47), armR=(-2.0, -5.6, 1.9), armL=(3.4, -4.0, 1.7)),
    "fall2": dict(yaw=62, lean=-6, roll=-6, head=(-8, 14, 8), armL=(1.0, 1.6, 6.4), armR=(0.6, 3.6, 5.8), poleL=(-0.4, -1, 0.2), poleR=(-0.4, -1, 0.2), palmL=(1, 0, 0), palmR=(1, 0, 0), curlL=0.05, curlR=0.05,
                  legL=(-0.6, 2.2, 1.6), legR=(1.6, 2.9, 1.8), footL=(0.5, -0.87), footR=(0.8, -0.6), lid=1.0, brow=1.0, squint=0.0, mouth=1.0, smile=-0.5, wind=(0.0, 0.7, 0.0), root=(0, 1.8)),
    "wstand": dict(yaw=40, lean=4, head=(6, 18, 3), armL=(2.3, -1.6, -0.5), armR=(2.3, -1.9, -0.5), poleL=(0.2, -1, 0.5), poleR=(0.2, -1, 0.5), palmL=(0.3, -1, 0), palmR=(0.3, -1, 0), curlL=1.1, curlR=1.1,
                   legL=(0.9, 1.0, 0.25), legR=(-0.3, 1.0, 0.25), lid=0.74, brow=0.55, squint=0.12, smile=0.6),
    "wlook": dict(yaw=24, lean=10, head=(2, 30, -5), armL=(2.4, -1.2, -0.4), armR=(2.6, -2.2, -0.4), poleL=(0.2, -1, 0.5), poleR=(0.2, -1, 0.5), palmL=(0.3, -1, 0), palmR=(0.3, -1, 0), curlL=1.0, curlR=1.0,
                  legL=(1.4, 1.0, 0.25), legR=(-0.8, 1.0, 0.25), lid=0.74, brow=0.5, squint=0.10, smile=0.35),
    "wprowl": dict(yaw=22, lean=46, root=(0, -0.9), head=(-28, 12, 0), armL=(3.6, -3.0, 0.2), armR=(1.4, -3.8, 0.3), poleL=(0.2, -1, 0.5), poleR=(0.2, -1, 0.5), curlL=0.5, curlR=0.5,
                   legL=(1.8, 1.0, 0.3), legR=(-1.6, 1.3, 0.3), footR=(0.9, -0.44), lid=0.6, brow=-0.2, squint=0.22, smile=0.3),
    "climb": dict(yaw=4, lean=-4, head=(-22, 8, 0), armR=(4.6, 3.6, 3.2), armL=(5.0, 0.4, 3.0), poleL=(-0.3, -1, 0.8), poleR=(-0.3, -1, 0.8), curlL=1.0, curlR=1.0,
                  legL=(2.6, 3.0, 0.4), legR=(2.2, 1.2, 0.4), footL=(0.5, 0.87), footR=(0.5, 0.87), root=(0, 0.6), smile=0.3),
}
# wave_1: the same wave with the arm at the other end of its swing.  front_blink: front with the eyes shut in a smile.
POSES["wave_1"] = dict(POSES["wave"], armR=(2.2, 0.9, 6.5))
POSES["front_blink"] = dict(POSES["front"], shut=True, smile=1.0, brow=0.6)
# joy: a jump.  Arms up, mouth open and smiling, a little stretched, feet off the ground.  The character's origin stays where a standing one's is
POSES["joy"] = dict(yaw=74, lean=-3, head=(-9, 6, 5), root=(0.0, 6.6), stretch=1.07, armL=(1.8, 4.6, 4.6), armR=(1.8, 4.6, 4.6), poleL=(-0.2, -0.6, 1.0), poleR=(-0.2, -0.6, 1.0),
                    palmL=(1.0, 0.0, 0.0), palmR=(1.0, 0.0, 0.0), curlL=0.1, curlR=0.1, legL=(1.6, 8.0, 1.8), legR=(0.6, 7.5, 1.8), footL=(0.70, -0.71), footR=(0.55, -0.84),
                    lid=0.70, brow=0.8, squint=0.30, mouth=0.75, smile=1.0)
POSES["climb"].update(reachL=1.2, reachR=1.8)
POSES["fall"].update(scarf_drop=1.0); POSES["fall2"].update(scarf_drop=1.0)        # the open mouth stays above the scarf
def walk_pose(phi):
    """one stride as a function of phase: 0 has the left leg forward, 0.5 the right.  The leg that is coming forward is lifted; arms swing against the legs"""
    c_, s_ = math.cos(2 * math.pi * phi), math.sin(2 * math.pi * phi); liftL = max(0.0, -s_); liftR = max(0.0, s_)
    P = dict(yaw=24, lean=8.5 + 0.8 * math.cos(4 * math.pi * phi), head=(-3, 16, 3.0 * c_), root=(0, 0.2 + 0.55 * s_ * s_),
             legL=(0.3 + 2.9 * c_, 1.05 + 1.75 * liftL, 0.1), legR=(0.3 - 2.9 * c_, 1.05 + 1.75 * liftR, 0.1),
             armL=(1.0 - 3.6 * c_, -4.6 - 1.0 * c_, 1.4), armR=(1.0 + 3.6 * c_, -4.6 + 1.0 * c_, 1.4))
    if liftL > 0.25: P["footL"] = unit((0.97 - 0.10 * liftL, -0.25 - 0.25 * liftL))
    if liftR > 0.25: P["footR"] = unit((0.97 - 0.10 * liftR, -0.25 - 0.25 * liftR))
    return P
def dig_cycle(phi):
    """digging straight down: the paws scoop in turn, the body bobs, and each frame throws its own crumbs"""
    s_ = math.sin(2 * math.pi * phi); c2 = math.cos(4 * math.pi * phi); P = dict(POSES["dig"])
    P.update(lean=34 + 3.0 * c2, head=(34 + 2.0 * c2, 12, 3.0 * s_), root=(-1.0, -0.4 - 0.12 * (1 - c2)), armL=(3.4 + 1.5 * s_, -5.2 + 1.3 * s_, 1.5), armR=(3.4 - 1.5 * s_, -5.2 - 1.3 * s_, 2.0), seed=21 + int(round(phi * 8)))
    return P
def tunnel_cycle(phi):
    """digging straight ahead: braced legs, leaning in, the paws claw forward in turn"""
    s_ = math.sin(2 * math.pi * phi); c2 = math.cos(4 * math.pi * phi)
    return dict(yaw=30, lean=19 + 2.5 * c2, head=(6, 12, 2.5 * s_), root=(0.4, -0.15), armL=(5.3 + 1.3 * s_, -2.3 + 1.5 * s_, 0.6), armR=(5.3 - 1.3 * s_, -2.3 - 1.5 * s_, 1.5), poleL=(-0.2, -0.6, 0.8), poleR=(-0.2, -0.6, 0.8),
                curlL=0.9, curlR=0.9, legL=(2.0, 1.05, 0.4), legR=(-1.6, 1.05, 0.4), lid=0.5, brow=-0.6, smile=0.2, prop="crumbs", seed=31 + int(round(phi * 8)))
BUILD_KEYS = [dict(lean=14, head=(8, 18, 0), armL=(5.2, -2.4, -0.6), armR=(5.2, -2.4, -0.6), root=(0, 0.0), prop="twig"),            # carrying
              dict(lean=23, head=(18, 15, 0), armL=(5.4, -4.0, -0.5), armR=(5.4, -4.0, -0.5), root=(0, -0.15), prop="twig"),        # lowering
              dict(lean=30, head=(26, 12, 0), armL=(5.0, -5.5, -0.2), armR=(5.0, -5.5, -0.2), root=(0, -0.3), prop="twig"),         # setting it down
              dict(lean=9, head=(2, 20, 0), armL=(2.2, -5.4, 1.8), armR=(2.2, -5.4, 1.8), root=(0, 0.0), prop=None)]                # straightening up, hands free
def build_cycle(phi):
    """laying one step: carry the twig, lower it, set it down, straighten up.  Quarter phases are the four keys"""
    k = (phi % 1.0) * 4.0; i = int(k) % 4; f = k - int(k); A, B_ = BUILD_KEYS[i], BUILD_KEYS[(i + 1) % 4]; mix = lambda a, b: tuple(np.asarray(a, float) * (1 - f) + np.asarray(b, float) * f) if isinstance(a, tuple) else a * (1 - f) + b * f
    P = dict(yaw=30, curlL=1.3, curlR=1.3, legL=(1.6, 1.05, 0.2), legR=(-0.9, 1.05, 0.2), prop=A["prop"])
    for key in ("lean", "head", "armL", "armR", "root"): P[key] = mix(A[key], B_[key])
    if P["prop"] is None: P.update(curlL=0.6, curlR=0.6, smile=1.0)
    return P
CYCLES = {"walk": walk_pose, "digc": dig_cycle, "tunnel": tunnel_cycle, "buildc": build_cycle}
# SPECIES=weasel builds the least weasel in its white winter coat on the same skeleton: a long tube of a body, a small flat head no thicker than its neck,
# round ears low on the sides, black bead eyes, short legs, short close fur.  From photographs: it really does stand upright like this to look about.
SPECIES = os.environ.get("SPECIES", "lemming"); WZ = SPECIES == "weasel"; WHITE = np.array([0.975, 0.97, 0.945]); EARPINK = np.array([0.80, 0.60, 0.56])
ORANGE = np.array([0.50, 0.20, 0.045]); RUST = np.array([0.40, 0.125, 0.03]); BUFF = np.array([0.60, 0.37, 0.12]); CREAM = np.array([0.74, 0.58, 0.33])
MUZC = np.array([0.80, 0.72, 0.56]); LIPC = np.array([0.075, 0.035, 0.03]); MOUTHC = np.array([0.62, 0.10, 0.12])
BLACK = np.array([0.020, 0.018, 0.018]); PALE = np.array([0.72, 0.66, 0.52]); SKINC = np.array([0.20, 0.13, 0.11]); PAWC = np.array([0.50, 0.33, 0.28]); CLAWC = np.array([0.52, 0.46, 0.38])

# COAT=<name>: fur colour and pattern only; unset gives the coat above.  cap / mantle / side: how far the black reaches on head, down the back, down the flank;
# mw: how black the mantle is; stripe: spine stripe strength, sw: how much wider it is; bib: white on cheeks, chin and breast
# The nine coats by number (the order of the sheet the owner saw): 1 as now, 2 small cap with no stripe, 3 big black patch, 4 rusty red, 5 golden yellow,
# 6 pale buff with a white bib (2 to 6 are Norway lemmings), 7 collared lemming in winter white, 8 collared lemming in summer, 9 brown lemming.  COAT takes a name or a number
COAT_NAMES = ("asnow", "smallcap", "longcape", "rusty", "golden", "palebib", "winter", "summer", "brown")
COAT = os.environ.get("COAT", "")
if COAT.isdigit(): COAT = dict(enumerate(COAT_NAMES, 1))[int(COAT)]
if COAT == "asnow": COAT = ""
CK = dict(cap=0.0, mantle=0.0, side=0.0, mw=1.0, stripe=0.9, sw=0.0, bib=0.0, hood=0.0, crown=0.0, mid=(0.66, 0.44, 0.17))
COATS = {
    "smallcap": dict(cap=-0.42, crown=0.9, mw=0.0, stripe=0.0),
    "longcape": dict(cap=0.22, mantle=0.40, side=0.65, stripe=1.0, sw=0.45, hood=1.0, bib=0.7),
    "rusty": dict(cap=-0.12, crown=1.0, mantle=-0.06, stripe=0.55, sw=0.15, ORANGE=(0.36, 0.072, 0.016), RUST=(0.23, 0.038, 0.012), BUFF=(0.50, 0.21, 0.05), mid=(0.56, 0.27, 0.08), CREAM=(0.64, 0.40, 0.18)),
    "golden": dict(cap=-0.08, mw=0.0, stripe=1.0, sw=0.35, ORANGE=(0.66, 0.40, 0.055), RUST=(0.52, 0.27, 0.035), BUFF=(0.80, 0.58, 0.13), mid=(0.84, 0.64, 0.19), CREAM=(0.86, 0.71, 0.32)),
    "palebib": dict(cap=0.04, stripe=0.0, bib=1.0, ORANGE=(0.50, 0.29, 0.13), RUST=(0.40, 0.20, 0.09), BUFF=(0.72, 0.56, 0.31), mid=(0.76, 0.63, 0.40), CREAM=(0.82, 0.73, 0.52)),
    "winter": {}, "summer": {}, "brown": {},
}
if COAT:
    for k_, v_ in COATS[COAT].items():
        if k_ in ("ORANGE", "RUST", "BUFF", "CREAM"): globals()[k_] = np.array(v_)
        else: CK[k_] = v_

def other_kind(col, bk, g, un, phi, hF, hU, hL, nz):
    """the three coats that are not the Norway lemming's: repaint body, head, limbs and ears"""
    mix = lambda a, b, t: a + (np.asarray(b, float) - a) * np.clip(t, 0, 1)[:, None]; N = len(g); one = np.ones((N, 1))
    head = g == 1; arm = (g == 3) | (g == 4); leg = (g == 5) | (g == 6); ear = g == 2
    if COAT == "winter":
        c_ = np.array([0.93, 0.93, 0.91]) * one * (0.97 + 0.06 * nz)[:, None]
        return np.where(ear[:, None], np.array([0.72, 0.64, 0.60]), c_), np.zeros(N)
    back = smooth(1.0, 2.0, phi + 0.25 * nz)
    face_low = smooth(-0.05, -0.45, hU + 0.15 * nz)                            # cheeks and chin
    if COAT == "summer":                                                       # grey tinged with buff and reddish brown, dark stripe nose to rump, chestnut collar
        body = mix(mix(np.array([0.56, 0.47, 0.34]) * one, (0.25, 0.215, 0.185), back + 0.5 * nz), (0.30, 0.15, 0.065), back * smooth(0.35, 0.05, un + 0.2 * nz))
        hd = mix(mix(np.array([0.27, 0.235, 0.20]) * one, (0.55, 0.46, 0.33), face_low), (0.33, 0.18, 0.085), smooth(0.55, 0.9, hL) * smooth(0.4, -0.2, hF) * (1 - face_low))
        c_ = np.where(head[:, None], hd, body)
        collar = smooth(0.22, 0.34, un + 0.06 * nz) * smooth(0.95, 0.82, un) * (g == 0) + smooth(-0.36, -0.54, hU + 0.1 * nz) * smooth(0.60, 0.25, hF) * head
        c_ = mix(c_, (0.21, 0.042, 0.010), collar)
        c_ = np.where(arm[:, None] | leg[:, None], mix(np.array([0.30, 0.25, 0.20]) * one, (0.55, 0.48, 0.37), smooth(0.2, 0.8, un * 0 + 0.5 + nz)), c_)
        stripe = np.where(head, smooth(0.29, 0.14, hL + 0.03 * nz) * smooth(-0.15, 0.10, hU), smooth(2.45, 2.85, phi) * (g == 0))
        c_ = mix(c_, (0.045, 0.028, 0.018), 0.92 * stripe)
        return np.where(ear[:, None], np.array([0.16, 0.11, 0.08]), c_), np.zeros(N)
    # brown lemming: brown and grey all year, no black patches
    grey = np.array([0.235, 0.205, 0.175]); brn = np.array([0.215, 0.092, 0.030])
    body = mix(mix(np.array([0.46, 0.37, 0.27]) * one, (0.30, 0.175, 0.080), smooth(0.45, 1.3, phi + 0.3 * nz)), brn, back)
    body = mix(body, grey, back * smooth(0.45, 0.85, un + 0.25 * nz))
    hd = mix(np.array([0.17, 0.085, 0.036]) * one, grey, smooth(0.45, 0.9, hF) + 0.8 * nz); hd = mix(hd, (0.29, 0.20, 0.12), face_low); hd = mix(hd, (0.12, 0.060, 0.024), smooth(0.35, 0.75, hU + 0.5 * smooth(0.2, -0.5, hF)))
    c_ = np.where(head[:, None], hd, body)
    c_ = np.where(arm[:, None], mix(grey * one, (0.33, 0.20, 0.10), 0.5 + 1.5 * nz), c_); c_ = np.where(leg[:, None], np.array([0.30, 0.22, 0.14]), c_)
    return np.where(ear[:, None], np.array([0.12, 0.085, 0.062]), c_), np.zeros(N)

class Lem:
    """one character: signed-distance body built from a pose, plus everything the fur needs to know about each point of it"""
    def __init__(self, cute, pose, origin=(0, 0, 0)):
        c = self.c = float(cute); P = dict(BASE); P.update(pose); self.P = P
        self.hr = hr = 4.3 + 2.3 * c; self.tl = tl = (12.5 - 5.0 * c) * P.get("stretch", 1.0); py = 5.5 - 0.9 * c
        if WZ: self.hr = hr = 2.75 + 1.15 * c; self.tl = tl = 17.5 - 3.0 * c; py = 4.3 - 0.3 * c
        up = np.array([0, 1.0, 0]); psi = math.radians(P["yaw"]); fwd = np.array([math.cos(psi), 0, -math.sin(psi)]); left = np.array([math.sin(psi), 0, math.cos(psi)])
        self.up, self.fwd, self.left = up, fwd, left
        lean = math.radians(P["lean"]); U = up * math.cos(lean) + fwd * math.sin(lean); F = fwd * math.cos(lean) - up * math.sin(lean); L = left.copy()
        rl = math.radians(P["roll"]); U, L = rot_axis(U, F, rl), rot_axis(L, F, rl)
        self.root = root = np.asarray(origin, float) + fwd * P["root"][0] + up * P["root"][1]
        self.P0 = P0 = root + up * py; self.TF = TF = np.stack([F, U, L]); self.N = N = P0 + U * tl
        hp, hy, hro = [math.radians(v) for v in P["head"]]; ph = psi + hy
        Fh0 = np.array([math.cos(ph), 0, -math.sin(ph)]); Lh = np.array([math.sin(ph), 0, math.cos(ph)])
        Fh = Fh0 * math.cos(hp) - up * math.sin(hp); Uh = up * math.cos(hp) + Fh0 * math.sin(hp); Uh, Lh = rot_axis(Uh, Fh, hro), rot_axis(Lh, Fh, hro)
        self.HF = HF = np.stack([Fh, Uh, Lh]); self.Ch = Ch = N + Uh * ((0.50 if WZ else 0.66) * hr) + Fh * ((0.34 if WZ else 0.14) * hr)
        tw = lambda f_, u_, l_: P0 + F * f_ + U * u_ + L * l_
        hw = lambda f_, u_, l_: Ch + (Fh * f_ + Uh * u_ + Lh * l_) * hr
        self.tw, self.hw = tw, hw
        parts = []                                                             # (group, distance function, blend radius)
        self.rf = rf = 5.2 + 0.5 * c; rlat = 5.5 + 0.6 * c; cu = (-3.6 + 0.75 * tl) / 2; ru = (0.75 * tl + 3.6) / 2
        if WZ:                                                                 # a tube: hips, a long even barrel, and a neck as thick as the head
            self.rf = rf = 2.75 + 0.55 * c; rlat = 2.85 + 0.55 * c; rn = 0.80 * hr
            parts.append((0, lambda p: cap(p, tw(0.2, -1.0, 0), tw(0.45, 0.52 * tl, 0), rlat * 1.04, rlat * 0.98), 0.0))
            parts.append((0, lambda p: cap(p, tw(0.45, 0.52 * tl, 0), tw(0.15, tl + 0.25 * hr, 0), rlat * 0.98, rn), 1.4))
            for s in (1, -1): parts.append((0, lambda p, s=s: ellR(p, tw(0.3, -0.5, 1.75 * s), TF, (2.5, 2.4, 1.7)), 1.2))
            parts.append((7, lambda p: cap(p, tw(-rf + 0.6, -0.9, 0), tw(-rf - 4.4, -3.3, 0), 0.78, 0.42), 0.7))
        else:
            parts.append((0, lambda p: ellR(p, tw(0.6, cu, 0), TF, (rf, ru, rlat)), 0.0))
            parts.append((0, lambda p: ellR(p, tw(0.3, 0.80 * tl, 0), TF, (4.2, 0.30 * tl + 1.6, 4.7)), 2.0))
            for s in (1, -1): parts.append((0, lambda p, s=s: ellR(p, tw(0.5, -0.9, 3.3 * s), TF, (3.9, 3.2, 2.7)), 1.5))
            parts.append((7, lambda p: cap(p, tw(-rf + 1.0, -1.4, 0), tw(-rf - 1.3, -2.1, 0), 1.0, 0.6), 0.8))
        nh = len(parts)
        if WZ:                                                                 # long, low and narrow, with only a hint of cheek
            parts.append((1, lambda p: ellR(p, Ch, HF, (1.20 * hr, 0.86 * hr, 0.96 * hr)), 1.2))
            for s in (1, -1): parts.append((1, lambda p, s=s: ellR(p, hw(0.38, -0.30, 0.50 * s), HF, (0.46 * hr, 0.38 * hr, 0.40 * hr)), 0.22 * hr))
        else:
            parts.append((1, lambda p: ellR(p, Ch, HF, (1.02 * hr, hr, 1.13 * hr)), 2.4))
            for s in (1, -1): parts.append((1, lambda p, s=s: ellR(p, hw(0.30, -0.38, 0.62 * s), HF, (0.58 * hr, 0.50 * hr, 0.50 * hr)), 0.25 * hr))
        self.ml = ml = (1.25 - 0.55 * c) if WZ else (2.3 - 1.3 * c)
        parts.append((1, lambda p: ellR(p, hw(0.67, -0.28, 0), HF, (ml + 0.35 * hr, 0.33 * hr, 0.42 * hr)), 0.22 * hr))
        self.op = op = float(P["mouth"]); self.smile = sm_ = float(P["smile"]); self.mf = mf = 1.02 + ml / hr; self.lipU = lipU = -0.555     # muzzle front and lip line, in head radii
        for s in (1, -1): parts.append((1, lambda p, s=s: ellR(p, hw(mf - 0.235, -0.345, 0.165 * s), HF, (0.275 * hr, 0.215 * hr, 0.24 * hr)), 0.09 * hr))        # whisker pads
        parts.append((1, lambda p: ellR(p, hw(0.64 + 0.09 * op, -0.61 - 0.20 * op, 0), HF, (0.40 * hr, 0.22 * hr, (0.34 + 0.03 * op) * hr)), 0.16 * hr))            # lower jaw
        self.nose = hw(0.67, -0.20 + 0.015 * c, 0) + Fh * (ml + 0.35 * hr - (0.12 - 0.040 * c) * hr)
        head_parts = parts[nh:]
        def head_sdf(p):
            d = None
            for g, f, k in head_parts: d = f(p) if d is None else smin(d, f(p), k)
            return d
        def snap(pt):
            for _ in range(4):
                e_ = 0.03; dd = head_sdf(pt[None])[0]; gr_ = np.array([head_sdf((pt + np.eye(3)[i] * e_)[None])[0] - head_sdf((pt - np.eye(3)[i] * e_)[None])[0] for i in range(3)])
                pt = pt - unit(gr_) * dd
            return pt
        self.cuts = []; self.msegs = []; self.cavf = None; self.wl = wl = 0.12 + 0.13 * op + 0.07 * sm_; self.cdep = cdep = 0.05 + 0.30 * op
        g0 = 0.042 * hr; cen = snap(hw(mf + 0.05, lipU + 0.025, 0)); self.mcen = cen
        self.msegs.append((snap(self.nose - Uh * 0.10 * hr), cen, 0.022 * hr))                                   # the line from nose to lip
        for s in (1, -1):
            if op < 0.12:                                                      # closed: a line under each pad that lifts (or drops) at the corner
                pts_ = [cen, snap(hw(mf - 0.03, lipU - 0.030, 0.13 * s)), snap(hw(mf - 0.14, lipU - 0.012 + 0.03 * sm_, 0.27 * s)), snap(hw(mf - 0.30, lipU + 0.02 + 0.105 * sm_, 0.40 * s))]
            else:                                                              # open: the corners of the mouth carry on into the cheek
                pts_ = [snap(hw(mf - 0.20, lipU - 0.005, (wl - 0.03) * s)), snap(hw(mf - 0.30, lipU + 0.02 + 0.07 * sm_, (wl + 0.10) * s))]
            for a_, b_ in zip(pts_[:-1], pts_[1:]): self.msegs.append((a_, b_, g0))
        self.cuts.append((lambda p: np.min([cap(p, a_, b_, r_, r_) for a_, b_, r_ in self.msegs], axis=0), 0.012 * hr))
        if op >= 0.12:                                                         # the hollow of an open mouth: the lower half of an egg, flat along the lip
            cc_ = hw(mf - 0.30, lipU, 0)
            self.cavf = lambda p: np.maximum(ellR(p, cc_, HF, (0.37 * hr, cdep * hr, wl * hr)), (p - cc_) @ Uh)
            self.cuts.append((self.cavf, 0.02 * hr))
        self.re = re = ((0.150 + 0.095 * c) * hr * (1 + 0.12 * c)) if WZ else ((0.165 + 0.115 * c) * hr * (1 + 0.20 * c)); self.eyes = []; x_ = max(c - 1.0, 0.0); c1 = min(c, 1.0); dep = 0.42 + 0.18 * c1 - 0.10 * x_          # set deeper on the stylised versions, so they sit in the face and do not bulge
        if x_ > 0: self.re = re = hr * (0.336 + 0.085 * x_); P['lid'] = P['lid'] + 0.30 * x_; P['squint'] = P['squint'] - 0.18 * x_      # past 1.0: bigger, wider-open eyes
        for s in (1, -1):
            e = unit(Fh * 0.80 + Uh * ((0.22 - 0.10 * c) if WZ else (0.06 - 0.10 * c)) + Lh * s * (0.56 if WZ else (0.50 - 0.04 * c))); lo, hi = 0.3 * hr, 2.2 * hr
            for _ in range(30):
                mid = 0.5 * (lo + hi)
                if head_sdf((Ch + e * mid)[None])[0] < 0: lo = mid
                else: hi = mid
            self.eyes.append((Ch + e * (lo - dep * re), s)); self.eyen = getattr(self, 'eyen', []) + [e]
        self.er = er = ((0.27 + 0.07 * c) if WZ else (0.20 + 0.17 * c)) * hr; self.earc = []
        for s in (1, -1):
            ne = unit(Lh * s * 0.75 + Fh * 0.55 + Uh * 0.25); a1 = unit(Uh - ne * (Uh @ ne)); a2 = np.cross(ne, a1); ec_ = hw(-0.10, 0.80, 0.76 * s)
            if WZ: ne = unit(Lh * s * 0.50 + Fh * 0.85 + Uh * 0.10); a1 = unit(Uh - ne * (Uh @ ne)); a2 = np.cross(ne, a1); ec_ = hw(-0.36, 0.50, 0.80 * s)        # round, low, on the side of the head
            self.earc.append(ec_)
            parts.append((2, lambda p, A=np.stack([ne, a1, a2]), ec_=ec_: ellR(p, ec_, A, (0.085 * hr, er, er * 0.92)), 0.12 * hr))
        self.lids = []; self.shut = shut = bool(P.get("shut")); self.lash = []
        for (ec, s) in self.eyes:                                              # lids: a furred hood over the top of each eye, and a lower lid that a smile pushes up
            nl = unit(Uh - Fh * 0.25 + Lh * s * 0.22 * P["brow"]); n2 = unit(Uh - Fh * 0.45 - Lh * s * 0.10); h2 = -(1.00 - 0.60 * P["squint"]) * re; self.lids.append((nl, P["lid"] * re, n2, h2))
            if shut: parts.append((1, lambda p, ec=ec: np.linalg.norm(p - ec, axis=1) - 1.07 * re, 0.30 * re)); continue      # closed: one furred dome over the whole eye
            parts.append((1, lambda p, ec=ec, nl=nl: np.maximum(np.linalg.norm(p - ec, axis=1) - 1.13 * re, -((p - ec) @ nl - P["lid"] * re)), 0.16 * re))
            parts.append((1, lambda p, ec=ec, n2=n2, h2=h2: np.maximum(np.linalg.norm(p - ec, axis=1) - 1.12 * re, (p - ec) @ n2 - h2), 0.12 * re))
        self.arm = {}; self.leg = {}; self.lr = (2.0 + 0.25 * c, 1.5 + 0.30 * c, 1.05 + 0.30 * c); self.al = (3.3 + 0.40 * c, 3.1 + 0.20 * c); self.hs = 1.0 + 0.27 * c; self.ar = (1.45 + 0.17 * c, 1.15 + 0.17 * c, 0.85 + 0.20 * c)
        shx, hipx, legl = (4.2 + 0.9 * c), 3.2, 2.9
        x_ = max(c - 1.0, 0.0); self.al = (self.al[0] * (1 - 0.25 * x_), self.al[1] * (1 - 0.25 * x_)); legl = 2.9 * (1 - 0.30 * x_)      # past 1.0: shorter limbs
        if WZ: self.lr = (1.5 + 0.15 * c, 1.1 + 0.15 * c, 0.78 + 0.17 * c); self.al = (2.5 + 0.25 * c, 2.4 + 0.2 * c); self.hs = 0.66 + 0.22 * c; self.ar = (1.02 + 0.12 * c, 0.84 + 0.12 * c, 0.62 + 0.14 * c); shx, hipx, legl = rlat - 0.25, 1.9, 2.35
        for s, key in ((1, "L"), (-1, "R")):
            S = tw(0.6, ((0.80 if WZ else 0.86) - 0.05 * c) * tl, shx * s); t = P["arm" + key]; pl = P["pole" + key]
            rc_ = 1.0 + P.get("reach" + key, P.get("reach", 0.0)) * max(c - 1.0, 0.0)          # poses where the rounder head would hide the hands reach further past 1.0
            E, W = ik2(S, S + (F * t[0] + U * t[1] + L * (t[2] * s)) * rc_, self.al[0] * rc_, self.al[1] * rc_, F * pl[0] + U * pl[1] + L * s * pl[2])
            self.arm[key] = (S, E, W, s); g = 3 if s > 0 else 4; ar = self.ar
            parts.append((g, lambda p, S=S, E=E: cap(p, S, E, ar[0], ar[1]), 1.1)); parts.append((g, lambda p, E=E, W=W: cap(p, E, W, ar[1], ar[2]), 0.6))
            H = tw(0.3, 0.3, hipx * s); t = P["leg" + key]; gp = np.asarray(origin, float) + fwd * P["root"][0] + left * s * hipx
            Kn, A = ik2(H, gp + fwd * t[0] + up * t[1] + left * s * t[2], legl, legl, F)
            self.leg[key] = (H, Kn, A, s); g = 5 if s > 0 else 6
            lr = self.lr; parts.append((g, lambda p, H=H, Kn=Kn: cap(p, H, Kn, lr[0], lr[1]), 1.2)); parts.append((g, lambda p, Kn=Kn, A=A: cap(p, Kn, A, lr[1], lr[2]), 0.8))
        self.parts = parts
        if shut:                                                               # the closed, smiling eye: an arch of lashes lying on the dome
            for (ec, s), en in zip(self.eyes, self.eyen):
                d0 = unit(en * 0.6 + Fh * 0.4); up_ = unit(Uh - d0 * (Uh @ d0)); sd_ = np.cross(up_, d0); line = []
                for u_ in np.linspace(-1.0, 1.0, 17):
                    d_ = unit(d0 + sd_ * u_ * 0.80 + up_ * (-0.16 + 0.42 * (1 - u_ * u_))); lo, hi = 0.6 * re, 3.0 * re
                    for _ in range(24):
                        mid = 0.5 * (lo + hi)
                        if self.sdf((ec + d_ * mid)[None], cut=False)[0] < 0: lo = mid
                        else: hi = mid
                    line.append(ec + d_ * (lo + 0.03 * re))
                self.lash.append(np.array(line))
        pts = [Ch + d_ * hr * 1.6 for d_ in (Fh, -Fh, Uh, -Uh, Lh, -Lh)] + [P0 + d_ * 8.5 for d_ in (F, -F, L, -L, -U)] + [v[2] for v in self.arm.values()] + [v[2] for v in self.leg.values()]
        pts = np.array(pts); self.lo = pts.min(0) - 2.6; self.hi = pts.max(0) + 2.6

    def sdf(self, p, groups=False, cut=True):
        d = None; best = None; gi = None
        for g, f, k in self.parts:
            di = f(p)
            if d is None: d = di; best = di.copy(); gi = np.full(len(p), g)
            else:
                d = smin(d, di, k)
                if groups: m = di < best; best = np.where(m, di, best); gi = np.where(m, g, gi)
        if cut:
            for f, k in self.cuts: d = -smin(-d, f(p), k)
        return (d, gi) if groups else d
    def grad(self, p, e=0.04):
        g = np.stack([self.sdf(p + np.eye(3)[i] * e) - self.sdf(p - np.eye(3)[i] * e) for i in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)

    # ---- hands and feet, meshed finely
    def hand(self, key):
        S, E, W, s = self.arm[key]; F, U, L = self.TF; a = unit(W - E); pm = self.P["palm" + key]
        n = (F * pm[0] + U * pm[1] + L * s * pm[2]) if pm is not None else (-F * 0.8 + U * 0.25 - L * s * 0.5)
        n = unit(n - a * (n @ a)); sd = np.cross(a, n); curl = self.P["curl" + key]; cl = 0.80 - 0.45 * self.c; A = np.stack([a, n, sd]); fing = []; hs = self.hs
        nf = 3 if self.c > 0.6 else 4; sp = (0.60 if nf == 3 else 0.44) * hs; fr = (0.27 if nf == 3 else 0.19) * hs; wr = self.ar[2]
        for i in range(nf):
            o = i - (nf - 1) / 2; b0 = W + a * 1.45 * hs + sd * o * sp; dr = unit(a * math.cos(curl) + n * math.sin(curl) + sd * o * 0.16); ln = (1.0 - 0.13 * abs(o)) * hs; tip = b0 + dr * ln
            fing.append((b0, tip, tip + unit(dr + n * 0.35) * cl, fr))
        if nf == 3:                                                            # a short thumb on the inner side
            b0 = W + a * 0.62 * hs + sd * s * 0.74 * hs + n * 0.10 * hs; dr = unit(a * 0.62 + sd * s * 0.70 + n * (0.15 + 0.5 * min(curl, 1.0))); tip = b0 + dr * 0.72 * hs
            fing.append((b0, tip, tip + unit(dr + n * 0.35) * cl * 0.8, fr * 1.05))
        def f(p):
            d = ellR(p, W + a * 0.8 * hs, A, (0.98 * hs, 0.50 * hs, 0.86 * hs)); d = smin(d, cap(p, W - a * 0.6, W + a * 0.3 * hs, wr * 0.96, 0.78 * hs), 0.3 * hs); dc = np.full(len(p), 9.0)
            for b0, tip, ct, r_ in fing: d = smin(d, cap(p, b0 - unit(tip - b0) * 0.3 * hs, tip, r_, r_ * 0.86), 0.09 * hs); dc = np.minimum(dc, cap(p, tip, ct, 0.11, 0.02))
            return np.minimum(d, dc), dc
        pts = np.array([W - a * 1.0, W + a * 2.2 * hs] + [t_[1] for t_ in fing] + [t_[2] for t_ in fing]); return f, pts.min(0) - 1.3 * hs, pts.max(0) + 1.3 * hs, n
    def foot(self, key):
        H, Kn, A, s = self.leg[key]; fd = self.P["foot" + key]; fl = (3.9 - 0.3 * self.c) if WZ else (5.6 - 0.6 * self.c)
        if fd is None: d0 = unit(self.fwd * math.cos(0.26) + self.left * s * math.sin(0.26)); nrm = self.up; base = np.array([A[0], 0.72, A[2]])
        else: d0 = unit(self.fwd * fd[0] + self.up * fd[1]); nrm = unit(np.cross(np.cross(d0, self.up), d0)); base = A - nrm * 0.35
        sd = np.cross(d0, nrm); cen = base + d0 * (fl / 2 - 1.3); Am = np.stack([d0, nrm, sd]); toes = []
        for i in range(4):
            o = i - 1.5; b0 = cen + d0 * (fl / 2 - 0.5) + sd * o * 0.46 - nrm * 0.12; dr = unit(d0 + sd * o * 0.16); tip = b0 + dr * (1.15 - 0.12 * abs(o)); toes.append((b0, tip, tip + unit(dr - nrm * 0.25) * (0.7 - 0.3 * self.c)))
        def f(p):
            d = ellR(p, cen, Am, (fl / 2 + 0.2, 0.74, 1.12)); d = smin(d, cap(p, A, base, self.lr[2], self.lr[2] * 0.9), 0.5); dc = np.full(len(p), 9.0)
            for b0, tip, ct in toes: d = smin(d, cap(p, b0 - d0 * 0.4, tip, 0.31, 0.24), 0.15); dc = np.minimum(dc, cap(p, tip, ct, 0.12, 0.03))
            return np.minimum(d, dc), dc
        pts = np.array([A, base, cen + d0 * fl * 0.5, cen - d0 * fl * 0.5] + [t_[2] for t_ in toes]); return f, pts.min(0) - 1.4, pts.max(0) + 1.4, nrm

    # ---- what the coat is like at each point: colour, how long, which way it lies
    def coat(self, p, n):
        c = self.c; hr, tl = self.hr, self.tl; d, g = self.sdf(p, True); N = len(p)
        nz = 0.5 * vnoise3(p * 0.55) + 0.25 * vnoise3(p * 1.3 + 7.0)
        q = (p - self.P0) @ self.TF.T; un = q[:, 1] / tl; phi = np.arctan2(np.abs(q[:, 2]), q[:, 0])                 # 0 at the belly line, pi at the spine
        h = (p - self.Ch) @ self.HF.T / hr; hn = h / np.maximum(np.linalg.norm(h, axis=1, keepdims=True), 1e-9); hF, hU, hL = hn[:, 0], hn[:, 1], np.abs(hn[:, 2])
        # body: cream front, buff sides, tawny back going rust at the rump, black mantle over the shoulders with a stripe down the spine
        back = smooth(1.10, 1.85, phi + 0.25 * nz); side = smooth(0.45, 1.05, phi + 0.25 * nz)
        belly = CREAM + (np.array(CK["mid"]) - CREAM) * smooth(0.95, 0.55, un + 0.08 * nz)[:, None]
        ct = belly + (BUFF - belly) * side[:, None]; ct = ct + (ORANGE - ct) * back[:, None]; ct = ct + (RUST - ct) * (back * smooth(0.45, 0.05, un))[:, None]
        lim = 2.05 - CK["side"] - 1.0 * smooth(0.60, 0.95, un); bkt = np.maximum(CK["mw"] * smooth(lim - 0.25, lim + 0.2, phi + 0.2 * nz) * smooth(0.48 - CK["mantle"], 0.62 - CK["mantle"], un + 0.10 * nz), CK["stripe"] * smooth(2.72 - CK["sw"], 3.0 - CK["sw"], phi) * smooth(0.20, 0.38, un))
        # head: cream face and cheeks, a black blaze from the nose that widens into a cap and runs down the nape, buff round the ears
        capn = smooth(0.30, 0.52, hU + 1.25 * smooth(0.30, -0.55, hF) * smooth(1.0, 0.55, hL) + 0.10 * nz + CK["cap"]); blaze = smooth(0.19, 0.11, hL + 0.03 * nz) * smooth(-0.24 + 0.10 * c, -0.10 + 0.08 * c, hU) * smooth(0.0, 0.2, hF)
        bkh = np.maximum(capn, blaze); earp = np.zeros(N)
        for ec_ in self.earc: earp = np.maximum(earp, np.exp(-(np.linalg.norm(p - ec_, axis=1) / (1.5 * self.er)) ** 2))
        bkh = bkh * (1 - smooth(0.30, 0.65, earp)); chh = CREAM + (BUFF - CREAM) * np.maximum(smooth(0.45, 0.85, hL) * smooth(0.75, 0.15, hF), smooth(0.25, 0.6, earp))[:, None]
        col = np.where((g == 1)[:, None], chh, ct); bk = np.where(g == 1, bkh, bkt)
        col = np.where((g == 2)[:, None], np.array([0.10, 0.07, 0.055]), col); bk = np.where(g == 2, 0.0, bk)
        if WZ: col = WHITE[None, :] * (0.965 + 0.07 * nz)[:, None]; col = np.where((g == 2)[:, None], EARPINK, col); bk = np.zeros(N)
        T = (2.15 + 0.5 * back - 0.15 * (1 - side)) * (1 + 0.2 * c) * smooth(-0.1, 0.25, un + 0.3 + (0.6 if self.P["root"][1] > 0.8 else 0.0))                         # fur length; the underside keeps its fur when it is in the air and can be seen
        Th = 1.5 * (1 + 0.15 * c) + 0.8 * smooth(0.0, -0.4, hn[:, 1]) * smooth(0.25, 0.6, hL); Th = np.where(smooth(0.72, 0.9, hF) * smooth(0.15, -0.1, hn[:, 1]) > 0.5, 0.45, Th)
        dn = np.linalg.norm(p - self.nose, axis=1); Th = np.minimum(Th, 0.10 + 0.55 * np.maximum(dn - 0.14 * hr, 0) / (0.2 * hr) * 0.6 + 0.3 * smooth(0.14 * hr, 0.5 * hr, dn) * 3.0)
        T = np.where(g == 1, Th, T); T = np.where(g == 2, 0.45, T); T = np.where(g == 7, 1.0, T)
        comb = np.tile(-self.TF[1], (N, 1)); comb = np.where((g == 1)[:, None], (p - self.nose) / np.maximum(dn, 1e-6)[:, None] - self.HF[1] * 0.35, comb)
        for (S, E, W, s), gi in ((self.arm["L"], 3), (self.arm["R"], 4)):
            m = g == gi; ax = W - S; t = np.clip(((p - S) @ ax) / (ax @ ax), 0, 1); T = np.where(m, (1.7 - 0.45 * c) - (1.1 - 0.50 * c) * smooth(0.30, 1.0, t), T)
            ca = BUFF + (ORANGE - BUFF) * (0.55 + 0.30 * c); cw = PALE + (BUFF - PALE) * 0.55 * c
            col = np.where(m[:, None], ca + (cw - ca) * smooth(0.50, 0.98, t)[:, None], col); bk = np.where(m, bk * smooth(0.25, 0.0, t), bk)
            da = np.minimum(cap(p, S, E, self.ar[0], self.ar[1]), cap(p, E, W, self.ar[1], self.ar[2])); T = np.where((g == 0), T * (0.50 + 0.50 * smooth(0.15, 2.4, da)), T)     # body fur lies shorter where an arm rests on it
            comb = np.where(m[:, None], np.where((t < 0.5)[:, None], unit(E - S), unit(W - E)), comb)
        for (H, Kn, A, s), gi in ((self.leg["L"], 5), (self.leg["R"], 6)):
            m = g == gi; ax = A - H; t = np.clip(((p - H) @ ax) / (ax @ ax), 0, 1); T = np.where(m, 2.0 - (1.4 - 0.55 * c) * smooth(0.5, 1.0, t), T)
            lc_ = PALE + (BUFF - PALE) * 0.5 * c; col = np.where(m[:, None], col + (lc_ - col) * smooth(0.55, 0.95, t)[:, None], col); bk = np.where(m, 0.0, bk); comb = np.where(m[:, None], unit(A - Kn), comb)
        for (S, E, W, s) in self.arm.values(): hc_ = W + unit(W - E) * 1.1 * self.hs; T = np.minimum(T, 0.25 + 1.2 * np.maximum(np.linalg.norm(p - hc_, axis=1) - 1.0 * self.hs, 0) / 2.0)
        if WZ: col = np.where(((g >= 3) & (g <= 7))[:, None], WHITE[None, :] * (0.965 + 0.07 * nz)[:, None], col); T = T * 0.34                   # limbs and tail white too; the winter coat is dense but short and lies close
        rim = np.zeros(N); re = self.re
        for (ec, s), (nl, hu, n2, h2) in zip(self.eyes, self.lids):
            q = p - ec; de = np.linalg.norm(q, axis=1) / re; T = np.minimum(T, 0.16 + 1.3 * np.maximum(de - 1.08, 0)); old = smooth(1.42, 1.12, de)
            lash = smooth(1.34, 1.18, de) * np.maximum(smooth(0.26 * re, 0.05 * re, np.abs(q @ nl - hu)), 0.40 * smooth(0.12 * re, 0.02 * re, np.abs(q @ n2 - h2)))
            if self.shut: T = np.where(de < 1.5, np.minimum(T, 0.30 + 0.8 * np.maximum(de - 1.15, 0)), T); continue
            rim = np.maximum(rim, old * (1 - min(c, 1.0)) + min(c, 1.0) * np.maximum(lash, 0.22 * smooth(1.50, 1.15, de)))
            T = np.where(de < 1.02, 0.0, T)
            if c > 1.0: T = np.where((de >= 1.03) & (de < 1.45) & (g == 1), np.maximum(T, 0.34), T)      # the big eyes' lids keep a fine down, or they look bare close up
        for ln_ in self.lash:
            dl_ = np.min([cap(p, a_, b_, 0.0, 0.0) for a_, b_ in zip(ln_[:-1], ln_[1:])], axis=0) / re
            T = np.where(dl_ < 0.17, 0.0, np.where(dl_ < 0.40, np.minimum(T, 0.16), T)); rim = np.maximum(rim, smooth(0.20, 0.09, dl_))
        if CK["bib"] > 0:
            bib = CK["bib"] * np.where(g == 1, smooth(0.02, -0.28, hU + 0.12 * nz) * smooth(-0.35, 0.15, hF), smooth(1.50, 0.85, phi + 0.3 * nz) * smooth(0.25, 0.50, un) * (g == 0))
            col = col + (np.array([0.88, 0.85, 0.76]) - col) * bib[:, None]; bk = bk * (1 - bib)
        if CK["crown"] > 0: col = col + (RUST - col) * (CK["crown"] * (g == 1) * smooth(0.20, 0.55, hU + 0.6 * smooth(0.1, -0.5, hF) + 0.12 * nz))[:, None]      # reddish brown between the ears and down the nape
        if CK["hood"] > 0: bk = np.maximum(bk, CK["hood"] * (g == 1) * smooth(0.50, 0.15, hF + 0.12 * nz) * smooth(-0.62, -0.30, hU) * (1 - smooth(0.30, 0.65, earp)))      # black over the back of the head and neck
        if COAT in ("winter", "summer", "brown"): col, bk = other_kind(col, bk, g, un, phi, hF, hU, hL, nz)
        bk = smooth(0.40, 0.62, bk + 0.24 * nz); col = col + (BLACK - col) * bk[:, None]; col = col + (np.array([0.05, 0.032, 0.025]) - col) * (0.85 * rim)[:, None]
        # muzzle: paler and close-cropped, so the mouth can be seen; the mouth itself is a real crease, dark inside, and a hollow when open
        hd = g == 1; dmz = np.linalg.norm(p - self.mcen, axis=1) / hr; mz = smooth(0.58, 0.20, dmz) * smooth(-0.17, -0.30, hU)
        col = np.where(hd[:, None], col + ((WHITE * np.array([1.0, 0.97, 0.95]) if WZ else MUZC) - col) * (0.75 * mz)[:, None], col)
        dms = [cap(p, a_, b_, r_, r_) for a_, b_, r_ in self.msegs]; dm = np.min(dms, axis=0); line = np.maximum(0.62 * smooth(0.020 * hr, -0.004 * hr, dms[0]), smooth(0.030 * hr, -0.004 * hr, np.min(dms[1:], axis=0)))
        T = np.where(hd, np.minimum(T, 0.20 + 0.50 * np.maximum(dm, 0) + 1.6 * smooth(0.25, 0.60, dmz)), T); T = np.where(dm < 0.012 * hr, 0.0, T)
        col = col + (LIPC - col) * (0.94 * line)[:, None]; bk = bk * (1 - line)
        if self.cavf is not None:
            cv = self.cavf(p); d0 = self.sdf(p, cut=False); inner = smooth(-0.010 * hr, -0.045 * hr, d0) * smooth(0.028 * hr, 0.008 * hr, cv); rimm = smooth(0.045 * hr, 0.012 * hr, cv) * (1 - inner)
            col = col + (LIPC - col) * (0.94 * rimm)[:, None]; col = col + (MOUTHC - col) * inner[:, None]; bk = bk * (1 - np.maximum(inner, rimm))
            T = np.where(cv < 0.02 * hr, 0.0, np.minimum(T, 0.20 + 0.50 * np.maximum(cv, 0) + 1.6 * smooth(0.25, 0.60, dmz)))
        comb = comb + np.asarray(self.P["wind"], float) * 1.0; comb = comb / np.maximum(np.linalg.norm(comb, axis=1, keepdims=True), 1e-9)
        return col, bk, T, comb, g

def mc(fn, lo, hi, h):
    xs = np.arange(lo[0], hi[0], h); ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h); vol = np.empty((len(xs), len(ys), len(zs)), np.float32)
    Y, Z = np.meshgrid(ys, zs, indexing='ij'); yz = np.stack([Y.ravel(), Z.ravel()], 1)
    for i, x in enumerate(xs): vol[i] = fn(np.concatenate([np.full((len(yz), 1), x), yz], 1)).reshape(len(ys), len(zs))
    V, F, _, _ = measure.marching_cubes(vol, 0.0, spacing=(h, h, h)); return V + np.array([xs[0], ys[0], zs[0]]), F

# ================================================================= Blender helpers
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def B(p): p = np.asarray(p, float); return np.stack([p[..., 0], p[..., 2], p[..., 1]], -1)       # body space (y up) -> Blender (z up)
def setin(node, names, val):
    for nm in names:
        if nm in node.inputs: node.inputs[nm].default_value = val; return True
    return False
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links
def mesh_np(name, Vb, Fb, mat=None, colors=None, flip=False):
    Fb = np.asarray(Fb); nf, kk = Fb.shape
    if flip: Fb = Fb[:, ::-1]
    me = bpy.data.meshes.new(name); me.vertices.add(len(Vb)); me.vertices.foreach_set("co", np.asarray(Vb, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(Fb, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    me.update(calc_edges=True); me.validate(); me.shade_smooth()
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
_MATS = {}
def hair_mat(name, rough=0.34, radial=0.60, color=None):
    if name in _MATS: return _MATS[name]
    m, nodes, links = new_mat(name)
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]; hb = nodes.new("ShaderNodeBsdfHairPrincipled"); hb.parametrization = 'COLOR'
    if color is None:
        at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "fcol"; links.new(at.outputs["Color"], hb.inputs["Color"])
    else: setin(hb, ["Color"], color)
    setin(hb, ["Roughness"], rough); setin(hb, ["Radial Roughness"], radial); setin(hb, ["Coat"], 0.05); setin(hb, ["Random Roughness"], 0.25)
    links.new(hb.outputs[0], outn.inputs["Surface"]); _MATS[name] = m; return m
def vc_mat(name, rough=0.6, sss=0.3):
    if name in _MATS: return _MATS[name]
    m, nodes, links = new_mat(name); bs = nodes["Principled BSDF"]; at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "vc"
    links.new(at.outputs["Color"], bs.inputs["Base Color"]); setin(bs, ["Roughness"], rough); setin(bs, ["Subsurface Weight", "Subsurface"], sss); _MATS[name] = m; return m
def eye_angles(c): return (math.radians(66.0 + 6.0 * c), math.radians(38.0 + 4.0 * c)) if WZ else (math.radians(54.0 + 9.0 * c), math.radians(30.0 + 5.0 * c))          # where the iris and the pupil end, as angles from the line of sight
def eye_shell(name, re, c, mat, cornea):
    """the eyeball, with the iris pushed back into it as a shallow bowl so that light gathers in the half away from the lamp; or the clear cornea that domes over it.  Its own z axis is the line of sight"""
    ai, ap = eye_angles(c); nr, ns = 72, 72; al = np.linspace(0.0, math.pi, nr + 1); ph = np.linspace(0.0, 2 * math.pi, ns, endpoint=False)
    if cornea: r = re * (1.016 + (0.030 + 0.030 * c) * smooth(ai * 1.30, 0.0, al))
    else: r = re * (1.0 - (0.06 + 0.17 * c) * smooth(ai * 1.03, ai * 0.34, al))
    A, Pp = np.meshgrid(al, ph, indexing='ij'); Rr = r[:, None]; V = np.stack([Rr * np.sin(A) * np.cos(Pp), Rr * np.sin(A) * np.sin(Pp), Rr * np.cos(A)], -1).reshape(-1, 3)
    ii, jj = np.meshgrid(np.arange(nr), np.arange(ns), indexing='ij'); j2 = (jj + 1) % ns; Fq = np.stack([(ii * ns + jj).ravel(), ((ii + 1) * ns + jj).ravel(), ((ii + 1) * ns + j2).ravel(), (ii * ns + j2).ravel()], 1)
    return mesh_np(name, V, Fq, mat)
def eye_mat(name, c):
    """the ball: off-white, a soft dark ring where the iris begins, a warm brown iris with fine spokes that is darkest at its rim and round the pupil, a black pupil"""
    m, nodes, links = new_mat(name); b = nodes["Principled BSDF"]; tc = nodes.new("ShaderNodeTexCoord"); nr = nodes.new("ShaderNodeVectorMath"); nr.operation = 'NORMALIZE'
    sep = nodes.new("ShaderNodeSeparateXYZ"); ramp = nodes.new("ShaderNodeValToRGB"); links.new(tc.outputs["Object"], nr.inputs[0]); links.new(nr.outputs[0], sep.inputs[0])
    mp = nodes.new("ShaderNodeMath"); mp.operation = 'MULTIPLY_ADD'; mp.inputs[1].default_value = 0.5; mp.inputs[2].default_value = 0.5; links.new(sep.outputs["Z"], mp.inputs[0]); links.new(mp.outputs[0], ramp.inputs["Fac"])
    ai, ap = eye_angles(c); po = 0.5 + 0.5 * math.cos(ai); pp = 0.5 + 0.5 * math.cos(ap)
    if WZ: c = 0.42 * c
    rim_c = (0.020 + 0.022 * c, 0.012 + 0.008 * c, 0.008 + 0.001 * c); mid_c = (0.035 + 0.245 * c, 0.020 + 0.112 * c, 0.012 + 0.022 * c); in_c = (0.030 + 0.105 * c, 0.016 + 0.040 * c, 0.008 + 0.007 * c)
    scl = (0.05 + 0.73 * c, 0.04 + 0.71 * c, 0.035 + 0.67 * c); pupil = (0.003, 0.002, 0.002)
    stops = [(0.0, scl), (po - 0.060, scl), (po - 0.012, (0.016, 0.010, 0.007)), (po + 0.030, rim_c), (po + 0.58 * (pp - po), mid_c), (pp - 0.016, in_c), (pp + 0.004, pupil), (1.0, pupil)]
    el = ramp.color_ramp.elements; el[0].position = 0.0; el[0].color = (*stops[0][1], 1); el[1].position = 1.0; el[1].color = (*stops[-1][1], 1)
    for pos, col in stops[1:-1]: e = el.new(pos); e.color = (*col, 1)
    # fine spokes running out from the pupil
    xy = nodes.new("ShaderNodeCombineXYZ"); links.new(sep.outputs["X"], xy.inputs["X"]); links.new(sep.outputs["Y"], xy.inputs["Y"]); n2 = nodes.new("ShaderNodeVectorMath"); n2.operation = 'NORMALIZE'; links.new(xy.outputs[0], n2.inputs[0])
    nz = nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 17.0; nz.inputs["Detail"].default_value = 3.0; links.new(n2.outputs[0], nz.inputs["Vector"])
    sp = nodes.new("ShaderNodeMapRange"); sp.inputs["From Min"].default_value = 0.30; sp.inputs["From Max"].default_value = 0.70; sp.inputs["To Min"].default_value = 0.86; sp.inputs["To Max"].default_value = 1.14; links.new(nz.outputs["Fac"], sp.inputs["Value"])
    inm = nodes.new("ShaderNodeMapRange"); inm.interpolation_type = 'SMOOTHSTEP'; inm.inputs["From Min"].default_value = math.cos(ai) - 0.02; inm.inputs["From Max"].default_value = math.cos(ai) + 0.05; links.new(sep.outputs["Z"], inm.inputs["Value"])
    one = nodes.new("ShaderNodeMix"); one.data_type = 'FLOAT'; links.new(inm.outputs["Result"], one.inputs["Factor"]); one.inputs["A"].default_value = 1.0; links.new(sp.outputs["Result"], one.inputs["B"])
    lo = nodes.new("ShaderNodeMapRange"); lo.interpolation_type = 'SMOOTHSTEP'; lo.inputs["From Min"].default_value = 0.42; lo.inputs["From Max"].default_value = -0.48; lo.inputs["To Min"].default_value = 1.0 - 0.50 * c; lo.inputs["To Max"].default_value = 1.0 + 0.42 * c; links.new(sep.outputs["Y"], lo.inputs["Value"])
    both = nodes.new("ShaderNodeMath"); both.operation = 'MULTIPLY'; links.new(one.outputs["Result"], both.inputs[0]); links.new(lo.outputs["Result"], both.inputs[1])
    mul = nodes.new("ShaderNodeVectorMath"); mul.operation = 'SCALE'; links.new(ramp.outputs["Color"], mul.inputs[0]); links.new(both.outputs[0], mul.inputs["Scale"]); links.new(mul.outputs[0], b.inputs["Base Color"])
    setin(b, ["Roughness"], 0.5); setin(b, ["Subsurface Weight", "Subsurface"], 0.12 * c); setin(b, ["Coat Weight", "Clearcoat"], 0.0); return m
def cornea_mat(name, ldir, c):
    """the clear front of the eye: lets light through, carries a faint sheen toward its edge and one small soft highlight, placed like a lighter would place it instead of mirroring the whole bright sky"""
    m, nodes, links = new_mat(name)
    for nd in list(nodes):
        if nd.type != 'OUTPUT_MATERIAL': nodes.remove(nd)
    outn = [nd for nd in nodes if nd.type == 'OUTPUT_MATERIAL'][0]; tr = nodes.new("ShaderNodeBsdfTransparent"); gl = nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.06; em = nodes.new("ShaderNodeEmission")
    geo = nodes.new("ShaderNodeNewGeometry"); d1 = nodes.new("ShaderNodeVectorMath"); d1.operation = 'DOT_PRODUCT'; links.new(geo.outputs["Normal"], d1.inputs[0]); links.new(geo.outputs["Incoming"], d1.inputs[1])
    two = nodes.new("ShaderNodeMath"); two.operation = 'MULTIPLY'; two.inputs[1].default_value = 2.0; links.new(d1.outputs["Value"], two.inputs[0])
    sc_ = nodes.new("ShaderNodeVectorMath"); sc_.operation = 'SCALE'; links.new(geo.outputs["Normal"], sc_.inputs[0]); links.new(two.outputs[0], sc_.inputs["Scale"])
    rf = nodes.new("ShaderNodeVectorMath"); rf.operation = 'SUBTRACT'; links.new(sc_.outputs[0], rf.inputs[0]); links.new(geo.outputs["Incoming"], rf.inputs[1])
    d2 = nodes.new("ShaderNodeVectorMath"); d2.operation = 'DOT_PRODUCT'; links.new(rf.outputs[0], d2.inputs[0]); d2.inputs[1].default_value = tuple(unit(ldir))
    size = math.radians(float(os.environ.get("HLSIZE", 10.0 + 4.0 * c)))                                  # how big the lamp it mirrors is, as an angle
    hl = nodes.new("ShaderNodeMapRange"); hl.interpolation_type = 'SMOOTHSTEP'; hl.inputs["From Min"].default_value = math.cos(size * 1.35); hl.inputs["From Max"].default_value = math.cos(size * 0.75); hl.inputs["To Max"].default_value = float(os.environ.get("HLGAIN", 5.5)); links.new(d2.outputs["Value"], hl.inputs["Value"])
    em.inputs["Color"].default_value = (1.0, 0.98, 0.95, 1); links.new(hl.outputs["Result"], em.inputs["Strength"]); add = nodes.new("ShaderNodeAddShader"); links.new(tr.outputs[0], add.inputs[0]); links.new(em.outputs[0], add.inputs[1])
    fr = nodes.new("ShaderNodeFresnel"); fr.inputs["IOR"].default_value = 1.38; fk = nodes.new("ShaderNodeMath"); fk.operation = 'MULTIPLY'; fk.inputs[1].default_value = float(os.environ.get("SHEEN", 0.30)); links.new(fr.outputs[0], fk.inputs[0])
    mx = nodes.new("ShaderNodeMixShader"); links.new(fk.outputs[0], mx.inputs[0]); links.new(add.outputs[0], mx.inputs[1]); links.new(gl.outputs[0], mx.inputs[2]); links.new(mx.outputs[0], outn.inputs["Surface"]); return m
def sun(name, dirn, strength, color, angle):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = strength; l.color = color; l.angle = math.radians(angle)
    o = bpy.data.objects.new(name, l); o.rotation_euler = Vector(dirn).normalized().to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o

# ---- winter woollies: WOOL=r,g,b gives a bobble hat and scarf in that wool; WOOL2=r,g,b is the stripe (cream when unset)
sys.path.insert(0, HERE); import wool
def _rgb(name): return [float(v) for v in os.environ[name].split(",")] if os.environ.get(name) else None
WOOL = _rgb("WOOL"); WOOL2 = _rgb("WOOL2")
def wool_mat(name, solid):
    if "wool_" + name in _MATS: return _MATS["wool_" + name]
    m, nodes, links = new_mat("wool_" + name); bs = nodes["Principled BSDF"]; at = nodes.new("ShaderNodeAttribute"); at.attribute_name = "vc" if solid else "fcol"
    links.new(at.outputs["Color"], bs.inputs["Base Color"]); setin(bs, ["Roughness"], 0.95); setin(bs, ["Specular IOR Level", "Specular"], 0.12); setin(bs, ["Sheen Weight", "Sheen"], 0.35); _MATS["wool_" + name] = m; return m

# ================================================================= build one character into the scene
def build(cute, pose, origin, nhair, look_at=None, tag="", ground=None, lamp=(-0.42, -1.0, 0.55)):
    L = Lem(cute, pose, origin); rg = np.random.default_rng(777); hres = float(os.environ.get("MESH", 0.17))
    V, Fc = mc(L.sdf, L.lo, L.hi, hres); nV = L.grad(V); colV, bkV, TV, _, gV = L.coat(V, nV)
    mesh_np("skin" + tag, B(V), Fc, vc_mat("skin", 0.62, 0.35), colors=0.25 * SKINC + 0.75 * colV * 0.6, flip=True)
    ends = []
    for key in ("L", "R"):
        for kind, (fn, lo, hi, nrm) in (("hand", L.hand(key)), ("foot", L.foot(key))):
            Vp, Fp = mc(lambda p: fn(p)[0], lo, hi, 0.06); claw = fn(Vp)[1]; t = smooth(0.05, -0.01, claw)[:, None]
            mesh_np(kind + key + tag, B(Vp), Fp, vc_mat("paw", 0.5, 0.45), colors=PAWC + (CLAWC - PAWC) * t, flip=True); ends.append((Vp, Fp, claw, nrm, kind, unit(L.arm[key][2] - L.arm[key][1]) if kind == "hand" else L.fwd))
    c1 = min(cute, 1.05); em = eye_mat("eye%.2f" % cute, c1); cm_ = cornea_mat("cornea%.2f" % cute + tag, lamp, c1); nm_, nodes, links = new_mat("nose" + tag); nb = nodes["Principled BSDF"]
    setin(nb, ["Base Color"], (0.07 + 0.045 * cute, 0.035 + 0.012 * cute, 0.035 + 0.012 * cute, 1)); setin(nb, ["Roughness"], 0.22); setin(nb, ["Subsurface Weight", "Subsurface"], 0.15); setin(nb, ["Coat Weight", "Clearcoat"], 0.6)
    for ln_ in L.lash:
        t_ = np.linspace(0, 1, len(ln_)); curves_obj("lash" + tag, ln_[None], (0.095 * L.re * (0.40 + 0.60 * np.sin(np.pi * t_) ** 0.6))[None], np.ones((1, len(ln_), 3)), hair_mat("lash", 0.5, 0.6, (0.030, 0.018, 0.012, 1)))
    for (ec, s), en in ([] if L.shut else list(zip(L.eyes, L.eyen))):
        gz = unit((np.asarray(look_at, float) - ec)) if look_at is not None else L.HF[0]; gz = unit(gz * 0.75 + L.HF[0] * 0.25); gz = unit(gz * (1 - 0.52 * min(cute, 1.0)) + en * 0.52 * min(cute, 1.0))     # big eyes look best with the pupil near the middle
        for nm2, mt, cor in (("eye", em, False), ("cornea", cm_, True)):
            o = eye_shell(nm2 + tag, L.re, c1, mt, cor); o.location = tuple(B(ec)); o.rotation_euler = Vector(B(gz)).to_track_quat('Z', 'Y').to_euler()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=(0.125 + 0.02 * cute) * L.hr, location=tuple(B(L.nose))); o = bpy.context.active_object; o.name = "nose" + tag
    o.rotation_euler = Vector(B(L.HF[0])).to_track_quat('X', 'Z').to_euler(); o.scale = (0.72, 1.25, 0.9); bpy.ops.object.shade_smooth(); o.data.materials.append(nm_)
    if L.op >= 0.12:                                                           # inside an open mouth: a tongue on the floor of it, two front teeth under the lip
        hr_ = L.hr; Fh_, Uh_, Lh_ = L.HF; frame = lambda o: setattr(o, "rotation_euler", __import__("mathutils").Matrix(np.stack([B(Fh_), B(Lh_), B(Uh_)], 1).tolist()).to_euler())
        tm_, nodes, links = new_mat("tongue" + tag); tb = nodes["Principled BSDF"]; setin(tb, ["Base Color"], (0.78, 0.27, 0.30, 1)); setin(tb, ["Roughness"], 0.32); setin(tb, ["Subsurface Weight", "Subsurface"], 0.5); setin(tb, ["Subsurface Radius"], (0.9, 0.35, 0.3))
        tc_ = L.hw(L.mf - 0.41, L.lipU - L.cdep * 0.93, 0); bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=hr_, location=tuple(B(tc_))); o = bpy.context.active_object; o.name = "tongue" + tag
        frame(o); o.scale = (0.25, 0.72 * L.wl, max(0.055, 0.30 * L.cdep)); bpy.ops.object.shade_smooth(); o.data.materials.append(tm_)
        if L.P["teeth"] > 0:                                                   # two small front teeth: flat plates with soft edges, warm ivory, mostly tucked under the lip and in its shade
            im_, nodes, links = new_mat("tooth" + tag); ib = nodes["Principled BSDF"]; setin(ib, ["Base Color"], (0.72, 0.62, 0.44, 1)); setin(ib, ["Roughness"], 0.32); setin(ib, ["Subsurface Weight", "Subsurface"], 0.45)
            setin(ib, ["Subsurface Radius"], (0.5, 0.35, 0.25)); setin(ib, ["Subsurface Scale"], 0.3); setin(ib, ["Coat Weight", "Clearcoat"], 0.2)
            for s in (1, -1):
                th_ = min(0.036, 0.30 * L.cdep) * L.P["teeth"]; pc = L.hw(L.mf - 0.125, L.lipU + 0.045 - th_ * 0.5 - 0.02, 0.0265 * s); bpy.ops.mesh.primitive_cube_add(size=2.0, location=tuple(B(pc))); o = bpy.context.active_object; o.name = "tooth" + tag
                frame(o); o.scale = (0.016 * hr_, 0.0245 * hr_, (th_ * 0.5 + 0.045) * hr_); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
                bv = o.modifiers.new("b", 'BEVEL'); bv.width = 0.011 * hr_; bv.segments = 4; bpy.ops.object.shade_smooth(); o.data.materials.append(im_)
    neck = wool.hat_and_scarf(globals(), L, WOOL, tag, WOOL2) if WOOL else None
    if nhair <= 0: return L
    # ---- fur
    a = V[Fc[:, 0]]; b = V[Fc[:, 1]]; c_ = V[Fc[:, 2]]; area = 0.5 * np.linalg.norm(np.cross(b - a, c_ - a), axis=1)
    gF = gV[Fc[:, 0]]; wgt = area * np.where((gF == 3) | (gF == 4), 2.6, 1.0) * np.where((gF == 1) & (TV[Fc].mean(1) < 0.7), 2.0, 1.0)   # more hairs where they are short
    if cute > 1.0:                                                             # and more hairs on those lids
        mid_ = (a + b + c_) / 3; near = np.min([np.linalg.norm(mid_ - ec, axis=1) for ec, _ in L.eyes], axis=0) < 1.45 * L.re; wgt = np.where(near & (gF == 1), wgt * 1.8, wgt)
    idx = rg.choice(len(Fc), size=int(nhair * 1.15), p=wgt / wgt.sum()); u = rg.random(len(idx)); v = rg.random(len(idx)); mm_ = u + v > 1; u[mm_] = 1 - u[mm_]; v[mm_] = 1 - v[mm_]
    roots = a[idx] + (b[idx] - a[idx]) * u[:, None] + (c_[idx] - a[idx]) * v[:, None]; nrm = L.grad(roots); base, bk, T, comb, g = L.coat(roots, nrm)
    keep = T > 0.06
    if WOOL:                                                                   # no fur under the hat, and fur pressed flat round the neck under the scarf
        keep &= ~wool.Hat(L).covers(roots, g); T = np.where(cKDTree(neck).query(roots)[0] < 2.6, np.minimum(T, 0.35), T)
    roots, nrm, base, bk, T, comb, g = roots[keep], nrm[keep], base[keep], bk[keep], T[keep], comb[keep], g[keep]; N = len(roots)
    ct = comb - nrm * np.sum(comb * nrm, axis=1, keepdims=True); ct /= np.maximum(np.linalg.norm(ct, axis=1, keepdims=True), 1e-6)
    guard = rg.random(N) < 0.14; length = T * (0.8 + 0.45 * rg.random(N)); length = np.where(guard, length * 1.25, length); headm = (g == 1)[:, None]
    d = nrm * np.where(headm, 0.72, 0.90) + ct * np.where(headm, 0.80, 0.62) + rg.normal(0, 0.10, (N, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    pts = np.zeros((N, K, 3)); pts[:, 0] = roots; seg = (length / (K - 1))[:, None]; wind = np.asarray(L.P["wind"], float)
    for k in range(1, K):
        d = d + ct * 0.20 + np.array([0, -0.07, 0]) + wind * 0.25 + rg.normal(0, 0.05, (N, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); pts[:, k] = pts[:, k - 1] + d * seg
    gd = rg.random(N) < 0.03; gi = cKDTree(roots[gd]).query(roots)[1]; gp = pts[gd][gi]; sK = (np.arange(K) / (K - 1))[None, :, None]
    pts = pts + (gp - pts) * (0.28 + 0.35 * rg.random(N))[:, None, None] * sK ** 1.6 * np.clip(T / 2.4, 0.2, 1)[:, None, None]
    if ground is not None: pts[..., 1] = np.maximum(pts[..., 1], ground + 0.04)
    var = (0.82 + 0.36 * rg.random(N))[:, None]; tipd = rg.random(N) < 0.22; pale = (bk > 0.5) & (rg.random(N) < 0.10); col = np.zeros((N, K, 3))
    for k in range(K):
        sk = np.full(N, k / (K - 1)); root_c = base * 0.30 + np.array([0.03, 0.03, 0.035]); mid = base * var
        tip = np.where((guard | tipd)[:, None], base * 0.25, np.clip(base * 1.35, 0, 1)); tip = np.where(pale[:, None], np.array([0.30, 0.26, 0.20]), tip)
        cc = root_c + (mid - root_c) * smooth(0.12, 0.45, sk)[:, None]; col[:, k] = cc + (tip - cc) * smooth(0.72, 0.98, sk)[:, None]
    r0 = np.where(guard, 0.026, 0.020) * np.clip(T / 1.2, 0.5, 1.0) * HAIRW; rad = r0[:, None] * (1 - 0.86 * (np.arange(K) / (K - 1))[None, :] ** 1.3)
    curves_obj("fur" + tag, pts, rad, col, hair_mat("fur")); print("hairs", N); sys.stdout.flush()
    # ---- whiskers
    F_, U_, L_ = L.HF; hr = L.hr; wp = []; wg = np.random.default_rng(4242)
    for s in (1, -1):
        for i in range(11):
            st = L.nose - F_ * wg.uniform(0.10, 0.30) * hr - U_ * wg.uniform(0.02, 0.20) * hr + L_ * s * 0.26 * hr; st = st - L.grad(st[None])[0] * L.sdf(st[None])[0]
            dd = unit(L_ * s + F_ * wg.normal(0.05, 0.25) + U_ * wg.normal(-0.05, 0.25)); Lw = wg.uniform(0.7, 1.45) * hr; pw = [st]
            for k in range(1, K): dd = unit(dd + np.array([0, -0.05, 0]) - F_ * 0.05); pw.append(pw[-1] + dd * Lw / (K - 1))
            wp.append(pw)
    wp = np.array(wp); curves_obj("whiskers" + tag, wp, np.tile(0.020 * (1 - 0.9 * (np.arange(K) / (K - 1))), (len(wp), 1)), np.ones((len(wp), K, 3)) * 0.7, hair_mat("whisk", 0.2, 0.5, (0.86, 0.83, 0.76, 1)))
    # ---- short pale hair over the backs of the hands and feet
    hp, hr_ = [], []
    for Vp, Fp, claw, pn, kind, axis_ in ends:
        fa = Vp[Fp[:, 0]]; fb = Vp[Fp[:, 1]]; fc_ = Vp[Fp[:, 2]]; fn = np.cross(fb - fa, fc_ - fa); ar = 0.5 * np.linalg.norm(fn, axis=1); fn /= np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9)
        cen = (fa + fb + fc_) / 3
        if (fn * (cen - Vp.mean(0))).sum() < 0: fn = -fn
        ok = ((fn @ pn) * (-1 if kind == "hand" else 1) > 0.05) & (claw[Fp].min(1) > 0.10)
        if ok.sum() < 10: continue
        ii = wg.choice(np.where(ok)[0], size=int(max(400, nhair // 60) * (1 - 0.45 * cute)), p=ar[ok] / ar[ok].sum()); rr = cen[ii]; dd = fn[ii] * (0.6 - 0.3 * cute) + axis_ * 0.7 * cute + wg.normal(0, 0.25 - 0.07 * cute, (len(ii), 3)); dd /= np.linalg.norm(dd, axis=1, keepdims=True)
        Lh = wg.uniform(0.25, 0.6, len(ii))[:, None] * (1 - 0.55 * cute); pp = np.zeros((len(ii), K, 3)); pp[:, 0] = rr
        for k in range(1, K): dd = dd + np.array([0, -0.05, 0]); dd /= np.linalg.norm(dd, axis=1, keepdims=True); pp[:, k] = pp[:, k - 1] + dd * Lh / (K - 1)
        hp.append(pp); hr_.append(np.tile(0.016 * (1 - 0.8 * (np.arange(K) / (K - 1))), (len(ii), 1)))
    if hp:
        hp = np.concatenate(hp); curves_obj("pawfur" + tag, hp, np.concatenate(hr_), np.ones((len(hp), K, 3)) * np.array([0.84, 0.80, 0.72]), hair_mat("pawfur", 0.3, 0.6, (0.84, 0.80, 0.72, 1)))
    # ---- props
    if L.P["prop"] == "seed":                                                  # a dandelion seed held overhead, to drift down under
        S, E, W, s = L.arm["R"]; a_ = unit(W - E); hand = W + a_ * 1.5 * L.hs; mx_ = 0.45 + min(2.0 * max(cute - 1.0, 0.0), 0.40)          # past 1.0 the stem stands nearer the hand, clear of the bigger head
        top = np.array([(1 - mx_) * L.Ch[0] + mx_ * hand[0], hand[1] + 15.0, (1 - mx_) * L.Ch[2] + mx_ * hand[2]]); KS = 8
        sp = [np.linspace(hand - np.array([0, 2.0, 0]), top, KS)]; sr = [np.full(KS, 0.10)]; sg = np.random.default_rng(9)
        for i in range(150):
            az = sg.uniform(0, 6.283); el = sg.uniform(0.06, 0.50); dr = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)]); Lf = sg.uniform(12.0, 15.5); pp = [top]
            for k in range(1, KS): dr = unit(dr + np.array([0, -0.035, 0])); pp.append(pp[-1] + dr * Lf / (KS - 1))
            sp.append(np.array(pp)); sr.append(np.full(KS, 0.035))
        curves_obj("seed" + tag, np.array(sp), np.array(sr), np.ones((len(sp), KS, 3)) * 0.9, hair_mat("seed", 0.35, 0.7, (0.93, 0.92, 0.88, 1)))
    if L.P["prop"] == "crumbs":                                                # snow thrown up by the digging paws
        cm, nodes, links = new_mat("crumb" + tag); kb = nodes["Principled BSDF"]; setin(kb, ["Base Color"], (0.92, 0.94, 0.97, 1)); setin(kb, ["Roughness"], 0.5); setin(kb, ["Subsurface Weight", "Subsurface"], 0.8); setin(kb, ["Subsurface Radius"], (0.6, 0.8, 1.1))
        cg = np.random.default_rng(L.P.get("seed", 21)); hands = 0.5 * (L.arm["L"][2] + L.arm["R"][2])
        for i in range(46):
            t = cg.random(); k_ = cg.uniform(0.6, 1.35); pos = hands + L.fwd * cg.uniform(-0.5, 1.5) - L.fwd * (1.5 + 12.0 * t) * k_ + L.up * (11.0 * t - 10.0 * t * t) * k_ + L.left * cg.normal(0, 1.6)
            pos[1] = max(pos[1], 0.25); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=float(cg.uniform(0.28, 0.85) * (1.15 - 0.55 * t)), location=tuple(B(pos))); o = bpy.context.active_object
            o.scale = tuple(cg.uniform(0.7, 1.3, 3)); bpy.ops.object.shade_smooth(); o.data.materials.append(cm)
    if L.P["prop"] == "twig":
        tm, nodes, links = new_mat("twig" + tag); tb = nodes["Principled BSDF"]; setin(tb, ["Base Color"], (0.16, 0.10, 0.06, 1)); setin(tb, ["Roughness"], 0.8)
        mid = 0.5 * (L.arm["L"][2] + L.arm["R"][2]) + L.TF[0] * 1.6 + L.up * 0.2; ax = unit(L.left + L.fwd * 0.25 + L.up * 0.08)
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.62, depth=17.0, location=tuple(B(mid))); o = bpy.context.active_object; o.rotation_euler = Vector(B(ax)).to_track_quat('Z', 'Y').to_euler()
        bpy.ops.object.shade_smooth(); o.data.materials.append(tm)
    return L

# ================================================================= scenes
sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 0.005
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wt = w.node_tree
for nd in list(wt.nodes): wt.nodes.remove(nd)
wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); tc = wt.nodes.new("ShaderNodeTexCoord")
def catch_light(eye, tol, energy=250000.0):
    tol = unit(tol); cl_ = bpy.data.lights.new("catch", 'AREA'); cl_.shape = 'DISK'; cl_.size = 130.0; cl_.energy = float(os.environ.get("CATCH", energy)); cl_.color = (1.0, 0.97, 0.92)
    clo = bpy.data.objects.new("catch", cl_); clo.location = tuple(B(eye) + tol * 260.0); clo.rotation_euler = Vector(-tol).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(clo); clo.visible_glossy = False      # it fills the face; the highlight in the eye is placed by the cornea's own shading
if SPRITE:
    # pure side view for the game: no ground, transparent background, lit like the level
    sep = wt.nodes.new("ShaderNodeSeparateXYZ"); mp = wt.nodes.new("ShaderNodeMath"); mp.operation = 'MULTIPLY_ADD'; mp.inputs[1].default_value = 0.5; mp.inputs[2].default_value = 0.5
    ramp = wt.nodes.new("ShaderNodeValToRGB"); wt.links.new(tc.outputs["Generated"], sep.inputs[0]); wt.links.new(sep.outputs["Z"], mp.inputs[0]); wt.links.new(mp.outputs[0], ramp.inputs["Fac"])
    ramp.color_ramp.elements[0].position = 0.44; ramp.color_ramp.elements[0].color = (0.80, 0.86, 0.97, 1); ramp.color_ramp.elements[1].position = 0.56; ramp.color_ramp.elements[1].color = (0.36, 0.52, 0.86, 1)
    wt.links.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 0.9)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
    KD = [float(v) for v in os.environ.get("KEYDIR", "0.35,0.50,-0.79").split(",")]
    sun("key", tuple(KD), float(os.environ.get("SUN", 5.5)), (1.0, 0.95, 0.88), 6.0)
    ASPECT = float(os.environ.get("ASPECT", 1.25)); ORTHO = float(os.environ.get("ORTHO", 44.0)); GROUNDROW = 0.86                      # the feet stand this far down the frame
    cz = ORTHO * ASPECT * (GROUNDROW - 0.5); pose = CYCLES[POSE](float(os.environ.get("PHI", 0.0))) if POSE in CYCLES else dict(POSES[POSE]); camp = np.array([0.0, 14.0, -200.0])
    Lm = build(CUTE, pose, (0, 0, 0), NHAIR, look_at=np.array([14.0, 16.0, -60.0]), ground=None if pose.get("root", (0, 0))[1] > 0.8 else 0.0)
    catch_light(Lm.eyes[1][0], np.array([-KD[0], -0.8, 0.45]))
    cam.type = 'ORTHO'; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = ORTHO; co.location = (0.0, -200, cz); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_end = 2000; sc.render.film_transparent = True
    json.dump(dict(pose=POSE, cute=CUTE, ortho=ORTHO, aspect=ASPECT, ground_row=GROUNDROW), open(os.path.splitext(OUT)[0] + ".json", "w"))
else:
    # on snow under the photographed winter sky
    ASPECT = float(os.environ.get("ASPECT", 0.625 if VIEW == "lineup" else 1.2))
    env = wt.nodes.new("ShaderNodeTexEnvironment"); mpw = wt.nodes.new("ShaderNodeMapping"); env.image = bpy.data.images.load(os.path.join(ASSETS, os.environ.get("HDRI", "horn-koppe_snow_4k.hdr")), check_existing=True)
    mpw.inputs["Rotation"].default_value = (0, 0, math.radians(float(os.environ.get("HROT", -36)))); cl = wt.nodes.new("ShaderNodeVectorMath"); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (30, 30, 30)
    wt.links.new(tc.outputs["Generated"], mpw.inputs["Vector"]); wt.links.new(mpw.outputs["Vector"], env.inputs["Vector"]); wt.links.new(env.outputs["Color"], cl.inputs[0]); wt.links.new(cl.outputs[0], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = float(os.environ.get("SKY", 0.75)); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
    KD = [float(v) for v in os.environ.get("KEYDIR", "0.48,0.62,-0.62").split(",")]; sun("key", tuple(KD), float(os.environ.get("SUN", 4.6)), (1.0, 0.93, 0.82), 3.0)
    if VIEW == "lineup": cast = [(0.0, "stand", -17.5, "a"), (0.5, "wave", 0.0, "b"), (1.0, "stand", 17.5, "c")]; tgt = np.array([0.0, 13.2, 0.0]); dist = 172.0; lens = 100.0
    else: cast = [(CUTE, POSE, 0.0, "")]; tgt = np.array([float(os.environ.get("TGTX", 0.5)), float(os.environ.get("TGTY", 14.0)), 0.0]); dist = 120.0; lens = float(os.environ.get("LENS", 105.0))
    camp = tgt + np.array([float(os.environ.get("CAMX", 10.0)), float(os.environ.get("CAMY", 3.0)), -dist]); Ls = []
    for cu_, ps_, x0, tg in cast:
        pz = dict(POSES[ps_])
        if os.environ.get("YAW"): pz["yaw"] = float(os.environ["YAW"])
        vf = unit(B(tgt) - B(camp)); vr = unit(np.cross(vf, np.array([0.0, 0.0, 1.0]))); vu = np.cross(vr, vf)                                  # the eye highlight sits up and to the left as the camera sees it
        Ls.append(build(cu_, pz, (x0, 0.0, 0.0), NHAIR, look_at=camp, tag=tg, ground=0.0, lamp=tuple(-vf + 0.55 * vu - 0.42 * vr)))
    catch_light(Ls[len(Ls) // 2].eyes[1][0], np.array([-KD[0], -0.9, 0.5]))
    # snow: fine near the feet, with a dent under each foot
    def axis(lo_f, hi_f, step, lo, hi, ratio=1.14):
        a_ = list(np.arange(lo_f, hi_f + 1e-6, step)); s_ = step; x_ = a_[-1]
        while x_ < hi: s_ *= ratio; x_ += s_; a_.append(x_)
        s_ = step; x_ = lo_f; pre = []
        while x_ > lo: s_ *= ratio; x_ -= s_; pre.append(x_)
        return np.array(pre[::-1] + a_)
    half = 30.0 if VIEW == "lineup" else 12.0; ax = axis(-half, half, 0.2, -2500.0, 2500.0); az = axis(-12.0, 14.0, 0.2, -400.0, 4000.0); X, Z = np.meshgrid(ax, az, indexing='ij')
    Pg = np.stack([X.ravel(), np.zeros(X.size), Z.ravel()], 1); Y = 0.5 * vnoise3(Pg * 0.02) + 0.22 * vnoise3(Pg * 0.11 + 3.0) + 0.05 * vnoise3(Pg * 1.9 + 9.0) + 0.30
    for Lm in Ls:
        for key in ("L", "R"):
            A = Lm.leg[key][2]; d0 = unit(Lm.fwd * math.cos(0.26) + Lm.left * Lm.leg[key][3] * math.sin(0.26)); cen = np.array([A[0], 0, A[2]]) + d0 * 1.5; rel = Pg - cen
            u_ = rel @ d0; v_ = rel @ np.cross(d0, np.array([0, 1.0, 0])); qq = np.sqrt((u_ / 3.6) ** 2 + (v_ / 1.5) ** 2); Y = Y * (1 - smooth(1.25, 0.8, qq)) + 0.02 * smooth(1.25, 0.8, qq) + 0.10 * np.exp(-((qq - 1.5) / 0.3) ** 2) * (qq > 1.0)
    nx, nzz = len(ax), len(az); ii, jj = np.meshgrid(np.arange(nx - 1), np.arange(nzz - 1), indexing='ij'); v0 = (ii * nzz + jj).ravel()
    sm, nodes, links = new_mat("snow"); sb = nodes["Principled BSDF"]; setin(sb, ["Base Color"], (0.88, 0.91, 0.95, 1)); setin(sb, ["Roughness"], 0.5)
    setin(sb, ["Subsurface Weight", "Subsurface"], 0.7); setin(sb, ["Subsurface Radius"], (0.55, 0.8, 1.15)); setin(sb, ["Subsurface Scale"], 0.6)
    nzn = nodes.new("ShaderNodeTexNoise"); nzn.inputs["Scale"].default_value = 3.5; nzn.inputs["Detail"].default_value = 12.0; bp = nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.9; bp.inputs["Distance"].default_value = 0.35
    links.new(nzn.outputs["Fac"], bp.inputs["Height"]); links.new(bp.outputs["Normal"], sb.inputs["Normal"])
    mesh_np("snow", np.stack([X.ravel(), Z.ravel(), Y], 1), np.stack([v0, v0 + nzz, v0 + nzz + 1, v0 + 1], 1), sm)
    co.location = tuple(B(camp)); co.rotation_euler = Vector(B(tgt - camp)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.sensor_width = 36; cam.clip_end = 20000
    cam.dof.use_dof = True; cam.dof.focus_distance = float(np.linalg.norm(tgt - camp)) - 3.0; cam.dof.aperture_fstop = float(os.environ.get("FSTOP", 8.0))

sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 32
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
sc.cycles_curves.shape = 'THICK'; sc.cycles_curves.subdivisions = 2
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get("THREADS", 2))
sc.render.resolution_x = RES; sc.render.resolution_y = int(RES * ASPECT); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
if SPRITE: sc.render.image_settings.color_mode = 'RGBA'
if os.environ.get("BORDER"):
    bx = [float(v) for v in os.environ["BORDER"].split(",")]; sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = bx
sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get("EXPO", -0.2 if SPRITE else -0.35))
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
