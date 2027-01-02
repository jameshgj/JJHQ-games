#!/usr/bin/env python3
"""Path-trace any blueprint level in level 1's look.

    python3 tools/render_level.py <level name or folder> [--width 1075] [--spp 22] [--out file.png]
            [--door closed|ajar|open] [--view x,y,w,h] [--mesh 1.0] [--camy Y] [--no-check] [--check-only] [--shade D] [--lining T]
            [--deep] [--water R,G,B,DENSITY] [--tile-from X] [--murk M] [--fine] [--door-wall Z] [--pit] [--pit-gloom G] [--deep-floor] [--cleft W] [--lined-snow] [--no-sun X0,Y0,X1,Y1]

The look (materials, sky, sun, fill, colour settings, depth of the cut, stones, roots, grass, door) is copied from
work/blend/terrain2.py, which stays as it is. What differs: the geometry comes from the blueprint's material grid
(the same shapes tools/blueprint.py turns into the collision map) instead of level 1's WebGL mask textures.

Writes <out>.png, and unless --no-check: <out>_overlay.png (the collision map's solid edge in red on the render),
<out>_face.png (which pixels are the cut face, from a second quick pass) and prints the misalignment in level units.
ASSETS=<dir> points at the textures and sky.
--shade D keeps the sun's own light off cave walls (32 is the useful value); --deep makes a drop that no lemming survives
darken as it goes down, keeps the loose stones and crumbs off its floor, the straw and roots from hanging across it and, with --shade, the sun off it.
--water sets the colour and density of the pools. --tile-from X keeps the door's tiles off the picture left of level x = X.
"""
import argparse, json, math, os, sys, time
sys.dont_write_bytecode = True
import numpy as np, bpy, bmesh
from mathutils import Vector
from PIL import Image
from skimage import measure
from scipy.ndimage import (distance_transform_edt, gaussian_filter, gaussian_filter1d, map_coordinates, maximum_filter,
                           maximum_filter1d, minimum_filter1d, label, binary_closing, binary_dilation, binary_opening)

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import blueprint as BP

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("level"); ap.add_argument("--width", type=int, default=1075); ap.add_argument("--spp", type=int, default=22)
ap.add_argument("--out"); ap.add_argument("--door", choices=["closed", "ajar", "open"], default="closed"); ap.add_argument("--view")
ap.add_argument("--mesh", type=float, default=1.0, help="spacing of the slab mesh in level units (0.5 for close-ups)")
ap.add_argument("--camy", type=float); ap.add_argument("--no-check", action="store_true")
ap.add_argument("--check-only", action="store_true", help="measure the alignment without the beauty render")
ap.add_argument("--tiles", action="store_true", help="after a full picture, render the door's surroundings ajar and open into the level's door.webp and set doorPicture, doorway and wayIn in level.json")
ap.add_argument("--tiles-only", action="store_true", help="make the door tiles again against the picture already at --out, without rendering it again")
ap.add_argument("--shade", type=float, default=0.0, help="inside caves (shafts open to the sky count as caves), let the sun's own light fall only on floors and no further than this many level units behind the cut face (32 keeps it off the back wall, which stands 36 to 44 back); 0 leaves the light as it falls")
ap.add_argument("--shade-door", type=float, default=0.0, help="with --shade: on the floor of the door's own room the sun may fall this far back instead (36, the most the back wall allows), narrowing to --shade between 50 and 130 level units from the door: for a level whose low caves want little sun (14), where the door would otherwise seem to hang in the wall above the lit snow; 0 treats the door's floor like every other")
ap.add_argument("--lining", type=float, default=0.0, help="where air has been cut out of ice, treat the ice as a lining: further than this many level units from the ice that is left, the back wall of the hollow is the snow or soil the ice lies in, and snow lies on the hollow's floor (2 for a gap lined with ice, so that it reads as open and not as a pool); ice behind water is left as it is; 0 gives a hollow in ice a back wall and a floor of ice")
ap.add_argument("--deep-by", type=float, default=0.0, help="with --deep: the drop is as dark as it gets this many level units below its top, instead of 41 short of its whole length, for a drop whose lower half lies in earth: there the snow above stays pale, and the drop looks like two things (175, the fall that kills); 0 leaves it")
ap.add_argument("--cleft", type=float, default=0.0, help="with --deep, for a drop that a ledge and a cave open into and that somebody also comes down alive, with a glider, to work at its foot: it is as dark as it is deep below its own top, also under a roof that juts out over the lip; into a cave that opens off it the dark fades out over this many level units (120) instead of ending within 14 in an upright edge like the corner of a wall; and a floor at its foot keeps its snow and its sun, while a steep side stays dark; 0 leaves it")
ap.add_argument("--deep", action="store_true", help="a drop longer than a lemming survives gets darker the further down it goes (cool in snow, warm in earth), with no loose stones on its floor, no straw or roots hanging into it and, with --shade, no sun there")
ap.add_argument("--lined-snow", action="store_true", help="with --lining: what stands behind a hollow cut in ice is snow above the soil's own top and soil below it; without it, it is whichever of the two lies nearest, and a hollow in ice just above the soil gets patches of earth, with dead grass before them, on its back wall")
ap.add_argument("--no-sun", help="X0,Y0,X1,Y1[;...] with --shade: no sun comes in through this box of the cut, in level units: for light that falls through a hole into a low passage and lies on its floor as a lone bright square, which reads as a stone")
ap.add_argument("--water", help="R,G,B,DENSITY of every pool's volume absorption, for water walled in ice, which the setting for pools in snow turns nearly black")
ap.add_argument("--tile-from", type=float, help="the door's tiles cover nothing left of this level x and are whole from 1.4 right of it, for steps that end just before the door, which the game draws under the tiles")
ap.add_argument("--murk", type=float, default=0.0, help="for pools cut in ice or stone: how cloudy the water is where it is cut through, 0 to 1 (0.7), with ripples and a waterline; without it such a pool shows its dark back wall and reads as a black box. 0 leaves the water clear")
ap.add_argument("--fine", action="store_true", help="with --shade: the sun stops 4 level units short of a ledge's open end (else a thin sunlit scratch shows on the wall behind it), no thin shadow lies across a lit floor, threads of ground under 2 units thick are left out, and caves in earth keep their sun, as on the first five levels: it is sunlit snow that reads as a bank, not sunlit earth")
ap.add_argument("--blue", action="store_true", help="where ice is cut through, it is blue right up to its edges. Without it the outer 2 to 4 level units of the cut are pale, as if frosted, and along a floor of ice that pale strip can be taken for snow, which a lemming can dig; the ice inside caves keeps its pale edges, which set it off from the wall behind")
ap.add_argument("--door-wall", type=float, default=0.0, help="where the roof over the door is under 48 level units high, bring the back wall there forward to this many units behind the cut face, so that the roof's front edge does not hide the top of the door (34: nearer, and the page visibly cuts a critter as it goes in, because the sill then stands almost level with its feet); 0 leaves the wall 36 to 44 back")
ap.add_argument("--pit", action="store_true", help="with --shade: a pit open to the sky gets the same rule for the sun that comes in over its edge, above the snow's surface, which otherwise lights the top of its back wall so that it reads as a bank of snow hanging in the pit; its back wall is not darkened as a big cavern's is, and no dry stalks stand in the air over it")
ap.add_argument("--pit-gloom", type=float, default=0.0, help="with --pit: how much of a big cavern's gloom the pit's back wall keeps, 0 to 1: 1 where a cave opens off the pit, whose own wall has that gloom, or the two walls meet in a straight upright edge; 0 for a pit that stands alone (Level 10)")
ap.add_argument("--deep-floor", action="store_true", help="with --deep: the floor at the foot of the drop keeps its sun and its colour, where somebody comes down by glider and has work to do there; without it the foot is black")
A = ap.parse_args()
FOLDER = A.level if os.path.isdir(A.level) else os.path.join(HERE, "..", "levels", A.level)
NAME = os.path.basename(os.path.abspath(FOLDER))
ASSETS = os.environ.get("ASSETS", os.path.join(HERE, "..", "..", "assets"))
OUT = os.path.abspath(A.out or os.path.join(HERE, "..", "..", "out", "terrain_general", NAME + ".png"))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
STEM = os.path.splitext(OUT)[0]
T0 = time.time()

bpj = json.load(open(os.path.join(FOLDER, "blueprint.json")))
LW, LH = bpj.get("size", [480, 1040])
# how --deep darkens: linear multipliers of the colour at the bottom of a fatal drop
DEEP_EARTH, DEEP_SNOW = (0.20, 0.17, 0.16), (0.055, 0.062, 0.080)
VIEW = [float(v) for v in A.view.split(",")] if A.view else [0.0, 0.0, float(LW), float(LH)]
UNIT_MM = 4.0
rng = np.random.default_rng(11)

def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
_NZ = [np.random.default_rng(300 + i).random((256, 256)).astype(np.float32) for i in range(8)]
def vn(a, b, scale, i):
    a, b = np.broadcast_arrays(np.asarray(a, np.float32), np.asarray(b, np.float32))
    return map_coordinates(_NZ[i], [np.mod(a / scale, 256.0), np.mod(b / scale, 256.0)], order=3, mode='grid-wrap') - 0.5

# ================================================================= the level's material grid (half-unit, like level 1's masks)
GW, GH = LW * 2, LH * 2
mat, back = BP.rasterise(bpj, LW, LH, GW, GH)      # what is there, and what was there before air or water was cut out of it

def sd(m):
    """signed distance in level units, + inside m"""
    if not m.any(): return np.full(m.shape, -999.0, np.float32)
    if m.all(): return np.full(m.shape, 999.0, np.float32)
    return ((distance_transform_edt(m) - distance_transform_edt(~m)) * 0.5).astype(np.float32)

sky = (mat == BP.AIR) & (back == BP.AIR)
water = mat == BP.WATER
air2 = (mat == BP.AIR) & (back != BP.AIR) | water
# where a cave breaks the surface, carry the opening on up through the lip of the snow
ground_any = back != BP.AIR
top_row = np.argmax(ground_any, axis=0)
open_top = ground_any.any(0) & air2[top_row, np.arange(GW)]
for i in np.where(open_top)[0]:
    j = int(top_row[i]); air2[max(0, j - 90):j, i] = True

if A.fine:                                                                            # threads of ground under 2 units thick hanging in the open (crumbs of the blueprint's shapes) are left out: no picture can show them, and each would push a pale bump out of the wall behind it
    grd_ = ~(air2 | sky); lb_, n_ = label(grd_ & ~binary_opening(np.pad(grd_, 8, mode='edge'), structure=np.ones((4, 4), bool))[8:-8, 8:-8])
    for v_ in range(1, n_ + 1):
        jj_, ii_ = np.nonzero(lb_ == v_)
        if max(np.ptp(jj_), np.ptp(ii_)) + 1 >= 6:
            air2[jj_, ii_] = True; print("left out a thread of ground: x %.1f to %.1f, y %.1f to %.1f" % (ii_.min() / 2, (ii_.max() + 1) / 2, jj_.min() / 2, (jj_.max() + 1) / 2))
    del grd_, lb_
S2 = gaussian_filter(sd(air2), 2.2)                                                  # + in tunnels, - in ground
hard = (back == BP.ICE) | (back == BP.STONE)
SNOWED = np.zeros((GH, GW), np.float32)                                              # 1 on the floor of a hollow lined with ice, and at its foot, with --lining
if A.lining > 0 and (mat == BP.ICE).any():                                           # --lining: ice with air cut out of it is a lining, and behind the open part stands the snow or soil the ice lies in
    cut_ = (back == BP.ICE) & (mat == BP.AIR)
    hard &= ~(cut_ & (distance_transform_edt(mat != BP.ICE) * 0.5 > A.lining))
    up_ = np.zeros((GH + 1, GW), np.float32)
    for j in range(GH - 1, -1, -1): up_[j] = np.where(air2[j], up_[j + 1] + 0.5, 0.0)   # how high a point of the open is above the floor under it
    SNOWED = gaussian_filter(binary_dilation(cut_ & (up_[:GH] <= 3.0), iterations=4).astype(np.float32), 1.0)
    del up_
R2 = gaussian_filter(np.clip(-sd(hard), -16, 16), 1.5)                               # - inside ice or stone
# which hard material: stone that reaches the bottom of the level is bedrock, other stone is boulders and slabs
lab, _ = label(back == BP.STONE)
bed_ids = [v for v in np.unique(lab[-1]) if v]
BED = np.isin(lab, bed_ids)
def nearest_fill(a, known):
    _, idx = distance_transform_edt(~known, return_indices=True)
    return a[idx[0], idx[1]]
if hard.any():
    KIND = nearest_fill(np.where(BED, 3, np.where(back == BP.STONE, 2, 1)).astype(np.uint8), hard)   # 1 ice, 2 boulder, 3 bedrock
else:
    KIND = np.ones((GH, GW), np.uint8)
