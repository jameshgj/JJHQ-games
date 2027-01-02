#!/usr/bin/env python3
"""Level 19, "The Long Winter": writes blueprint.json. usage: python3 gen19.py <level folder> [key=value ...]
The defaults are the level as installed. Level units; y runs down; a floor's number is where the feet are.

TOP     burrow, the upper run (low ice roof), a patch of snow on a sloping bed of stone, a step down, the lower run, the lip.
MIDDLE  the cleft: a deadly fall. At its foot a slope of stone; over the notch the gallery, with one stretch of snow in its floor.
BOTTOM  a low way under that snow comes out facing RIGHT, where a hollow with sheer walls has no way out; the door is to the LEFT.
"""
import json, math, os, sys
P = dict(
    S1=290,               # the upper run
    sx=68, up=11, ch=50,  # spawn and burrow; its chamber stands `up` above the run (nobody steps back into it) and is `ch` high
    gap=20,               # the low roofs: a lemming walks under 17, a stair needs 21, a Tunnel or Slant is 21 tall (an ice roof stops it)
    mouth=8,              # the first bit of the run, where the roof is `up` higher
    PL=180, PR=230,       # the snow patch where a Dig is taken
    D0=29, sl=1.06,       # how deep the stone lies at PL, and how fast it falls away (1 or more: a Tunnel back to the left is refused)
    plate=3,              # a glaze of ice over the snow between the patch and the step: no Dig is taken there, and a Tunnel out of any
                          # pit 24 deep or more passes under it (the shallowest is 29)
    XS=264, hs=118,       # the step: its face, and how far down the lower run lies. The wall of snow between the patch and the face is
                          # thick enough for a second pit (the way back when the first lemming digs); the stone meets the face's foot
    flat=6, steep=2.0, pl=7, cgap=24, cend=28,   # the chute: a plate of ice over the hollow under the step, `pl` thick, that runs level for
                          # `flat` and then goes down at `steep`; its roof hangs `cgap` above it; it ends `cend` above the lower run.
                          # Why: down a sheer shaft the scout floats and the next one overtakes him, so that a Guard at the lip locks him in
    dropw=12,             # the open bit under the chute's end, before the low roof begins again
    L=342, over=5, u=3,   # the lip; the roof reaches `over` past it; it stands `u` out over the gallery's edge (E)
    thick=50,             # the shelf under the lower run
    DG=162, notch=42,     # from the lower run down to the gallery; the gallery's edge above the foot of the notch
    n1=12, h1=30, W=95, slope=0.62,      # the slope of stone: its steep foot, its width, its rise
    hall=131,             # how far the gallery is high (room for the stair), left of its edge
    W0=70, Z0=110, Z1=180, # the gallery's left end; the snow in its floor
    tz=10, CL=100, XM=216, # the low way under that snow: how thick its roof (10 at most: then a Slant breaks it at its first
                          # bite; a thicker one is met by the ice beside the snow, and the Slant is lost), its left end, its mouth
    way=36,               # how high it is
    md=28, mw=12,         # the drop at its mouth (30 at most: after a longer one they crouch for a moment where they land, and a Guard made
                          # there lets others land behind him), and how wide
    door=64, dx0=38, dx1=84, slab=8,   # the door and its niche; from the niche to the mouth the way is low: a spare Build there would turn
                          # the band back from the door, towards the hollow
    HX=340, HW=80, hd=60, # the hollow
    every=1.5, first=0.6, top=196,
    guard=1, dig=2, tunnel=2, slant=1, glide=1, build=2,
)
for a in sys.argv[2:]:
    k, v = a.split('=')
    if k not in P: sys.exit('no parameter ' + k)
    P[k] = float(v) if '.' in v else int(v)