K_ICE, K_RK, K_BED = [gaussian_filter((KIND == k).astype(np.float32), 1.0) for k in (1, 2, 3)]
# snow or soil behind everything, and the signed distance into the soil
known = (back == BP.SNOW) | (back == BP.SOIL)
ground = nearest_fill(back, known)
if A.lined_snow and A.lining > 0 and (back == BP.SOIL).any():                         # --lined-snow: by the height of the soil's own top, not by what is nearest
    _s = back == BP.SOIL; _c = np.where(_s.any(0))[0]; _line = np.interp(np.arange(GW), _c, np.argmax(_s, axis=0)[_c])
    _in = (back == BP.ICE) & (mat == BP.AIR); ground = np.where(_in, np.where(np.arange(GH)[:, None] >= _line[None, :], BP.SOIL, BP.SNOW), ground).astype(ground.dtype); del _s, _in
SD_SOIL = sd(ground == BP.SOIL)

GX = (np.arange(GW) + 0.5) * 0.5
def first_y(m):
    """level y of the first row of m from the top in each column, and whether there is one"""
    return np.argmax(m, axis=0).astype(np.float32) * 0.5, m.any(0)

# the ground line: top of the soil
gl, has = first_y(back == BP.SOIL)
GL = np.interp(np.arange(GW), np.where(has)[0], gl[has]) if has.any() else np.full(GW, LH + 200.0)
GL = gaussian_filter1d(GL, 3.0).astype(np.float32)
# the snow surface along the cut. BASE is the lie of the land with narrow mounds taken off: mounds fade out going back
sy, has = first_y(ground_any)
SY = np.interp(np.arange(GW), np.where(has)[0], sy[has]).astype(np.float32)
BASE = minimum_filter1d(maximum_filter1d(SY, 200, mode='nearest'), 200, mode='nearest')
if any("drift" in s_ for s_ in bpj["shapes"]):          # a wind drift can be longer than the filter above, so the lie of the land is read without it
    _bare = BP.rasterise(dict(bpj, shapes=[s_ for s_ in bpj["shapes"] if "drift" not in s_]), LW, LH, GW, GH)[1] != BP.AIR
    sy0, has0 = first_y(_bare)
    BASE = np.interp(np.arange(GW), np.where(has0)[0], sy0[has0]).astype(np.float32)
SY = gaussian_filter1d(SY, 1.5); BASE = gaussian_filter1d(BASE, 8.0)
SURF_MED = float(np.median(BASE))
# humps standing on the surface (the ridges that turn the band): given a rounded face, so that one side is lit and one shaded
_above = ground_any & ((np.arange(GH, dtype=np.float32)[:, None] * 0.5 + 0.25) < BASE[None, :] - 2.0)
MOUND = np.clip(gaussian_filter(maximum_filter(_above.astype(np.float32), size=(13, 1)), 4.0), 0, 1).astype(np.float32)
MOUND_IN = sd(back != BP.AIR)
HUMP = 8.0 if any("drift" in s_ for s_ in bpj["shapes"]) else 9.0
# a wind drift's lee: cool shade under the cornice, fading up the back of the drift, so that it reads against the sunlit field behind
DRIFTS = [s_["drift"] for s_ in bpj["shapes"] if "drift" in s_]
def lee(x, y):
    out = np.zeros(np.shape(x), np.float32)
    for face, y0, length, high, d in DRIFTS:
        s_ = (face - x) * d                                              # distance behind the face
        out = np.maximum(out, smooth(-7.0, -2.0, s_) * (1 - smooth(2.0, 34.0, s_)) * smooth(y0 + 9.0, y0 - 3.0, y) * smooth(y0 - high - 6.0, y0 - high + 14.0, y))
    return out
SYs = gaussian_filter1d(BASE, 60.0); GLs = gaussian_filter1d(np.minimum(GL, LH), 80.0)

_gd = np.arange(GH, dtype=np.float32)[:, None] * 0.5 + 0.25 - GL[None, :]             # depth below the ground line
GD2 = gaussian_filter(np.where(SD_SOIL > 0, np.maximum(_gd, SD_SOIL), np.minimum(_gd, SD_SOIL)), 1.0).astype(np.float32)
del _gd
RL2 = gaussian_filter(maximum_filter(S2, size=81), 8.0)                              # roughly the radius of the tunnel nearby
# how far into a big cavern a point is, 0 at its walls and in ordinary tunnels: the back wall is darkened by it
HOLLOW = (smooth(3.0, 48.0, S2) * smooth(36.0, 54.0, gaussian_filter(maximum_filter(S2, size=201), 10.0))).astype(np.float32)
if A.pit:                                                                            # --pit: a pit open to the sky is no cavern, so its back wall is not darkened like one
    _cave = air2 & ~water & ~sky; _open = np.zeros((GH, GW), np.float32)
    for i in np.where(open_top)[0]:                                                  # from the snow's surface down to the first floor under the open sky
        j0 = int(np.argmax(_cave[:, i])); _open[j0:j0 + int(np.argmin(np.append(_cave[j0:, i], False))), i] = 1.0
    HOLLOW = (HOLLOW * (1 - (1 - A.pit_gloom) * gaussian_filter(_open, 8.0))).astype(np.float32)
# --door-wall: the low part of the cave round the door, from the door out to where the roof is 48 units up or more
NOOK = np.zeros((GH, GW), np.float32)
if A.door_wall > 0:
    open_ = air2 & ~sky; dj_ = int((bpj["door"]["y"] - 8) * 2); di_ = int(bpj["door"]["x"] * 2)
    def room_(i):
        """top and bottom row of the open column through the door's height at i, or None"""
        if not (0 <= i < GW) or not open_[dj_, i]: return None
        t = dj_; b = dj_
        while t > 0 and open_[t - 1, i]: t -= 1
        while b < GH - 1 and open_[b + 1, i]: b += 1
        return t, b
    low_ = lambda i: room_(i) is not None and (room_(i)[1] - room_(i)[0] + 1) * 0.5 < 48.0
    if low_(di_):
        i0_ = i1_ = di_
        while low_(i0_ - 1): i0_ -= 1
        while low_(i1_ + 1): i1_ += 1
        t_, b_ = room_(di_); NOOK[max(0, t_ - 30):b_ + 31, max(0, i0_ - 40):i1_ + 1] = 1.0
        NOOK = gaussian_filter(NOOK, (3.0, 10.0))                                    # sideways the wall slopes back over some 15 units, without an edge
        print("door wall forward: x %.0f to %.0f, roof %.0f, floor %.0f" % (i0_ / 2, (i1_ + 1) / 2, t_ / 2, (b_ + 1) / 2))
    del open_
_gy, _gx = np.gradient(gaussian_filter(S2, 2.0)); FLR2 = smooth(0.35, 0.8, -_gy / np.maximum(np.hypot(_gx, _gy), 1e-6)).astype(np.float32)   # 1 on floors
# --deep: how far into a fatal drop a point is, 0 to 1. A column of open cave longer than 200 units (a lemming survives 175,
# engine/rules.js) darkens from 30 units below its top to 41 short of the drop's whole length, which is the median over the
# columns of each joined shaft; that is then spread a little into the walls and the floor
if A.deep:
    _cave = air2 & ~water & ~sky
    DEEP = np.zeros((GH, GW), np.float32); _q = np.zeros((GH, GW), bool); _runs = []
    for i in range(GW):
        _step = np.diff(np.concatenate([[0], _cave[:, i].astype(np.int8), [0]]))
        for j0, j1 in zip(np.where(_step == 1)[0], np.where(_step == -1)[0]):
            if (j1 - j0) * 0.5 > 200.0: _q[j0:j1, i] = True; _runs.append((i, j0, j1))
    _shaft, _n = label(_q); _whole = {}; _end = {}
    for k_ in range(1, _n + 1):                         # under 9 units wide in all it is the lowest corner of a shallower hole, not a drop (the same 9 as for a lit patch below)
        if (_shaft == k_).any(0).sum() < 18: _q[_shaft == k_] = False; print("deep: left out a corner %.1f units wide at x %.1f" % ((_shaft == k_).any(0).sum() * 0.5, np.nonzero(_shaft == k_)[1].min() * 0.5))
    _runs = [r_ for r_ in _runs if _q[r_[1], r_[0]]]; _shaft, _n = label(_q)
    for k_ in range(1, _n + 1):
        _in = (_shaft == k_).sum(0); _whole[k_] = float(np.median(_in[_in > 0])) * 0.5
        _end[k_] = A.deep_by if A.deep_by and 0.1 < (ground[_shaft == k_] == BP.SOIL).mean() < 0.9 else _whole[k_] - 41.0      # --deep-by is for a drop that runs from snow into earth; one that stays in either keeps its own length
        print("deep: a drop of %.1f units (median of its columns), dark from 30 to %.1f below its top" % (_whole[k_], _end[k_]))
    for i, j0, j1 in _runs: DEEP[j0:j1, i] = smooth(30.0, _end[_shaft[j0, i]], np.arange(j1 - j0) * 0.5)
    if A.cleft > 0:                                     # --cleft: one depth for the whole drop, a long and even way out of it, and its floor left as it is
        from skimage.graph import MCP_Geometric
        _room, _ = label(_cave); _joined = np.zeros_like(_q); _out = np.zeros((GH, GW), np.float32)
        for k_ in range(1, _n + 1):
            _mine = _shaft == k_; _top = float(np.median(np.argmax(_mine[:, _mine.any(0)], axis=0)))      # the row of its top: the median of its columns
            _here = _room == _room[_mine][0]; _edge = _mine & binary_dilation(_here & ~_mine, iterations=1)
            _way = MCP_Geometric(np.where(_here, 1.0, -1.0)).find_costs(np.argwhere(_edge))[0] * 0.5 if _edge.any() else np.full(_q.shape, np.inf)      # level units to the drop, through the open only
            _way = smooth(0.0, A.cleft, np.where(_mine, 0.0, np.where(_here, _way, np.inf)))
            _lit = 1.0 - 0.94 * smooth(30.0, _end[k_], (np.arange(GH)[:, None] - _top) * 0.5)      # how much light comes back at each depth of the drop; going out, it grows as the eye sees it, not as the colour is mixed
            _out = np.where(_here, np.maximum(_out, (1.0 - (_lit ** (1 / 2.4) * (1 - _way) + _way) ** 2.4) / 0.94), _out).astype(np.float32); _joined |= _here
            print("deep: a cleft; out into the caves beside it over %.0f units, its top at y %.1f" % (A.cleft, _top * 0.5))
        _high = np.zeros((GH + 1, GW), np.float32); _flat = np.zeros((GH + 1, GW), np.float32)
        for j in range(GH - 1, -1, -1): _high[j] = np.where(_cave[j], _high[j + 1] + 0.5, 0.0); _flat[j] = np.where(_cave[j], _flat[j + 1], FLR2[j])      # how high above the ground under it a point is, and whether one can stand there
        _out *= 1 - _flat[:GH] * (1 - smooth(4.0, 7.0, _high[:GH])); del _high, _flat
    if _q.any():                                        # sideways: the wobbly edges, walls and floor take the value of the nearest cell of the drop
        _far = distance_transform_edt(~_q) * 0.5
        DEEP = (nearest_fill(DEEP, _q) * (1 - smooth(8.0, 14.0, _far))).astype(np.float32)
        DEEP = np.clip(gaussian_filter(DEEP, 6.0), 0, 1).astype(np.float32)        # 3 units, so that no column streaks show
    DEEP_SUN = DEEP                                     # where the sun is kept off the floor: in the drop itself
    if A.cleft > 0 and _q.any():
        _far = distance_transform_edt(~_joined) * 0.5
        DEEP = np.clip(gaussian_filter((nearest_fill(_out, _joined) * (1 - smooth(8.0, 14.0, _far))).astype(np.float32), 6.0), 0, 1).astype(np.float32)
    _cols = np.where(_q.any(0))[0]
    if len(_cols):
        _len = _q.sum(0)[_cols] * 0.5
        print("deep: columns x %.1f to %.1f, runs of %.1f to %.1f units" % (_cols[0] * 0.5, (_cols[-1] + 1) * 0.5, _len.min(), _len.max()))
    else: print("deep: no column qualifies")

def samp(a, x, y): return map_coordinates(a, [np.clip(np.asarray(y) * 2 - 0.5, 0, GH - 1), np.clip(np.asarray(x) * 2 - 0.5, 0, GW - 1)], order=1, mode='nearest')

# the camera. Level 1 looks from just under the snow surface's own height, so the same is done for any surface
CAMX, CAMD = LW / 2.0, 1500.0
CAMY = A.camy if A.camy is not None else SURF_MED + 2.5

SB = np.array([0.012, 0.07, 0.15, 0.26, 0.34, 0.47, 0.59, 0.70, 0.81, 0.90]); SH = np.array([0.75, 0.25, 0.6, 0.35, 0.8, 0.3, 0.55, 0.2, 0.65, 0.4, 0.15]); CRUSTS = [0, 2, 4, 7]
def strata(s):
    hard_ = np.full(np.shape(s), SH[0], np.float32)
    for k, b in enumerate(SB): hard_ = hard_ + (SH[k + 1] - SH[k]) * smooth(b - 0.005, b + 0.005, s)
    crust = sum(np.exp(-((s - SB[k]) / 0.0042) ** 2) for k in CRUSTS)
    return hard_, crust

def surf(x, z):
    """level y of the snow surface at depth z behind the cut"""
    top = np.interp(x, GX, SY); base = np.interp(x, GX, BASE)
    s = top + (base - top) * smooth(14, 42, z)
    return (s - 0.05 * np.minimum(z, 50) - 0.16 * np.maximum(z - 50, 0) * np.exp(-np.maximum(z - 50, 0) / 900) - 5.0 * vn(x, z, 70, 0) * smooth(4, 40, z)
            - 26 * vn(x, z, 420, 1) * smooth(60, 500, z) - 1.6 * vn(x * 0.35 + z * 0.25, z, 13, 5) * smooth(2, 14, z))
def taper(z): return smooth(24.0, 50.0, z) ** 1.2
def blocks(x, y, cw=84.0, ch=30.0):
    """broken rock: a random number per block, and the distance to the nearest joint"""
    ix = np.floor(x / cw); iy = np.floor(y / ch); best = np.full(x.shape, 1e9, np.float32); second = best.copy(); bid = np.zeros(x.shape, np.float32)
    hsh = lambda a, b, k: np.modf(np.abs(np.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453))[0]
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx = ix + dx; cy = iy + dy; sx = (cx + 0.5 + 0.8 * (hsh(cx, cy, 0) - 0.5)) * cw; sy_ = (cy + 0.5 + 0.8 * (hsh(cx, cy, 1) - 0.5)) * ch
            d = np.hypot(x - sx, (y - sy_) * cw / ch); closer = d < best
            second = np.where(closer, best, np.minimum(second, d)); bid = np.where(closer, hsh(cx, cy, 2), bid); best = np.where(closer, d, best)
    return bid, (second - best) * 0.5
def fields(x, y):
    """everything about a point on the cut that does not depend on depth"""
    x = np.asarray(x, np.float32); y = np.asarray(y, np.float32)
    S = samp(S2, x, y); R = samp(R2, x, y); gd = samp(GD2, x, y)
    inrock = smooth(1.5, -1.5, R)
    bedm = inrock * samp(K_BED, x, y); rkm = inrock * samp(K_RK, x, y); icem = inrock * samp(K_ICE, x, y)
    dome = lambda rc: np.sqrt(np.clip(1 - (1 - np.clip(-R, 0, rc) / rc) ** 2, 0, 1))
    blk, jd = blocks(x + 9.0 * vn(x, y, 50, 4), y + 5.0 * vn(x, y, 37, 5)); jnt = np.exp(-(jd / 0.8) ** 2)
    bulge = rkm * 6.0 * dome(12.0) * (1 + 0.3 * vn(x, y, 24, 5)) + icem * 2.6 * dome(7.0) + bedm * (2.0 * smooth(0, 7, -R) + 2.4 * blk - 2.2 * jnt)
    snowm = 1 - smooth(-1.5, 1.5, gd)
    svs = np.interp(x, GX, SYs); hard_, crust = strata((y - svs) / np.maximum(np.interp(x, GX, GLs) - svs, 1.0) + 0.010 * vn(x, y, 140, 2))
    rel_snow = 0.9 * vn(x, y, 60, 1) - 0.9 * (hard_ - 0.5) - 0.45 * np.minimum(crust, 1) + 1.4 * smooth(-36, -4, gd)
    rel_soil = 1.6 * vn(x, y, 35, 3) + 0.8 * vn(x, y, 12, 0) - 1.8 * smooth(12, 3, gd)
    lip = 1.7 * samp(FLR2, x, y) * np.exp(-(np.minimum(S, 0.0) / 2.4) ** 2) * (S < 0.5)
    hump = HUMP * samp(MOUND, x, y) * np.sqrt(np.clip(1 - (1 - np.clip(samp(MOUND_IN, x, y), 0, 30.0) / 30.0) ** 2, 0, 1))
    front = (snowm * rel_snow + (1 - snowm) * rel_soil) * (1 - inrock) - bulge - lip - hump
    D = 40.0 + 9.0 * vn(x, y, 60, 3)
    if A.door_wall > 0: D = D + (A.door_wall + 1.5 * vn(x, y, 30, 3) - D) * samp(NOOK, x, y)
    return dict(S=S, R=R, gd=gd, bedm=bedm, rkm=rkm, icem=icem, snowm=snowm, hard=hard_, crust=np.minimum(crust, 1), front=front, blk=blk, jnt=jnt, iced=dome(16.0),
                D=D, tap=0.36 * np.clip(samp(RL2, x, y), 5, 36), lump=(0.7 * snowm + 1.6 * (1 - snowm)) * (1 - 0.9 * samp(FLR2, x, y)))
def cavity(X, Y, z, f):
    """> 0 inside a tunnel at depth z"""
    lump = 1.6 * vn(X + 0.7 * z, Y + 0.4 * z, 28, 6) + 0.8 * vn(X - 0.5 * z, Y + 0.9 * z, 11, 7)
    return smin(f["S"] - f["tap"] * taper(z) + lump * f["lump"] * smooth(1.5, 9.0, z), f["D"] - z, 6.0)
ZS = np.concatenate([np.arange(-9.0, 3.0, 0.5), np.arange(3.0, 58.1, 2.0)])
def mc(vol, x0, y0, h):
    for sl in (np.s_[0], np.s_[-1], np.s_[:, 0], np.s_[:, -1], np.s_[:, :, 0], np.s_[:, :, -1]): vol[sl] = np.maximum(vol[sl], 0.5)
    V, F, _, _ = measure.marching_cubes(vol, 0.0)
    V = np.stack([x0 + V[:, 0] * h, y0 + V[:, 1] * h, np.interp(V[:, 2], np.arange(len(ZS)), ZS)], 1)
    n_ = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); c_ = V[F].mean(1); front = np.abs(n_[:, 2]) > 0.9 * np.linalg.norm(n_, axis=1) ; front &= c_[:, 2] < 2.5
    if n_[front][:, 2].sum() > 0: F = F[:, ::-1]                                                  # normals must face the air
    return V.astype(np.float32), F.astype(np.int32)

# the slab, a little wider than the level so its sides never show at the edge of the picture
TOPY = max(-20.0, float(SY.min()) - 60.0)
if VIEW[2] > 0.8 * LW and VIEW[3] > 0.8 * LH: BX0, BX1, BY0, BY1 = -12.0, LW + 12.0, TOPY, LH + 14.0
else: BX0, BX1, BY0, BY1 = max(-12.0, VIEW[0] - 70), min(LW + 12.0, VIEW[0] + VIEW[2] + 70), max(TOPY, VIEW[1] - 30), min(LH + 14.0, VIEW[1] + VIEW[3] + 110)
H = A.mesh
xs = np.arange(BX0, BX1 + 1e-6, H); ys = np.arange(BY0, BY1 + 1e-6, H)
vol = np.empty((len(xs), len(ys), len(ZS)), np.float32)
for i0 in range(0, len(xs), 128):                                                             # in strips, to keep memory down
    X, Y = np.meshgrid(xs[i0:i0 + 128], ys, indexing='ij'); f2 = fields(X, Y)
    for k, z in enumerate(ZS): vol[i0:i0 + 128, :, k] = smax(smax(f2["front"] - z, surf(X, z) - Y, 1.5), cavity(X, Y, z, f2), 1.0)
    del f2
V, F = mc(vol, BX0, BY0, H); del vol
print("slab", V.shape, F.shape, "%.0f s" % (time.time() - T0)); sys.stdout.flush()

def rock_attrs(f):
    """soil depth for the ground colours: under a stone in the snow it is earth, never the litter at the ground line"""
    rocky = np.maximum(f["rkm"], f["bedm"])
    return np.where(rocky > 0.02, np.maximum(f["gd"], 100.0), f["gd"])
def vattrs(V):
    f = fields(V[:, 0], V[:, 1])
    extra = dict(deep=samp(DEEP, V[:, 0], V[:, 1]) * smooth(2.0, 12.0, V[:, 2] - f["front"])) if A.deep else {}      # the cut face keeps its colour
    if A.deep and A.deep_floor: extra["deep"] = extra["deep"] * (1 - samp(FLR2, V[:, 0], V[:, 1]) * (1 - smooth(22.0, 32.0, V[:, 2])))      # and so does the floor, as far back as the sun falls on it
    return dict(**extra, hollow=samp(HOLLOW, V[:, 0], V[:, 1]) * smooth(4.0, 16.0, V[:, 2] - f["front"]), gd=f["gd"], gs=rock_attrs(f), rkm=f["rkm"], bedm=f["bedm"], icem=f["icem"] * (1 - samp(SNOWED, V[:, 0], V[:, 1]) * smooth(0.8, 4.0, V[:, 2] - f["front"])), lee=lee(V[:, 0], V[:, 1]), cav=smooth(0.8, 4.0, V[:, 2] - f["front"]), strata=f["hard"], crust=f["crust"], blk=f["blk"], jnt=f["jnt"], iced=f["iced"])

# The cut face stands a few units in front of or behind the z = 0 plane, and the camera has perspective, so
# everything is scaled toward the camera's axis by the face's own depth. The face then lands exactly on the map,
# and what lies behind it keeps level 1's perspective.
def aim(V, front=None):
    V = np.array(V, np.float64)
    if front is None: front = fields(V[:, 0], V[:, 1])["front"]
    k = (CAMD + np.clip(front, -12, 4)) / CAMD
    V[:, 0] = CAMX + (V[:, 0] - CAMX) * k; V[:, 1] = CAMY + (V[:, 1] - CAMY) * k
    return V