globals().update(P)
S2 = S1 + hs; XE = XS + flat + (hs - cend) / steep; E = L - u; F0 = S2 + DG; C = F0 + notch; X = E + W
YC = F0 + tz + way; YF = YC + md; YH = YF + hd
GO = E - hall                                  # where the gallery's roof comes down low
yt = C - h1 - slope * (W - n1)                 # the top of the stone slope, at the rock wall
cx0, cx1 = sx - 56, sx + 17
def rect(m, x0, y0, x1, y1, crisp=True):
    s = {"mat": m, "rect": [x0, y0, x1, y1]}
    if crisp: s["crisp"] = True
    return s
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": [[round(a, 2), round(b, 2)] for a, b in pts]}
    if crisp: s["crisp"] = True
    return s
def bed(x): return S1 + D0 + sl * (x - PL)     # the top of the stone under the patch
def rough(m, x0, x1, y):                       # the underside of a low roof, uneven to look at: nowhere above y, at most 1.3 below it
    pts = [(x, y + 0.65 + 0.65 * math.sin(x * 0.16) * math.cos(x * 0.043 + 1)) for x in range(int(x0) + 5, int(x1) - 4, 6)]
    return poly(m, [(x0, y - 2), (x0, y)] + pts + [(x1, y), (x1, y - 2)])

shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": 660},
    {"mat": "soil", "band": [0, 480], "top": YC + 6, "bottom": 1040, "wobble": [6, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    {"mat": "stone", "stones": [[104, YF + 96, 50, 32], [196, YF + 168, 62, 38], [66, YF + 196, 36, 24], [262, YF + 104, 34, 22]]},
    # ---- weathered: the cleft open to the sky, the high part of the gallery, the burrow's chamber, the door's room
    poly("air", [[L + over, top - 30], [X, top - 30], [X, yt], [E + n1, C - h1], [E, C], [E, S2 + 40], [L + over, S2 + 40]], False),
    # (the gallery's high part has a shell of ice: in snow, a stair up to its wall and a Tunnel from there would be a back way)
    poly("ice", [[E + 2, S2 + thick - 12], [E - 50, S2 + thick - 16], [GO + 12, F0 - 78], [GO - 16, F0 - 62], [GO - 16, F0 + 8], [E + 2, F0 + 8]], False),
    poly("air", [[E + 4, S2 + thick], [E - 44, S2 + thick], [GO + 24, F0 - 62], [GO, F0 - 50], [GO, F0], [E + 4, F0]], False),
    poly("air", [[cx0, S1 - up - ch + 12], [cx0 + 14, S1 - up - ch], [cx1 - 10, S1 - up - ch], [cx1, S1 - up - ch + 10], [cx1, S1 - up], [cx0, S1 - up]], False),
    poly("air", [[dx0, YF - 40], [dx0 + 14, YF - 53], [dx1 - 14, YF - 53], [dx1, YF - 40], [dx1, YF], [dx0, YF]], False),
    # the rock on the right, down to the bed of the picture
    poly("stone", [[X + 2, top + 34], [X + 44, top + 14], [480, top + 22], [480, 1040], [E + 30, 1040], [E + 44, C + 210], [E - 20, C + 110], [E - 8, C + 24], [E + n1 + 5, C - h1 + 9], [X + 6, yt + 8], [X + 6, yt - 20], [X + 2, yt - 40]], False),

    # ---- what play hangs on, exact. TOP
    poly("ice", [[cx1 - 4, S1 - gap - up - 12], [cx1 + 40, S1 - gap - 20], [XS - 10, S1 - gap - 17], [XS + 16, S1 - gap - 12], [XE + 14, S2 - cend - cgap - 12], [XE + 14, S2 - cend - cgap + 4], [XS, S1 - gap - 3], [cx1, S1 - gap - 3]], False),
    rect("ice", cx1, S1 - gap - up - 6, cx1 + mouth + 6, S1 - gap),
    rect("ice", cx1 + mouth, S1 - gap - 7, XS + flat, S1 - gap),
    rect("air", cx1, S1 - gap - up, cx1 + mouth, S1 - gap),
    rect("air", cx1, S1 - gap, XS, S1),
    rough("ice", cx1 + mouth, XS, S1 - gap),
    rect("air", cx1 - 14, S1 - up - 30, cx1, S1 - up),
    rect("ice", cx0 - 12, S1 - up, cx1, S1 + 12),
    rect("ice", cx0 - 12, S1 - up - 34, cx0, S1),
    rect("ice", cx1, S1, PL, S1 + 12),
    # the snow over the stone, from the patch to the step's face, and the stone under it: an upright face at PL, then falling away
    poly("snow", [[PL, S1], [XS, S1], [XS, S2], [PL, S2]]),
    poly("stone", [[PL - 16, S1 + 12], [PL, S1 + 12], [PL, S1 + D0], [XS, bed(XS)], [XS + 8, S2 + 10], [XS - 4, S2 + 26], [PL + 24, S1 + D0 + 62], [PL - 4, S1 + D0 + 30], [PL - 16, S1 + D0 + 6]]),
    rect("ice", PR, S1, XS, S1 + plate),
    # the step: the hollow under the chute (a Tunnel out of a pit comes out there), the chute's plate, its air and its roof
    poly("air", [[XS, S1], [XS + flat, S1], [XE, S2 - cend], [XE, S2], [XS, S2]]),
    poly("ice", [[XS + flat - 2, S1 - gap - 9], [XS + flat - 2, S1 - gap], [XS + flat, S1 - gap], [XE, S2 - cend - cgap], [XE + dropw + 9, S2 - cend - cgap], [XE + dropw + 9, S2 - cend - cgap - 9], [XE + 3, S2 - cend - cgap - 9]]),
    poly("air", [[XS - 1, S1 - gap], [XS + flat, S1 - gap], [XE, S2 - cend - cgap], [XE + dropw, S2 - cend - cgap], [XE + dropw, S2], [XE, S2], [XE, S2 - cend], [XS + flat, S1], [XS - 1, S1]]),
    poly("ice", [[XS, S1], [XS + flat, S1], [XE, S2 - cend], [XE, S2 - cend + pl], [XS + flat - 1, S1 + pl], [XS, S1 + pl - 1]]),
    rect("ice", XE + dropw, S2 - cend - cgap - 9, XE + dropw + 9, S2 - gap),
    poly("ice", [[XE + dropw, S2 - gap - 16], [L + over - 2, S2 - gap - 14], [L + over - 2, S2 - gap - 3], [XE + dropw, S2 - gap - 3]], False),
    rect("ice", XE + dropw, S2 - gap - 7, L + over, S2 - gap),
    rect("air", XE + dropw, S2 - gap, L + over, S2),
    rough("ice", XE + dropw, L + over, S2 - gap),
    rect("ice", XS, S2, L, S2 + 12),
    rect("stone", XS - 5, S2 - 2, XS, S2 + 12),
    poly("snow", [[L - 40, S2 + 12], [L, S2 + 12], [L, S2 + thick - 16], [L - 5, S2 + thick - 6], [L - 15, S2 + thick - 1], [L - 27, S2 + thick - 3], [L - 40, S2 + thick - 9]]),
    rect("air", L, S2 - gap, L + 34, S2 + thick),
    # MIDDLE: the fall, the notch, the slope of stone
    rect("air", E, S2 + thick, L + 34, F0),
    poly("ice", [[E - 42, F0 + 3], [E - 3, F0 + 3], [E - 3, C + 16], [E - 17, C + 12], [E - 31, F0 + 28]], False),
    rect("air", GO, F0 - 24, E, F0),
    rect("ice", GO - 4, F0, E, F0 + 12),
    rect("ice", E - 12, F0, E, C + 10),
    poly("air", [[E, S2 + thick + 20], [X, S2 + thick + 20], [X, yt], [E + n1, C - h1], [E, C]]),
    poly("stone", [[E, C], [E + n1, C - h1], [X, yt], [X, yt - 46], [X + 14, yt - 46], [X + 14, yt + 14], [E + n1 + 8, C - h1 + 16], [E, C + 20]]),
    # the low part of the gallery: ice above and below, but for the stretch of snow
    rect("ice", W0 - 12, F0 - gap - 12, GO, F0 + 12),
    rect("air", W0, F0 - gap, GO + 1, F0),
    rough("ice", W0, GO + 1, F0 - gap),
    rect("snow", Z0, F0 - gap - 12, Z1, F0 - gap),
    rough("snow", Z0, Z1, F0 - gap),
    # BOTTOM: the low way under the snow, its mouth, the last passage, the hollow
    rect("ice", CL - 12, F0 + 8, XM + mw + 12, YC + slab),
    rect("snow", Z0, F0, Z1, F0 + tz),
    rect("air", CL, F0 + tz, XM + mw, YC),
    rect("ice", XM + mw, F0 + 8, XM + mw + 12, YF - gap),
    rect("air", XM, YC - 1, XM + mw, YF),
    rect("stone", dx0 - 12, YF, HX, YF + 14),
    rect("stone", dx0 - 12, YF - 34, dx0, YF),
    rect("stone", dx1, YF - gap - slab, XM, YF - gap),         # no thicker than `slab`: thicker, it would raise the low way's floor and the last drop
    rect("air", dx0, YF - 32, dx1, YF),
    rect("air", dx1 - 1, YF - gap, XM + mw, YF),
    rough("stone", dx1, XM, YF - gap),
    rect("stone", XM + mw, YF - gap - 12, HX + HW + 12, YF - gap),
    rect("stone", HX - 12, YF, HX + HW + 12, YH + 14),
    rect("stone", HX + HW, YF - gap - 12, HX + HW + 12, YH + 14),
    rect("air", XM + mw, YF - gap, HX + HW, YF),
    rect("air", HX, YF - gap, HX + HW, YH),
    rough("stone", XM + mw, HX + HW, YF - gap),
]
bp = {
    "name": "The Long Winter", "kicker": "Level 19",
    "start": "Three rooms, one under another, and a single guard. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "Look where the last room wants a guard. What else could hold them at the top?",
    "total": 10, "need": 8,
    "jobs": {"guard": guard, "dig": dig, "tunnel": tunnel, "slant": slant, "glide": glide, "build": build},
    "spawn": {"x": sx, "y": S1 - up, "dir": 1, "first": first, "every": every},
    "burrow": {"x": sx, "y": S1 - up, "flip": False},
    "door": {"x": door, "y": YF},
    "teaches": "One guard and two places that want it: the other is held by a pit dug down on to stone.",
    "solution": [
        {"text": "Give the first one a glider. It goes down alone.", "at": [150, S1 - 36]},
        {"text": "The next one digs in the snow on the stone. The rest fall in, and wait.", "at": [PR - 12, S1 - 36]},
        {"text": "As the scout comes back down the slope, build over the notch.", "at": [E + 62, C - h1 - slope * 50 - 28]},
        {"text": "Slant down through the snow in the gallery's floor.", "at": [(Z0 + Z1) // 2, F0 - 40]},
        {"text": "The scout stands guard before the hollow.", "at": [XM + 70, YF - 12]},
        {"text": "Tunnel out of the pit. Everyone lands on the steps.", "at": [XS - 24, S1 + 50]},
        {"text": "They turn back to the door. Send the guard home last.", "at": [XM - 70, YF - 12]}],
    "labels": {"stone": [440, YH + 40], "snow": [110, 440], "ice": [196, F0 - 66], "soil": [150, YF + 220]},
    "shapes": shapes,
}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(os.path.join(sys.argv[1], 'blueprint.json'), 'w'), indent=1)
print('S1', S1, 'S2', S2, 'E', E, 'X', X, 'F0', F0, 'C', C, 'YC', YC, 'YF', YF, 'YH', YH, 'bed at the step', round(bed(XS) - S1, 1), 'fall about', round(C - S2 - h1 / n1 * u, 1))