# ================================================================= Blender scene (materials as in terrain2.py)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
def BL(p): p = np.asarray(p, float); return np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)   # level (x, y down, z in) -> Blender
def mesh_np(name, Vb, Fb, mats, attrs=None, flat=False):
    Fb = np.asarray(Fb); nf, kk = Fb.shape
    me = bpy.data.meshes.new(name); me.vertices.add(len(Vb)); me.vertices.foreach_set("co", np.asarray(Vb, np.float32).ravel())
    me.loops.add(nf * kk); me.loops.foreach_set("vertex_index", np.ascontiguousarray(Fb, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set("loop_start", np.arange(0, nf * kk, kk, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(nf, kk, np.int32))
    for m in mats: me.materials.append(m)
    me.update(calc_edges=True); me.validate()
    if flat: me.shade_flat()
    else: me.shade_smooth()
    for k, v in (attrs or {}).items():
        a = me.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set("value", np.ascontiguousarray(np.broadcast_to(v, (len(Vb),)), np.float32))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
class Mat:
    """a Principled material with small helpers; texture coordinates are level units"""
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True; self.n = self.m.node_tree.nodes; self.l = self.m.node_tree.links
        self.b = self.n["Principled BSDF"]; self.out = [n for n in self.n if n.type == 'OUTPUT_MATERIAL'][0]; self.tc = self.n.new("ShaderNodeTexCoord")
    def bsdf(self):
        return self.n.new("ShaderNodeBsdfPrincipled")
    def put(self, b, names, val):
        for nm in names:
            if nm in b.inputs:
                if isinstance(val, (int, float)): b.inputs[nm].default_value = val
                elif isinstance(val, tuple): b.inputs[nm].default_value = (*val, 1) if b.inputs[nm].type == 'RGBA' and len(val) == 3 else val
                else: self.l.new(val, b.inputs[nm])
                return
    def set(self, names, val): self.put(self.b, names, val)
    def mapped(self, scale, rot=(0, 0, 0)):
        mp = self.n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale; mp.inputs["Rotation"].default_value = rot
        self.l.new(self.tc.outputs["Object"], mp.inputs["Vector"]); return mp.outputs["Vector"]
    def attr(self, name): a = self.n.new("ShaderNodeAttribute"); a.attribute_name = name; return a.outputs["Fac"]
    def img(self, file, scale, srgb=True):
        im = bpy.data.images.load(os.path.join(ASSETS, file), check_existing=True); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
        t = self.n.new("ShaderNodeTexImage"); t.image = im; t.projection = 'BOX'; t.projection_blend = 0.2
        self.l.new(self.mapped((scale, scale, scale)), t.inputs["Vector"]); return t.outputs["Color"]
    def noise(self, scale, detail=4.0, vec=None, rough=0.55):
        t = self.n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = rough
        self.l.new(vec if vec is not None else self.tc.outputs["Object"], t.inputs["Vector"]); return t.outputs["Fac"]
    def voronoi(self, scale, feature='F1', vec=None):
        t = self.n.new("ShaderNodeTexVoronoi"); t.feature = feature; t.inputs["Scale"].default_value = scale
        self.l.new(vec if vec is not None else self.tc.outputs["Object"], t.inputs["Vector"]); return t
    def warped(self, scale, amount):
        nz = self.n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 2.0; self.l.new(self.tc.outputs["Object"], nz.inputs["Vector"])
        s_ = self.n.new("ShaderNodeVectorMath"); s_.operation = 'SCALE'; s_.inputs["Scale"].default_value = amount; self.l.new(nz.outputs["Color"], s_.inputs[0])
        a_ = self.n.new("ShaderNodeVectorMath"); a_.operation = 'ADD'; self.l.new(self.tc.outputs["Object"], a_.inputs[0]); self.l.new(s_.outputs[0], a_.inputs[1]); return a_.outputs[0]
    def ramp(self, fac, stops):
        r = self.n.new("ShaderNodeValToRGB"); el = r.color_ramp.elements
        while len(el) < len(stops): el.new(0.5)
        for e, (p, c) in zip(el, stops): e.position = p; e.color = (*c, 1) if len(c) == 3 else c
        self.l.new(fac, r.inputs["Fac"]); return r.outputs["Color"]
    def math(self, op, a, b=None):
        m = self.n.new("ShaderNodeMath"); m.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: self.l.new(v, m.inputs[i])
        return m.outputs[0]
    def sstep(self, a, b, x):
        mr = self.n.new("ShaderNodeMapRange"); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs["From Min"].default_value = a; mr.inputs["From Max"].default_value = b
        self.l.new(x, mr.inputs["Value"]); return mr.outputs["Result"]
    def _mix(self, kind, fac, a, b, blend='MIX'):
        m = self.n.new("ShaderNodeMix"); m.data_type = kind; m.blend_type = blend
        for nm, v in (("Factor", fac), ("A", a), ("B", b)):
            sock = [s for s in m.inputs if s.name == nm and (s.type == ('VALUE' if nm == "Factor" or kind == 'FLOAT' else 'RGBA'))][0]
            if isinstance(v, (int, float)): sock.default_value = v
            elif isinstance(v, tuple): sock.default_value = (*v, 1)
            else: self.l.new(v, sock)
        return [s for s in m.outputs if s.type == ('VALUE' if kind == 'FLOAT' else 'RGBA')][0]
    def mix(self, fac, a, b): return self._mix('RGBA', fac, a, b)
    def lerp(self, fac, a, b): return self._mix('FLOAT', fac, a, b)
    def tint(self, col, rgb): return self._mix('RGBA', 1.0, col, rgb, 'MULTIPLY')
    def mixshader(self, fac, a, b):
        m = self.n.new("ShaderNodeMixShader"); self.l.new(a, m.inputs[1]); self.l.new(b, m.inputs[2])
        if isinstance(fac, (int, float)): m.inputs[0].default_value = fac
        else: self.l.new(fac, m.inputs[0])
        return m.outputs[0]
    def color(self, c): self.set(["Base Color"], c)
    def bump(self, layers, target=None):
        prev = None
        for h, strength, dist in layers:
            bp = self.n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = strength; bp.inputs["Distance"].default_value = dist; self.l.new(h, bp.inputs["Height"])
            if prev is not None: self.l.new(prev, bp.inputs["Normal"])
            prev = bp.outputs["Normal"]
        self.l.new(prev, (target or self.b).inputs["Normal"]); return prev
    def displace(self, height):
        d = self.n.new("ShaderNodeDisplacement"); d.space = 'OBJECT'; d.inputs["Midlevel"].default_value = 0.0; d.inputs["Scale"].default_value = 1.0
        self.l.new(height, d.inputs["Height"]); self.l.new(d.outputs[0], self.out.inputs["Displacement"]); self.m.displacement_method = 'BOTH'

# ---------------------------------------------------------------- one material for the whole cut: ground, snow and ice, blended by where a point is
T = Mat("terrain"); gd, gs, rkm, bedm, icem, cav, strat, crust, blk, jnt, iced = [T.attr(k) for k in ("gd", "gs", "rkm", "bedm", "icem", "cav", "strata", "crust", "blk", "jnt", "iced")]
def layer(name, mm, amp):
    s = UNIT_MM / mm; return T.img(name + "_diff.jpg", s, True), T.math('MULTIPLY', T.math('SUBTRACT', T.img(name + "_disp.jpg", s, False), 0.5), amp)
gdw = T.math('ADD', gs, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.012, 3.0), 0.5), 70.0))
c_a, d_a = layer("withered_grass", 2000, 1.2); c_b, d_b = layer("forrest_ground_01", 2000, 1.2)
f = T.sstep(0.50, 0.60, T.noise(0.03, 3.0)); col = T.mix(f, c_a, T.tint(c_b, (0.62, 0.62, 0.55))); dis = T.lerp(f, d_a, d_b)
c_h, d_h = layer("farm_soil", 1400, 1.6); f = T.sstep(3.0, 8.0, T.math('ADD', gs, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.15, 2.0), 0.5), 5.0)))
col = T.mix(f, col, T.tint(c_h, (0.36, 0.31, 0.28))); dis = T.lerp(f, dis, d_h)
c_s, d_s = layer("brown_mud_dry", 1300, 2.4); f = T.sstep(36.0, 70.0, gdw); col = T.mix(f, col, T.tint(c_s, (0.74, 0.72, 0.70))); dis = T.lerp(f, dis, d_s)
c_t, d_t = layer("brown_mud_rocks_01", 1300, 2.0); f = T.sstep(190.0, 270.0, gdw); col = T.mix(f, col, c_t); dis = T.lerp(f, dis, d_t)
c_u, d_u = layer("rocks_ground_02", 2000, 3.4); f = T.math('MULTIPLY', T.sstep(320.0, 400.0, gdw), 0.85); col = T.mix(f, col, c_u); dis = T.lerp(f, dis, d_u)
c_f, d_f = layer("farm_soil", 2000, 0.7); f = T.math('MULTIPLY', T.math('MULTIPLY', cav, T.sstep(6.0, 14.0, gd)), 0.7); col = T.mix(f, col, T.tint(c_f, (1.55, 1.45, 1.32))); dis = T.lerp(f, dis, d_f)
c_r, d_r = layer("rock_boulder_dry", 1800, 2.2); c_r = T.tint(c_r, T.mix(T.sstep(0.55, 1.0, rkm), (0.40, 0.34, 0.28), (0.74, 0.72, 0.70))); col = T.mix(T.sstep(0.25, 0.6, rkm), col, c_r); dis = T.lerp(rkm, dis, d_r)
c_k, d_k = layer("rock_face_04", 1100, 3.0); hs = T.n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 0.50; T.l.new(c_k, hs.inputs["Color"]); T.l.new(T.lerp(blk, 1.1, 1.9), hs.inputs["Value"])
jn = T.math('MULTIPLY', jnt, T.sstep(0.30, 0.55, T.noise(0.06, 2.0)))
c_k = T.mix(T.math('MULTIPLY', jn, 0.8), T.tint(hs.outputs["Color"], (0.90, 0.92, 0.96)), (0.03, 0.025, 0.02)); col = T.mix(bedm, col, c_k); dis = T.lerp(bedm, dis, d_k)
rocky = T.math('MAXIMUM', rkm, bedm)
hollow = T.attr("hollow"); col = T.mix(hollow, col, T.tint(col, (0.36, 0.31, 0.28)))
if A.deep: deep = T.attr("deep"); col = T.mix(deep, col, T.tint(col, DEEP_EARTH))
gb = T.bsdf(); T.put(gb, ["Base Color"], col); T.l.new(T.lerp(rocky, 0.9, 0.7), gb.inputs["Roughness"])
# snow: layers from separate falls, thin crusts, coarse sugar snow at the bottom, a little staining from the litter under it
grain = T.noise(2.2, 4.0); lumps = T.noise(0.22, 3.0); hoar = T.sstep(-42.0, -6.0, gd)
chipv = T.voronoi(0.09, 'F1', T.warped(0.05, 14.0)); chs = T.n.new("ShaderNodeSeparateColor"); T.l.new(chipv.outputs["Color"], chs.inputs[0]); streak = T.math('ADD', T.math('MULTIPLY', chs.outputs[0], 0.7), T.math('MULTIPLY', chipv.outputs["Distance"], 0.5))
sc_ = T.mix(strat, (0.93, 0.95, 0.985), (0.86, 0.89, 0.945)); sc_ = T.mix(T.math('MULTIPLY', crust, 0.30), sc_, (0.64, 0.72, 0.82))
sc_ = T.mix(T.math('MULTIPLY', T.math('MULTIPLY', T.sstep(-18.0, 0.0, gd), T.sstep(0.35, 0.7, T.noise(0.12, 3.0))), 0.55), sc_, (0.74, 0.66, 0.52))
ds = T.math('ADD', T.math('MULTIPLY', T.math('SUBTRACT', lumps, 0.5), 0.8), T.math('MULTIPLY', T.math('SUBTRACT', grain, 0.5), T.lerp(hoar, T.lerp(strat, 0.55, 0.2), 1.0)))
ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', streak, 0.5), 0.9), T.math('SUBTRACT', 1.0, cav)))
bw = T.n.new("ShaderNodeRGBToBW"); T.l.new(T.img("snow_02_diff.jpg", UNIT_MM / 600), bw.inputs[0])                    # only the fine speckle of the scan, not its marks
gr = T.n.new("ShaderNodeMapRange"); gr.inputs["From Min"].default_value = 0.35; gr.inputs["From Max"].default_value = 0.43; gr.inputs["To Min"].default_value = 0.90; gr.inputs["To Max"].default_value = 1.08; T.l.new(bw.outputs[0], gr.inputs["Value"])
sc_ = T.tint(sc_, gr.outputs["Result"])
ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', T.img("snow_02_disp.jpg", UNIT_MM / 900, False), 0.5), 2.6), T.math('SUBTRACT', 1.0, T.math('MULTIPLY', cav, 0.5))))
sc_ = T.mix(T.math('MULTIPLY', cav, 0.75), sc_, T.tint(sc_, (0.80, 0.89, 1.0)))
scoop = T.voronoi(0.085, 'SMOOTH_F1', T.warped(0.06, 10.0)).outputs["Distance"]; ds = T.math('ADD', ds, T.math('MULTIPLY', T.math('MULTIPLY', T.math('SUBTRACT', scoop, 0.45), 2.6), cav))
sc_ = T.mix(hollow, sc_, T.tint(sc_, (0.55, 0.63, 0.78)))
if A.deep: sc_ = T.mix(deep, sc_, T.tint(sc_, DEEP_SNOW))
sc_ = T.mix(T.attr("lee"), sc_, T.tint(sc_, (0.56, 0.68, 0.88)))
sb = T.bsdf(); T.put(sb, ["Base Color"], sc_); T.put(sb, ["Roughness"], 0.78); T.put(sb, ["Specular IOR Level"], 0.3); T.put(sb, ["Subsurface Weight", "Subsurface"], 1.0)
T.put(sb, ["Subsurface Radius"], (0.7, 1.0, 1.5)); T.put(sb, ["Subsurface Scale"], 1.0); sb.subsurface_method = 'BURLEY'
T.bump([(T.noise(6.0, 2.0), 0.25, 0.25)], sb)
# refrozen meltwater ice: lemmings cannot dig it
cloud = T.sstep(0.35, 0.75, T.noise(0.035, 2.0)); ic = T.mix(cloud, (0.07, 0.21, 0.33), (0.19, 0.39, 0.53)); ic = T.mix(T.math('MULTIPLY', T.sstep(0.9, 0.0, iced), cav) if A.blue else T.sstep(0.9, 0.0, iced), ic, (0.50, 0.70, 0.82))
veil = T.sstep(0.62, 0.80, T.noise(0.9, 3.0, T.mapped((0.05, 0.05, 0.012), (0.5, 0.3, 0.2)))); ic = T.mix(T.math('MULTIPLY', veil, 0.55), ic, (0.80, 0.90, 0.95))
crk = T.math('MULTIPLY', T.sstep(0.006, 0.0, T.voronoi(0.017, 'DISTANCE_TO_EDGE', T.warped(0.012, 150.0)).outputs["Distance"]), T.sstep(0.35, 0.6, T.noise(0.05, 2.0))); ic = T.mix(T.math('MULTIPLY', crk, 0.6), ic, (0.90, 0.95, 0.98))
bub = T.math('MULTIPLY', T.sstep(0.16, 0.08, T.voronoi(0.9, 'F1', T.mapped((1.0, 1.0, 0.3))).outputs["Distance"]), T.sstep(0.5, 0.65, T.noise(0.1, 2.0))); ic = T.mix(T.math('MULTIPLY', bub, 0.8), ic, (0.95, 0.97, 0.98))
ib = T.bsdf(); T.put(ib, ["Base Color"], ic); T.put(ib, ["Roughness"], 0.07); T.put(ib, ["Subsurface Weight", "Subsurface"], 1.0); T.put(ib, ["Subsurface Radius"], (5.0, 12.0, 20.0)); T.put(ib, ["Subsurface Scale"], 1.0)
ib.subsurface_method = 'BURLEY'; T.put(ib, ["Coat Weight", "Clearcoat"], 1.0); T.put(ib, ["Coat Roughness", "Clearcoat Roughness"], 0.04)
di = T.math('ADD', T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.06, 2.0), 0.5), 1.8), T.math('MULTIPLY', T.voronoi(0.10, 'SMOOTH_F1').outputs["Distance"], 1.4))
T.bump([(T.noise(0.5, 3.0), 0.10, 0.6), (crk, 0.25, 0.3)], ib)
snowf = T.math('SUBTRACT', 1.0, T.sstep(-1.5, 1.0, T.math('ADD', gd, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.4, 2.0), 0.5), 3.0))))
snowf = T.math('MULTIPLY', snowf, T.math('SUBTRACT', 1.0, T.sstep(0.45, 0.70, rocky)))          # stone lying in the snow is stone
icef = T.sstep(0.35, 0.65, T.math('ADD', icem, T.math('MULTIPLY', T.math('SUBTRACT', T.noise(0.25, 2.0), 0.5), 0.3)))
sh = T.mixshader(icef, T.mixshader(snowf, gb.outputs[0], sb.outputs[0]), ib.outputs[0]); T.l.new(sh, T.out.inputs["Surface"])
T.displace(T.lerp(icef, T.lerp(snowf, dis, ds), di))
att = vattrs(V); slab_ob = mesh_np("slab", BL(aim(V)), F, [T.m], att)
del att

# ---- the snowfield behind the cut
gx, gz = np.meshgrid(np.linspace(-1500, 1980, 420), 54 + np.linspace(0, 1, 260) ** 2.4 * 5200, indexing='ij'); gy = surf(np.clip(gx, 0.3, LW - 0.3), gz) - 60 * vn(gx, gz, 900, 4) * smooth(400, 2500, gz)
ii, jj = np.meshgrid(np.arange(419), np.arange(259), indexing='ij'); v0 = (ii * 260 + jj).ravel()
field_ob = mesh_np("field", BL(np.stack([gx, gy, gz], -1).reshape(-1, 3)), np.stack([v0, v0 + 1, v0 + 261, v0 + 260], 1), [T.m], dict(gd=-300.0, gs=-300.0, rkm=0.0, bedm=0.0, icem=0.0, cav=1.0, strata=0.5, crust=0.0))

# ---- small helpers
def tube(pts, radii, n=8):
    pts = np.asarray(pts, float); m = len(pts); radii = np.broadcast_to(np.asarray(radii, float), (m,))
    t = np.gradient(pts, axis=0); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); ang = np.linspace(0, 2 * np.pi, n, endpoint=False); rings_ = []
    for i in range(m):
        a = np.cross(t[i], np.array([0.31, 0.2, 0.93])); a /= np.linalg.norm(a); b = np.cross(t[i], a)
        rings_.append(pts[i] + radii[i] * (np.cos(ang)[:, None] * a + np.sin(ang)[:, None] * b))
    Vt = np.concatenate(rings_ + [pts[:1], pts[-1:]]); Ft = []
    for i in range(m - 1):
        for j in range(n):
            a0 = i * n + j; a1 = i * n + (j + 1) % n; Ft.append((a0, a1, a1 + n)); Ft.append((a0, a1 + n, a0 + n))
    for j in range(n): Ft.append((m * n, (j + 1) % n, j)); Ft.append((m * n + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n))
    return Vt, np.array(Ft)
def merged(parts):
    Vs, Fs, off = [], [], 0
    for v, f in parts: Vs.append(v); Fs.append(f + off); off += len(v)
    return np.concatenate(Vs), np.concatenate(Fs)
def curves_obj(name, P, R, mat_):
    n, k = P.shape[:2]; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    q_ = P[:, 0, :].copy(); rnd = np.modf(np.abs(np.sin(q_[:, 0] * 12.9898 + q_[:, 1] * 78.233 + q_[:, 2] * 37.719) * 43758.5453))[0]      # the same blade gets the same colour in every view
    root = fields(q_[:, 0], q_[:, 1])["front"]
    Pa = np.stack([aim(P[i], np.full(k, root[i])) for i in range(n)])
    cu.attributes["position"].data.foreach_set("vector", BL(Pa).reshape(-1, 3).ravel().astype(np.float32))
    ra = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT"); ra.data.foreach_set("value", R.ravel().astype(np.float32))
    a_ = cu.attributes.new("rnd", "FLOAT", "CURVE"); a_.data.foreach_set("value", rnd.astype(np.float32))
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); cu.materials.append(mat_); return ob
S1 = S2[::2, ::2]
def col_edges(x):
    """floors and ceilings of every tunnel crossed by the vertical line at x"""
    s = S1[:, int(np.clip(x, 0, LW - 1))] > 0; d = np.diff(s.astype(np.int8)); return np.where(d == -1)[0] + 0.75, np.where(d == 1)[0] + 0.75
def f1(x, y): return {k: float(np.ravel(v)[0]) for k, v in fields(np.array([x]), np.array([y])).items()}
def in_view(x, y, m=40): return (BX0 - m < x < BX1 + m) and (BY0 - m < y < BY1 + m)
bm_ = bmesh.new(); bmesh.ops.create_icosphere(bm_, subdivisions=2, radius=1.0); ICO_V = np.array([v.co[:] for v in bm_.verts]); ICO_F = np.array([[v.index for v in f.verts] for f in bm_.faces]); bm_.free()
def lump_mesh(c, r, squash=(1, 1, 1), rough=0.22, seed=0):
    g_ = np.random.default_rng(seed); d = g_.normal(size=(4, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); ph = g_.uniform(0, 6.28, 4)
    k = 1 + rough * sum(np.cos(ICO_V @ d[i] * (1.5 + i) + ph[i]) for i in range(4)) / 2.2
    q, _ = np.linalg.qr(g_.normal(size=(3, 3))); c = aim(np.array([c], float))[0]
    return (ICO_V * k[:, None] * np.array(squash) * r) @ q.T + c, ICO_F
GL_MIN = float(GL.min()); HAS_SOIL = bool((back == BP.SOIL).any())
# ---- stones in the soil: they stick out of the cut and lie in the tunnel floors
parts, tints = [], []
if HAS_SOIL:
    for _ in range(int(2600 * LW / 480)):
        x = rng.uniform(3, LW - 3); y = rng.uniform(GL_MIN + 14, LH - 50); r = float(np.clip(rng.lognormal(0.75, 0.55), 0.9, 8.0)); u_ = rng.random(6)
        if not in_view(x, y): continue
        p = f1(x, y); depth = max(p["gd"], 0.0) / 440.0
        if u_[0] > 0.10 + 0.55 * depth ** 1.5 or p["S"] > -(r + 2) or p["R"] < 3 or p["gd"] < 10: continue
        parts.append(lump_mesh((x, y, p["front"] + r * (-0.05 + 0.55 * u_[1])), r, (1, 0.55 + 0.35 * u_[2], 0.7 + 0.3 * u_[3]), seed=int(u_[4] * 1e9))); tints.append(0.55 + 0.6 * u_[5])
    for x in np.arange(40, LW - 10, 1.7):
        for yf in col_edges(x)[0]:
            u_ = rng.random(7); r = float(np.clip(np.exp(0.3 + 0.5 * rng.normal()), 0.7, 4.0))
            if u_[0] > 0.2 or not in_view(x, yf): continue
            z = 2 + 28 * u_[1]; p = f1(x, yf - 3)
            if f1(x, yf + 3)["gd"] < 20: continue
            if A.deep and float(samp(DEEP, [x], [yf - 1.0])[0]) > 0.3: continue        # it would shine out of the dark (left out only now, so every other stone is as before)
            parts.append(lump_mesh((x, yf - p["tap"] * taper(z) - r * (0.2 + 0.5 * u_[2]), z), r, (1, 0.5 + 0.3 * u_[3], 1), seed=int(u_[4] * 1e9))); tints.append(0.6 + 0.5 * u_[5])
if parts:
    Vs, Fs = merged(parts); tv = np.repeat(np.array(tints), len(ICO_V))
    st = Mat("stones"); sc2 = UNIT_MM / 1800 * 2.2; cst = st.tint(st.img("rock_boulder_dry_diff.jpg", sc2), st.ramp(st.attr("tint"), [(0.5, (0.34, 0.30, 0.26)), (1.2, (0.80, 0.78, 0.74))]))
    st.color(cst); st.set(["Roughness"], 0.72); st.bump([(st.img("rock_boulder_dry_disp.jpg", sc2, False), 0.8, 0.8)])
    mesh_np("stones", BL(Vs), Fs, [st.m], dict(tint=tv))
print("stones", len(parts)); sys.stdout.flush()
# ---- crumbs: clods of earth on the floors of the earth tunnels
parts = []; at = []
for x in np.arange(30, LW - 6, 1.1):
    for yf in col_edges(x)[0]:
        u_ = rng.random(5); r = float(np.clip(np.exp(-0.1 + 0.5 * rng.normal()), 0.35, 2.4))
        if u_[0] > 0.22 or not in_view(x, yf) or f1(x, yf + 3)["gd"] < 6: continue
        if A.deep and float(samp(DEEP, [x], [yf - 1.0])[0]) > 0.3: continue            # as for the stones
        z = 1.5 + 30.5 * u_[1]; p = f1(x, yf - 3)
        parts.append(lump_mesh((x, yf - p["tap"] * taper(z) - r * 0.12, z), r, (1.3, 0.45 + 0.3 * u_[2], 1.2), 0.42, seed=int(u_[3] * 1e9))); at.append(120.0)
if parts:
    Vs, Fs = merged(parts); g_ = np.repeat(np.array(at), len(ICO_V))
    mesh_np("crumbs", BL(Vs), Fs, [T.m], dict(gd=g_, gs=g_, rkm=0.0, bedm=0.0, icem=0.0, cav=1.0, strata=0.4, crust=0.0))

# ---- the pool: still water in a hollow of the ground, cut through like the rest
wlab, nw = label(water)
for n in range(1, nw + 1):
    jj_, ii_ = np.nonzero(wlab == n)
    x0, x1, y0, y1 = ii_.min() * 0.5, (ii_.max() + 1) * 0.5, jj_.min() * 0.5, (jj_.max() + 1) * 0.5
    if not in_view((x0 + x1) / 2, y0): continue
    Wsd = gaussian_filter(sd(wlab == n), 1.0)
    wx0, wy0 = x0 - 6.0, y0 - 3.0; X, Y = np.meshgrid(np.arange(wx0, x1 + 6.0, 1.0), np.arange(wy0, y1 + 8.0, 1.0), indexing='ij'); f2 = fields(X, Y)
    near = samp(Wsd, X, Y)
    vol = np.empty(X.shape + (len(ZS),), np.float32)
    in_hard = float(np.median(np.isin(back[wlab == n], (BP.ICE, BP.STONE)))) > 0.5; murky = A.murk > 0 and in_hard      # a hollow in stone shows its dark back wall through clear water just as one in ice does
    top_ = (lambda x, z: y0 + 1.5 * vn(x + 31.0 * n, 1.7 * z, 9.0, 4) + 0.9 * vn(x, 2.3 * z + 17.0 * n, 4.6, 5)) if murky else (lambda x, z: y0)      # --murk: a surface with ripples on it
    for k, z in enumerate(ZS): vol[:, :, k] = np.maximum(np.maximum(np.maximum(-cavity(X, Y, z, f2) - 0.6, top_(X, z) - Y), 1.2 - z), -near - 1.0)
    Vw, Fw = mc(vol, wx0, wy0, 1.0)
    in_snow = float(np.median(ground[wlab == n] == BP.SNOW)) > 0.5
    wat = Mat("water%d" % n); wat.color((0.80, 0.93, 0.90)); wat.set(["Roughness"], 0.02); wat.set(["Transmission Weight", "Transmission"], 1.0); wat.set(["IOR"], 1.33)
    wat.bump([(wat.noise(0.35, 2.0, wat.mapped((1.0, 0.6, 1.0))), 0.05, 1.0)])
    seen = wat.b.outputs[0]
    if murky:                                         # seen through clear water, a square hollow in ice looks like an empty box: so the water is cloudy where it is cut, light near its surface and dark at the bottom
        geo_ = wat.n.new("ShaderNodeNewGeometry"); nrm_ = wat.n.new("ShaderNodeSeparateXYZ"); wat.l.new(geo_.outputs["True Normal"], nrm_.inputs[0])
        pos_ = wat.n.new("ShaderNodeSeparateXYZ"); wat.l.new(wat.tc.outputs["Object"], pos_.inputs[0])
        cut_ = wat.sstep(0.55, 0.85, wat.math('ABSOLUTE', nrm_.outputs["Y"]))        # 1 where the water is cut through, 0 on its surface
        sunk_ = wat.math('SUBTRACT', wat.math('MULTIPLY', pos_.outputs["Z"], -1.0), y0)                                                                 # level units below the surface
        down_ = wat.math('ADD', wat.math('DIVIDE', sunk_, y1 - y0), wat.math('MULTIPLY', wat.math('SUBTRACT', wat.noise(0.05, 3.0), 0.5), 0.45))          # 0 at the surface, 1 at the bottom, unevenly
        ray_ = wat.n.new("ShaderNodeCombineXYZ"); wat.l.new(wat.math('SUBTRACT', pos_.outputs["X"], wat.math('MULTIPLY', sunk_, 0.443)), ray_.inputs[0]); ray_.inputs[1].default_value = 5.0 * n      # light slanting down through the water, the way the sun stands
        beam_ = wat.math('MULTIPLY', wat.sstep(0.50, 0.72, wat.noise(0.16, 2.0, ray_.outputs[0])), wat.sstep(1.0, 0.0, down_))
        silt = wat.n.new("ShaderNodeBsdfDiffuse"); deep_ = wat.ramp(down_, [(0.0, (0.120, 0.360, 0.360)), (0.30, (0.040, 0.190, 0.215)), (1.0, (0.006, 0.050, 0.075))])
        wat.l.new(wat.mix(wat.math('MULTIPLY', beam_, 0.40), deep_, (0.300, 0.600, 0.580)), silt.inputs["Color"])
        seen = wat.mixshader(wat.math('MULTIPLY', cut_, A.murk), seen, silt.outputs[0])
        pale = Mat("waterline%d" % n); pale.color((0.55, 0.80, 0.80)); pale.set(["Roughness"], 0.25)          # the bright edge where the surface meets the cut
        xl_ = np.linspace(x0 + 0.4, x1 - 0.4, max(12, int(x1 - x0))); rl_ = 0.30 + 0.30 * vn(xl_, np.full(xl_.shape, 7.0 * n), 7.0, 4)
        Vl, Fl = tube(np.stack([xl_, top_(xl_, np.full(xl_.shape, 1.2)) + 0.1, np.full(xl_.shape, 1.0)], 1), rl_)
        mesh_np("waterline%d" % n, BL(aim(Vl)), Fl, [pale.m])
    lp = wat.n.new("ShaderNodeLightPath"); tr = wat.n.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (0.75, 0.9, 0.85, 1)
    wat.l.new(wat.mixshader(lp.outputs["Is Shadow Ray"], seen, tr.outputs[0]), wat.out.inputs["Surface"])
    va = wat.n.new("ShaderNodeVolumeAbsorption"); va.inputs["Color"].default_value = (0.42, 0.74, 0.70, 1); va.inputs["Density"].default_value = 0.022; wat.l.new(va.outputs[0], wat.out.inputs["Volume"])
    if in_snow:                                       # against white snow, clear water reads as ice: make it deeper, the same murky green
        va.inputs["Color"].default_value = (0.40, 0.45, 0.30, 1); va.inputs["Density"].default_value = 0.072
    if murky: va.inputs["Color"].default_value = (0.22, 0.50, 0.52, 1); va.inputs["Density"].default_value = 0.060      # meltwater in ice: a cold blue-green
    if A.water:                                       # chosen by hand for this level
        r_, g_, b_, d_ = [float(v) for v in A.water.split(",")]
        va.inputs["Color"].default_value = (r_, g_, b_, 1); va.inputs["Density"].default_value = d_
    mesh_np("water%d" % n, BL(aim(Vw)), Fw, [wat.m], flat=False)

# ---- the way home: a small weathered red door in the back wall
def door_at(ex_x, ex_floor):
    floors = col_edges(ex_x)[0]
    fy = float(floors[np.argmin(np.abs(floors - ex_floor))]) if len(floors) else float(ex_floor)
    p = f1(ex_x, fy - 12); dz = p["D"] - 4.0
    ex_x = float(aim(np.array([[ex_x, fy - 12.0, 0.0]]), np.array([p["front"]]))[0, 0]); fy = fy - p["tap"] * taper(dz)
    k_ = CAMD / (CAMD + dz - 2.2)                                        # where the door's front face falls in the picture
    DOOR.update(cx=CAMX + (ex_x - CAMX) * k_, sill=CAMY + (fy + 0.5 - CAMY) * k_, r=10.0 * k_, spring=CAMY + (fy + 0.5 - 16.0 - CAMY) * k_)
    door = Mat("door"); door.color(door.ramp(door.noise(0.7, 5.0, door.mapped((1.4, 0.2, 0.12))), [(0.3, (0.30, 0.030, 0.022)), (0.7, (0.55, 0.075, 0.05))])); door.set(["Roughness"], 0.55)
    door.bump([(door.noise(1.0, 3.0, door.mapped((0.42, 0.42, 0.02))), 0.5, 0.6)])
    ang = np.linspace(0, np.pi, 17); hw_, hh_ = 10.0, 16.0
    def arch(g): return [(-hw_ - g, 0.0), (-hw_ - g, -hh_)] + [(-(hw_ + g) * math.cos(a), -hh_ - (hw_ + g) * math.sin(a)) for a in ang[1:-1]] + [(hw_ + g, -hh_), (hw_ + g, 0.0)]
    def slab_from(prof, x0, y0, z0, z1):
        n = len(prof); fr = [(x0 + px, y0 + py, z0) for px, py in prof]; bk = [(x0 + px, y0 + py, z1) for px, py in prof]
        faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        me = bpy.data.meshes.new("d"); me.from_pydata(BL(np.array(fr + bk)).tolist(), [], faces); me.update(); return me
    frame = Mat("frame"); frame.color((0.09, 0.065, 0.045)); frame.set(["Roughness"], 0.85)
    fob = bpy.data.objects.new("doorframe", slab_from(arch(1.6), ex_x, fy + 0.6, dz - 1.2, dz + 8)); sc.collection.objects.link(fob); fob.data.materials.append(frame.m)
    pale = Mat("paleframe"); pale.color((0.66, 0.60, 0.47)); pale.set(["Roughness"], 0.8)      # a pale stone surround, so the door is found at a glance
    pob = bpy.data.objects.new("doorsurround", slab_from(arch(4.0), ex_x, fy + 0.6, dz - 0.6, dz + 8)); sc.collection.objects.link(pob); pob.data.materials.append(pale.m)
    brass = Mat("brass"); brass.color((0.75, 0.55, 0.18)); brass.set(["Metallic"], 1.0); brass.set(["Roughness"], 0.28)
    swing = {"closed": 0.0, "ajar": 28.0, "open": 68.0}[A.door]
    if swing == 0.0:
        ob = bpy.data.objects.new("door", slab_from(arch(0.0), ex_x, fy + 0.5, dz - 2.2, dz + 8)); sc.collection.objects.link(ob); ob.data.materials.append(door.m)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1.1, location=tuple(BL(np.array([ex_x + 6.2, fy - 13.0, dz - 3.0])))); bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass.m)
    else:
        th_ = math.radians(swing); hx_ = ex_x - hw_; zh_ = dz - 0.8; TL = 1.4
        def leaf(px, py, w): u = px + hw_; return (hx_ + u * math.cos(th_) + w * math.sin(th_), fy + 0.5 + py, zh_ + w * math.cos(th_) - u * math.sin(th_))
        prof = arch(0.0); n_ = len(prof); Vd = [leaf(px, py, -TL) for px, py in prof] + [leaf(px, py, 0.0) for px, py in prof]
        faces = [tuple(range(n_)), tuple(range(2 * n_ - 1, n_ - 1, -1))] + [(i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i) for i in range(n_)]
        me = bpy.data.meshes.new("leaf"); me.from_pydata(BL(np.array(Vd)).tolist(), [], faces); me.update(); ob = bpy.data.objects.new("door", me); sc.collection.objects.link(ob); ob.data.materials.append(door.m)
        kx, ky, kz = leaf(5.2, -11.0, -TL - 0.8); bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=1.1, location=tuple(BL(np.array([kx, fy - 11.5, kz])))); bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass.m)
        # the way in: a niche cut into the frame, lined with warm lamplit earth, and a little of that light on the ground outside
        cut = bpy.data.objects.new("doorcut", slab_from(arch(-0.2), ex_x, fy + 0.5, dz - 3.0, dz + 6.4)); sc.collection.objects.link(cut); cut.hide_render = True; cut.display_type = 'WIRE'
        for ob_ in (fob, pob):
            mod = ob_.modifiers.new("way in", 'BOOLEAN'); mod.operation = 'DIFFERENCE'; mod.object = cut; mod.solver = 'EXACT'
        glow = Mat("homeglow"); em = glow.n.new("ShaderNodeEmission"); gr_ = glow.n.new("ShaderNodeTexGradient"); gr_.gradient_type = 'SPHERICAL'; mpg = glow.n.new("ShaderNodeMapping"); tcg = glow.n.new("ShaderNodeTexCoord")
        mpg.inputs["Location"].default_value = tuple(-np.asarray(BL(np.array([ex_x, fy - 6.0, dz + 1.3]))) / np.array([13.0, 13.0, 18.0])); mpg.inputs["Scale"].default_value = (1 / 13.0, 1 / 13.0, 1 / 18.0)
        glow.l.new(tcg.outputs["Object"], mpg.inputs["Vector"]); glow.l.new(mpg.outputs["Vector"], gr_.inputs["Vector"]); rmp = glow.n.new("ShaderNodeValToRGB"); glow.l.new(gr_.outputs["Fac"], rmp.inputs["Fac"])
        rmp.color_ramp.elements[0].position = 0.0; rmp.color_ramp.elements[0].color = (0.30, 0.09, 0.02, 1); rmp.color_ramp.elements[1].position = 0.9; rmp.color_ramp.elements[1].color = (1.0, 0.52, 0.13, 1)
        glow.l.new(rmp.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = 1.05; glow.l.new(em.outputs[0], glow.out.inputs["Surface"])
        bob = bpy.data.objects.new("homeback", slab_from(arch(-0.2), ex_x, fy + 0.5, dz + 1.0, dz + 1.4)); sc.collection.objects.link(bob); bob.data.materials.append(glow.m)
        hl = bpy.data.lights.new("home", 'POINT'); hl.energy = 9000.0 * (0.45 if swing < 40 else 1.0); hl.color = (1.0, 0.62, 0.28); hl.shadow_soft_size = 2.5
        ho = bpy.data.objects.new("home", hl); ho.location = tuple(BL(np.array([ex_x + 1.0, fy - 9.0, dz - 0.5]))); sc.collection.objects.link(ho); ho.visible_camera = False
ex = bpj["door"]
DOOR = {}
_before = set(bpy.data.objects)
if in_view(ex["x"], ex["y"]): door_at(float(ex["x"]), float(ex["y"]))
DOOR_OBJS = [o for o in bpy.data.objects if o not in _before]

# ---- dry sedge and roots
K = 8
def strand(p0, d, L, bend, wob=0.0, seed=0):
    g_ = np.random.default_rng(seed); p = [np.array(p0, float)]; d = np.array(d, float); d /= np.linalg.norm(d)
    for k in range(1, K): d = d + np.array(bend) + (g_.normal(0, wob, 3) if wob else 0); d /= np.linalg.norm(d); p.append(p[-1] + d * L / (K - 1))
    return p
def taper_r(r0, tip=0.2): return r0 * (1 - (1 - tip) * np.arange(K) / (K - 1))
def litter_at(x, y):
    """True where snow lies on soil: the only place the dead grass and surface roots belong"""
    return in_ground(x, y - 6) != BP.SOIL and in_ground(x, y + 6) == BP.SOIL
def in_ground(x, y): return int(ground[int(np.clip(y * 2, 0, GH - 1)), int(np.clip(x * 2, 0, GW - 1))])
def in_drop(pts):
    """--deep: whether a strand hangs into a fatal drop, where it would lie pale across the dark"""
    if not A.deep: return False
    q = np.array(pts); return bool(((samp(DEEP, q[:, 0], q[:, 1]) > 0.3) & (samp(S2, q[:, 0], q[:, 1]) > 0)).any())
straw = Mat("straw"); straw.color(straw.ramp(straw.attr("rnd"), [(0.0, (0.20, 0.15, 0.08)), (0.45, (0.50, 0.40, 0.20)), (1.0, (0.74, 0.64, 0.40))])); straw.set(["Roughness"], 0.55)
gp, gr = [], []
for x in np.arange(8, LW - 8, 0.5):                                                        # tufts on floors that lie at the ground line
    for yf in col_edges(x)[0]:
        u_ = rng.random(6)
        if abs(yf - np.interp(x, GX, GL)) > 12 or u_[0] > 0.75 or not in_view(x, yf): continue
        z = 2 + 34 * u_[1]; p = f1(x, yf - 3); az = 6.283 * u_[2]; lean = 0.15 + 1.15 * u_[3]; L = 5 + 14 * u_[4]
        st_ = strand((x, yf - p["tap"] * taper(z) + 0.5, z), (math.cos(az) * lean, -1.0, math.sin(az) * lean * 0.6), L, (math.cos(az) * 0.1, 0.16, 0))
        if A.deep_by and in_drop(st_): continue                                            # a bump of the drop's own wall at the ground line is no floor: its blades would lie pale across the dark
        gp.append(st_); gr.append(taper_r(0.16 + 0.18 * u_[5]))
if HAS_SOIL:
    for _ in range(int(900 * LW / 480)):                                                   # the mat of dead grass, seen in section along the ground line
        u_ = rng.random(7); x = 2 + (LW - 4) * u_[0]; g = float(np.interp(x, GX, GL)); y = g - 3.5 + 6 * u_[1]
        if not in_view(x, y) or not litter_at(x, g): continue
        p = f1(x, y)
        if p["S"] > -1.0 or p["R"] < 1.0: continue
        sgn = -1 if u_[2] < 0.5 else 1; st_ = strand((x, y, p["front"] - 0.1), (sgn, -0.5 + 0.75 * u_[3], -0.35), 6 + 16 * u_[4], (0, 0.05, 0.03), 0.12, seed=int(u_[5] * 1e9))
        if not in_drop(st_): gp.append(st_); gr.append(taper_r(0.16 + 0.16 * u_[6]))
for _ in range(90):                                                                        # sedge standing through the snow up top
    x = rng.uniform(-200, LW + 200); z = rng.uniform(1.5, 420); y0_ = float(surf(np.array([np.clip(x, 0.3, LW - 0.3)]), np.array([z]))[0]); az = rng.uniform(0, 6.283); lean = rng.uniform(0.05, 0.5)
    st_ = strand((x, y0_ + 1.0, z), (math.cos(az) * lean + 0.15, -1.0, math.sin(az) * lean), rng.uniform(8, 30), (0.05, 0.07, 0)); rt_ = taper_r(rng.uniform(0.3, 0.55), 0.25)
    if A.pit and z < 46.0 and 0 <= x < LW and air2[int((y0_ + 6.0) * 2), int(x * 2)]: continue                # --pit: in front of a pit's back wall there is no snow for it to stand in
    gp.append(st_); gr.append(rt_)
if gp: curves_obj("grass", np.array(gp), np.array(gr), straw.m)
rootm = Mat("root"); rootm.color(rootm.ramp(rootm.attr("rnd"), [(0.0, (0.07, 0.05, 0.035)), (0.6, (0.20, 0.14, 0.085)), (1.0, (0.36, 0.27, 0.16))])); rootm.set(["Roughness"], 0.65)
rp, rr_ = [], []
for x in np.arange(30, LW - 6, 0.9):                                                       # rootlets hanging from the roofs of the earth tunnels
    for yc in col_edges(x)[1]:
        u_ = rng.random(7)
        g = float(np.interp(x, GX, GL))
        if yc < g + 6 or u_[0] > 0.5 or not in_view(x, yc) or in_ground(x, yc - 4) != BP.SOIL: continue
        z = 2 + 34 * u_[1]; p = f1(x, yc + 3); L = (4 + 22 * u_[2]) * (1.6 - min(1.0, (yc - g) / 300.0))
        st_ = strand((x, yc + p["tap"] * taper(z) - 0.8, z), (0.6 * (u_[3] - 0.5), 1.0, 0.4 * (u_[4] - 0.5)), L, (0, 0.25, 0), 0.26, seed=int(u_[5] * 1e9))
        if not in_drop(st_): rp.append(st_); rr_.append(taper_r(0.12 + 0.3 * u_[6], 0.15))
if HAS_SOIL:
    for _ in range(int(460 * LW / 480)):                                                   # roots showing in the cut face, thinning with depth
        u_ = rng.random(7); x = 4 + (LW - 8) * u_[0]; g = float(np.interp(x, GX, GL)); y = g + 4 - 70.0 * math.log(max(u_[1], 1e-6))
        if y > LH - 110 or not in_view(x, y): continue
        p = f1(x, y)
        if p["S"] > -2.5 or p["R"] < 1.5 or in_ground(x, y) != BP.SOIL: continue
        d = np.array([2.4 * (u_[2] - 0.5), 0.1 + 1.1 * u_[3], -0.25]); st_ = strand((x, y, p["front"] + 0.2), d, 8 + 38 * u_[4], (0, 0.10, 0.02), 0.34, seed=int(u_[5] * 1e9))
        if not in_drop(st_): rp.append(st_); rr_.append(taper_r(0.10 + 0.30 * u_[6] ** 2, 0.2))
if rp: curves_obj("roots", np.array(rp), np.array(rr_), rootm.m)
print("scene built %.0f s" % (time.time() - T0)); sys.stdout.flush()

# ---- light: a photographed winter sky for the soft light and the background, and a low sun from the upper left in front
SUND = Vector((0.35, 0.50, -0.79)).normalized()
wld = sc.world or bpy.data.worlds.new("w"); sc.world = wld; wld.use_nodes = True; wt = wld.node_tree
for nd in list(wt.nodes): wt.nodes.remove(nd)
wo = wt.nodes.new("ShaderNodeOutputWorld"); bg = wt.nodes.new("ShaderNodeBackground"); env = wt.nodes.new("ShaderNodeTexEnvironment"); tcw = wt.nodes.new("ShaderNodeTexCoord"); mpw = wt.nodes.new("ShaderNodeMapping")
env.image = bpy.data.images.load(os.path.join(ASSETS, "horn-koppe_snow_8k.hdr"), check_existing=True); mpw.inputs["Rotation"].default_value = (0, 0, math.radians(-36))
cl = wt.nodes.new("ShaderNodeVectorMath"); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (30, 30, 30)
wt.links.new(tcw.outputs["Generated"], mpw.inputs["Vector"]); wt.links.new(mpw.outputs["Vector"], env.inputs["Vector"]); wt.links.new(env.outputs["Color"], cl.inputs[0]); wt.links.new(cl.outputs[0], bg.inputs["Color"])
lpw = wt.nodes.new("ShaderNodeLightPath"); mxw = wt.nodes.new("ShaderNodeMix"); mxw.data_type = 'FLOAT'; mxw.inputs[2].default_value = 0.5; mxw.inputs[3].default_value = 0.85
wt.links.new(lpw.outputs["Is Camera Ray"], mxw.inputs[0]); wt.links.new(mxw.outputs[0], bg.inputs["Strength"]); wt.links.new(bg.outputs[0], wo.inputs["Surface"])
sun_ = bpy.data.lights.new("sun", 'SUN'); sun_.energy = 5.5; sun_.color = (1.0, 0.92, 0.80); sun_.angle = math.radians(2.0)
so = bpy.data.objects.new("sun", sun_); so.rotation_euler = SUND.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
fill = bpy.data.lights.new("fill", 'AREA'); fill.shape = 'RECTANGLE'; fill.size = 520.0; fill.size_y = 480.0; fill.energy = 1.2e6; fill.color = (1.0, 0.95, 0.88)
fill_y = 800.0 + (float(np.median(GL)) - 506.0 if HAS_SOIL else 0.0)                 # over the middle of the soil, as on level 1
fo = bpy.data.objects.new("fill", fill); fo.location = (CAMX, -320.0, -fill_y); fo.rotation_euler = (math.pi / 2, 0, 0); fo.visible_camera = False; sc.collection.objects.link(fo)

# ---- --shade D: inside caves the sun's own light falls only on floors, and no further than D units back. The sun stands in front,
# up and to the left, and its light falls 1.58 units for each unit it goes back, so in a cave taller than about 63 units it reaches
# the lower back wall, and that sunlit patch reads as a bank of snow standing in the cave. An unseen sheet just behind the cut face,
# across each cave mouth, stops the sun's own rays and nothing else: sky light and the fill pass through it, and the camera and
# bounced light do not meet it. It leaves open the part of the mouth whose sunlight comes down, within D units, on a floor, a ledge
# or a pool; light that would reach a wall, or still be in the open D units back, is stopped.
if A.shade > 0:
    SHADE_Z = 4.0                                                                    # behind every point of the cut face, so the face itself is never shaded
    cave = air2 & ~water & ~sky; earth_ = np.zeros_like(cave)
    if A.fine:
        cl_, cn_ = label(cave)
        for v_ in range(1, cn_ + 1):
            c_ = cl_ == v_
            if (ground[c_] == BP.SOIL).mean() > 0.5: earth_ |= c_
        cave &= ~earth_; del cl_
    sun_x, sun_y = SUND.x / SUND.y, -SUND.z / SUND.y                                 # across and down, in level units, for each unit the light goes back
    rj, ri = np.mgrid[0:GH, 0:GW]
    on_top_ = np.zeros_like(cave)                                                    # with --pit: light that comes down on the snow's own surface, at a pit's corner
    stand_ = np.zeros_like(cave)                                                     # with --cleft: light that comes down where one can stand, not on a steep side
    flying = cave.copy(); landed = np.zeros_like(cave); gj = gi = None               # for the light through each point of the mouth: still in the open; come down on a floor
    reach_ = None; late_ = np.zeros_like(cave)
    if A.shade_door > A.shade:                                                       # how far back the sun may fall at each point: further in the door's own room, column by column from the door out to the first wall
        reach_ = np.full((GH, GW), A.shade, np.float32); dj_, di_ = int((bpj["door"]["y"] - 8) * 2), int(bpj["door"]["x"] * 2)
        for way_ in (1, -1):
            i = di_
            while 0 <= i < GW and cave[dj_, i] and abs(i - di_) < 260:
                t_ = b_ = dj_
                while t_ > 0 and cave[t_ - 1, i]: t_ -= 1
                while b_ < GH - 1 and cave[b_ + 1, i]: b_ += 1
                reach_[t_:b_ + 13, i] = A.shade + (A.shade_door - A.shade) * (1 - smooth(50.0, 130.0, abs(i - di_) * 0.5)); i += way_
    for back_ in np.arange(0.5, max(A.shade, A.shade_door) - SHADE_Z + 0.01, 0.5):
        gj = np.clip(np.rint(rj + 2 * sun_y * back_).astype(np.int64), 0, GH - 1); gi = np.clip(np.rint(ri + 2 * sun_x * back_).astype(np.int64), 0, GW - 1)
        if A.door_wall > 0 and back_ + SHADE_Z > A.door_wall:                        # light that strikes the wall brought forward falls on the door, not on the snow beside it
            wall_ = flying & cave[gj, gi] & (NOOK[gj, gi] > 0.5)
            landed |= wall_ & (np.abs(gi * 0.5 - bpj["door"]["x"]) < 13.0); flying &= ~wall_
        if reach_ is not None: far_ = flying & (back_ + SHADE_Z > reach_[gj, gi] + 0.01); late_ |= far_; flying &= ~far_
        hit = flying & ~cave[gj, gi]
        landed |= hit & (cave[np.maximum(gj - 2, 0), gi] | cave[np.maximum(gj - 4, 0), gi] | cave[np.maximum(gj - 6, 0), gi])      # open air within 3 units above where it struck: a floor or a bump on one, not a wall
        if A.cleft > 0: stand_ |= hit & (FLR2[gj, gi] > 0.5)
        if A.pit: on_top_ |= hit & (gj * 0.5 < SY[gi] + 4.0)
        flying &= ~hit
    flying |= late_
    del rj, ri, gj, gi
    if A.deep and not A.deep_floor: landed &= (DEEP_SUN <= 0.15) | stand_                                                # no sun on the floor of a fatal drop: the sheet stays closed there
    if A.fine: landed &= ~(maximum_filter1d(flying.astype(np.uint8), 9, axis=1, origin=-4, mode='constant') > 0)      # where the light beside it flies on past the end of the ledge, it stops 4 units short
    patch_, n_ = label(landed); specks_ = 0                                           # a lit patch with no row as wide as 9 units (18 cells) is a bump in a wall, not a floor: no sun there
    for k_ in range(1, n_ + 1):
        here_ = patch_ == k_; rows_ = np.where(here_.any(1))[0]; cols_ = np.where(here_.any(0))[0]
        step_ = np.diff(np.pad(here_[rows_].astype(np.int8), ((0, 0), (1, 1))), axis=1)
        wide_ = int((np.where(step_ == -1)[1] - np.where(step_ == 1)[1]).max())          # the longest unbroken run in any of its rows
        if wide_ >= 18: continue
        landed &= ~here_
        if here_.sum() * 0.25 < 1.0: specks_ += 1; continue
        print("sun shade: no sun on a patch at x %.1f to %.1f, y %.1f to %.1f, widest row %.1f, %.1f square units" % (cols_[0] * 0.5, (cols_[-1] + 1) * 0.5, rows_[0] * 0.5, (rows_[-1] + 1) * 0.5, wide_ * 0.5, here_.sum() * 0.25))
    if specks_: print("sun shade: no sun on %d more patches under 1 square unit" % specks_)
    landed |= on_top_
    for b_ in (A.no_sun or "").split(";"):
        if b_: x0_, y0_, x1_, y1_ = [int(round(float(v) * 2)) for v in b_.split(",")]; landed[y0_:y1_, x0_:x1_] = False
    core = binary_closing(cave & ~landed, structure=np.ones((3, 3), bool), iterations=2) & cave      # no pinholes
    if A.fine: core = binary_opening(core, structure=np.ones((4, 4), bool))          # no slivers of shade under 2 units wide
    shade_ = binary_dilation(core, iterations=6) & ~(cave & ~core) & ~sky & ~earth_            # 3 units into the ground all round, so that no sun slips past its edge
    left_ = 0                                                                        # how many cells the sheet reaches out to the left of the level
    if A.pit:
        # --pit: above the snow's surface there is no sheet, so the sun comes in over the edge of a pit open to the sky and lights the top
        # of its back wall (57 units of it). Here the light through each point above the surface is followed back as above, as far as the
        # furthest back wall (45 units): if it gets into a pit (4 units below the surface) and does not come down on its floor within D
        # units, the sheet stops it too. Light that stays above the snow, or comes down on it, passes, so the snowfield keeps its sun.
        left_ = 64                                                                   # on its way to the back wall the light goes up to 29 units to the right
        sky_, cave_ = [np.pad(m_, ((0, 0), (left_, 0)), mode='edge') for m_ in (sky, cave)]
        rj, ri = np.mgrid[0:GH, 0:GW + left_]
        pit_ = cave_ & (np.arange(GH, dtype=np.float32)[:, None] * 0.5 + 0.25 > np.pad(SY, (left_, 0), mode='edge')[None, :] + 4.0)
        flying = sky_.copy(); inside_ = np.zeros_like(sky_); down_ = np.zeros_like(sky_)
        for back_ in np.arange(0.5, 45.0 - SHADE_Z + 0.01, 0.5):
            gj = np.clip(np.rint(rj + 2 * sun_y * back_).astype(np.int64), 0, GH - 1); gi = np.clip(np.rint(ri + 2 * sun_x * back_).astype(np.int64), 0, GW + left_ - 1)
            inside_ |= flying & pit_[gj, gi]
            hit = flying & ~cave_[gj, gi] & ~sky_[gj, gi]
            if back_ <= A.shade - SHADE_Z: down_ |= hit & inside_ & (cave_[np.maximum(gj - 2, 0), gi] | cave_[np.maximum(gj - 4, 0), gi] | cave_[np.maximum(gj - 6, 0), gi])
            flying &= ~hit
        del rj, ri, gj, gi
        down_ = binary_opening(down_, structure=np.ones((1, 18), bool))                # a run under 9 units is a bump in a wall, as above
        over_ = binary_dilation(binary_closing(inside_ & ~down_, structure=np.ones((3, 3), bool), iterations=2), iterations=2) & sky_
        shade_ = np.pad(shade_, ((0, 0), (left_, 0))) | over_
        print("sun shade: %.0f square units more above the surface, over pits open to the sky" % (over_.sum() * 0.25))
    Vp, Fp = [], []
    for row_ in np.where(shade_.any(1))[0]:
        step_ = np.diff(np.concatenate([[0], shade_[row_].astype(np.int8), [0]]))
        for i0, i1 in zip(np.where(step_ == 1)[0], np.where(step_ == -1)[0]):
            k0 = len(Vp); i0 -= left_; i1 -= left_; Vp += [(i0 * 0.5, row_ * 0.5, SHADE_Z), (i1 * 0.5, row_ * 0.5, SHADE_Z), (i1 * 0.5, row_ * 0.5 + 0.5, SHADE_Z), (i0 * 0.5, row_ * 0.5 + 0.5, SHADE_Z)]; Fp.append((k0, k0 + 1, k0 + 2, k0 + 3))
    if Fp:
        sm = Mat("sunshade"); geo = sm.n.new("ShaderNodeNewGeometry"); dp = sm.n.new("ShaderNodeVectorMath"); dp.operation = 'DOT_PRODUCT'
        sm.l.new(geo.outputs["Incoming"], dp.inputs[0]); dp.inputs[1].default_value = tuple(SUND)
        along = sm.math('GREATER_THAN', sm.math('ABSOLUTE', dp.outputs["Value"]), math.cos(math.radians(3.0)))      # a ray to or from the sun's disc (2 degrees across)
        clear = sm.n.new("ShaderNodeBsdfTransparent"); dark = sm.n.new("ShaderNodeBsdfDiffuse"); dark.inputs["Color"].default_value = (0, 0, 0, 1)
        sm.l.new(sm.mixshader(along, clear.outputs[0], dark.outputs[0]), sm.out.inputs["Surface"])
        po = mesh_np("sunshade", BL(np.array(Vp)), np.array(Fp), [sm.m], flat=True)
        po.visible_camera = False; po.visible_diffuse = False; po.visible_glossy = False; po.visible_transmission = False; po.visible_volume_scatter = False
        print("sun shade: %d strips, %.0f square units" % (len(Fp), shade_.sum() * 0.25)); sys.stdout.flush()

# ---- the game's camera, with a render border for the requested view
vx, vy, vw, vh = VIEW; hx = max(abs(vx - CAMX), abs(vx + vw - CAMX)); hy = max(abs(vy - CAMY), abs(vy + vh - CAMY))
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (CAMX, -CAMD, -CAMY); co.rotation_euler = (math.pi / 2, 0, 0); cam.clip_start = 20; cam.clip_end = 30000
cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36.0; cam.lens = 36.0 * CAMD / (2 * hx)
def frame(ppu):
    RW, RH = int(round(2 * hx * ppu)), int(round(2 * hy * ppu))
    sc.render.resolution_x = RW; sc.render.resolution_y = RH; sc.render.resolution_percentage = 100
    ft0 = (vy - (CAMY - hy)) / (2 * hy); ft1 = (vy + vh - (CAMY - hy)) / (2 * hy)
    sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x = (vx - (CAMX - hx)) / (2 * hx); sc.render.border_max_x = (vx + vw - (CAMX - hx)) / (2 * hx); sc.render.border_min_y = 1 - ft1; sc.render.border_max_y = 1 - ft0
frame(A.width / vw)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = A.spp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03
cy.max_bounces = 8; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 8; cy.volume_bounces = 0; cy.transparent_max_bounces = 8
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
sc.cycles_curves.shape = 'THICK'
sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
sc.view_settings.look = 'AgX - High Contrast'
sc.view_settings.exposure = 0.3
if not A.check_only and not A.tiles_only:
    t = time.time(); bpy.ops.render.render(write_still=True)
    print("rendered", OUT, "in %.0f s; camera y %.1f" % (time.time() - t, CAMY)); sys.stdout.flush()

# ================================================================= the door ajar and open, for the game to lay over the picture
def door_tiles():
    """The same scene and pixels as the full picture, with only the door changed, so the tiles meet it without a seam."""
    closed = np.asarray(Image.open(OUT).convert("RGB"), np.float32)
    ppu = closed.shape[1] / LW
    TW, TH = 215, 214                                                     # level 1's tile size
    px0 = int(round(DOOR["cx"] * ppu - TW / 2)); py0 = int(round((DOOR["sill"] - 44.0) * ppu))
    px0 = int(np.clip(px0, 0, closed.shape[1] - TW)); py0 = int(np.clip(py0, 0, closed.shape[0] - TH))
    RW, RH = sc.render.resolution_x, sc.render.resolution_y
    bx, by = sc.render.border_min_x, sc.render.border_max_y
    M = 8
    top = (1 - by) * RH                                                    # the picture's top row in the frame
    sc.render.border_min_x = (bx * RW + px0 - M) / RW; sc.render.border_max_x = (bx * RW + px0 + TW + M) / RW
    sc.render.border_max_y = 1 - (top + py0 - M) / RH; sc.render.border_min_y = 1 - (top + py0 + TH + M) / RH
    ref = closed[py0:py0 + TH, px0:px0 + TW]
    # soft-edged cover: whole over the door and its step, gone well inside the tile
    xx = px0 / ppu + (np.arange(TW) + 0.5) / ppu; yy = py0 / ppu + (np.arange(TH) + 0.5) / ppu
    X, Y = np.meshgrid(xx, yy)
    dist = np.hypot(np.maximum(np.abs(X - DOOR["cx"]) - 17.0, 0), np.maximum(np.maximum(DOOR["sill"] - 36.0 - Y, Y - DOOR["sill"] - 6.0), 0))
    alpha = 1 - smooth(0.0, 14.0, dist)
    far = alpha == 0
    if A.tile_from is not None: alpha = alpha * smooth(A.tile_from, A.tile_from + 1.4, X)      # after `far`, so the tiles are lined up as without it
    sheet = np.zeros((TH, 2 * TW, 4), np.uint8)
    for n, state in enumerate(("ajar", "open")):
        for o in DOOR_OBJS: bpy.data.objects.remove(o, do_unlink=True)
        DOOR_OBJS.clear(); A.door = state; have = set(bpy.data.objects)
        door_at(float(ex["x"]), float(ex["y"])); DOOR_OBJS.extend(o for o in bpy.data.objects if o not in have)
        sc.render.filepath = STEM + "_" + state + ".png"; t = time.time(); bpy.ops.render.render(write_still=True)
        a = np.asarray(Image.open(sc.render.filepath).convert("RGB"), np.float32)
        # the crop may land a pixel or so off: take the offset at which the surroundings agree with the full picture
        best = min((float(np.abs(a[dy:dy + TH, dx:dx + TW] - ref)[far].mean()), dx, dy)
                   for dx in range(a.shape[1] - TW + 1) for dy in range(a.shape[0] - TH + 1))
        err, dx, dy = best
        sheet[:, n * TW:(n + 1) * TW, :3] = a[dy:dy + TH, dx:dx + TW]; sheet[:, n * TW:(n + 1) * TW, 3] = np.round(alpha * 255)
        print("door %s: %.0f s, offset %d,%d, mean difference from the picture round the door %.2f of 255" % (state, time.time() - t, dx - M, dy - M, err))
    Image.fromarray(sheet, "RGBA").save(os.path.join(FOLDER, "door.webp"), quality=92, method=6)
    lj = os.path.join(FOLDER, "level.json"); level = json.load(open(lj))
    cx, sill, r = DOOR["cx"], DOOR["sill"], DOOR["r"]
    level["wayIn"] = {"x": round(cx + 0.3 * r, 1), "y": round(sill - 0.8, 1), "s": 0.62}
    level["doorPicture"] = {"x": px0 / ppu, "y": py0 / ppu, "w": TW / ppu, "h": TH / ppu, "tw": TW, "th": TH, "src": "door.webp"}
    level["doorway"] = {"x0": round(cx - 0.33 * r, 1), "x1": round(cx + r, 1), "sill": round(sill, 1), "arch": round(DOOR["spring"], 1), "cx": round(cx, 1), "r": round(r, 1)}
    with open(lj, "w") as f: json.dump(level, f, indent=2, ensure_ascii=False); f.write("\n")
    sc.render.border_min_x = bx; sc.render.border_max_y = by

if DOOR: json.dump(DOOR, open(STEM + "_door.json", "w"))
if (A.tiles or A.tiles_only) and not A.check_only:
    assert DOOR and A.door == "closed" and not A.view, "--tiles goes with a full picture and a closed door"
    door_tiles()

# ================================================================= alignment check against the collision map
if not A.no_check:
    # a second quick pass in which the ground shows how far behind the cut face it is (0 on the face). Displacement stays on
    for name in ("terrain",):
        m = bpy.data.materials[name]; nt = m.node_tree
        em = nt.nodes.new("ShaderNodeEmission"); at_ = nt.nodes.new("ShaderNodeAttribute"); at_.attribute_name = "cav"
        nt.links.new(at_.outputs["Color"], em.inputs["Color"])
        nt.links.new(em.outputs[0], [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0].inputs["Surface"])
    for ob in bpy.data.objects:                          # also the door's knob, which lies in another collection and would be counted as ground
        if ob.type != 'CAMERA' and ob not in (slab_ob, field_ob): ob.hide_render = True
    PPU = 2.0
    frame(PPU)
    cy.samples = 1; cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.filter_width = 0.01; cy.max_bounces = 0
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.0
    sc.render.image_settings.color_mode = 'RGBA'; sc.render.dither_intensity = 0.0
    idp = STEM + "_face.png"; sc.render.filepath = idp
    bpy.ops.render.render(write_still=True)
    a = np.asarray(Image.open(idp).convert("RGBA"), np.float32) / 255
    face = (a[..., 3] > 0.5) & (a[..., 0] < 0.5)
    for m_ in (face, ~face):                             # single-pixel sparks of the one-sample pass are not edges
        lb, _n = label(m_); small = np.bincount(lb.ravel()) < 6; small[0] = False; face[small[lb]] = ~face[small[lb]]
    Image.fromarray((face * 255).astype(np.uint8)).save(idp)
    cells = np.fromfile(os.path.join(FOLDER, "mask.bin"), np.uint8).reshape(LH, LW)
    solid = (cells & 1).astype(bool)
    xi = np.clip(((vx + (np.arange(face.shape[1]) + 0.5) / PPU)).astype(int), 0, LW - 1)
    yi = np.clip(((vy + (np.arange(face.shape[0]) + 0.5) / PPU)).astype(int), 0, LH - 1)
    want = solid[np.ix_(yi, xi)]
    def edge(m):
        e = np.zeros_like(m)
        e[1:] |= m[1:] != m[:-1]; e[:, 1:] |= m[:, 1:] != m[:, :-1]
        return e
    ew, ef = edge(want), edge(face)
    for e in (ew, ef): e[:4] = e[-4:] = False; e[:, :4] = e[:, -4:] = False
    worst = {}
    for key, frm, to in (("map edge to picture edge", ew, ef), ("picture edge to map edge", ef, ew)):
        dist = distance_transform_edt(~to) / PPU
        d = np.where(frm, dist, 0)
        j, i = np.unravel_index(np.argmax(d), d.shape)
        worst[key] = dict(worst=float(d[j, i]), at=[round(vx + i / PPU), round(vy + j / PPU)],
                          p99=float(np.percentile(dist[frm], 99)), p95=float(np.percentile(dist[frm], 95)), median=float(np.median(dist[frm])))
    worst["pixels that disagree"] = "%.2f%%" % (100 * float((face != want).mean()))
    print("alignment (level units)", json.dumps(worst))
    json.dump(worst, open(STEM + "_align.json", "w"), indent=1)
    if not A.check_only:
        pic = Image.open(OUT).convert("RGB")
        S = max(1, round(1080 / pic.width)); pic = pic.resize((pic.width * S, pic.height * S), Image.LANCZOS)
        px = pic.width / vw
        xi = np.clip((vx + (np.arange(pic.width) + 0.5) / px).astype(int), 0, LW - 1)
        yi = np.clip((vy + (np.arange(pic.height) + 0.5) / px).astype(int), 0, LH - 1)
        m = solid[np.ix_(yi, xi)]; e = edge(m); e[:-1] |= e[1:]
        o = np.array(pic); o[e] = (255, 0, 40)
        Image.fromarray(o).save(STEM + "_overlay.png")
print("done %.0f s" % (time.time() - T0))
