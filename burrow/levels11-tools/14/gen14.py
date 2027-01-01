# builds Level 14's blueprint ("The Scout"). usage: python3 gen14.py <out folder> [key=value ...]
# Every number that matters to play is a parameter here; the defaults are the level as installed.
import json, math, os, sys
P = dict(
    S=400,                # the run: its floor (feet at y = S)
    sx=86,                # spawn and burrow hole
    up=11, ch=50,         # the burrow's small chamber stands this much above the run (nobody steps back up on to it), and is so high
    gap=20,               # the run's roof above its floor: a lemming walks under it (17), a stair does not fit (21)
    mouth=8,              # the first bit of the run, where the roof is `up` higher (the chamber's floor is)
    L=286,                # the lip: the first column with no floor. The band falls down this column
    over=5,               # the roof reaches this far past the lip, so that a Build at the lip is refused too
    u=3,                  # the lip stands this far out over the gallery's edge (E = L - u)
    thick=50,             # the shelf under the run
    D0=162,               # from the run's floor down to the gallery's floor
    notch=42,             # the gallery's edge above the foot of the notch
    n1=12, h1=30,         # the steep foot of the scree: h1 up in n1 along, right from the gallery's edge
    W=95, slope=0.62,     # where the rock wall stands (from E), and the scree's slope
    plug0=116, plug1=152, # the snow plug; the longest stair ends at x 166, clear of it
    door=70, dx0=30,      # the door, and the left end of its room
    gallery=60,           # the height of the gallery by the plug
    every=1.5, first=0.6,
    guard=2, glide=1, build=1, tunnel=1,
    top=296,              # the snow's surface
)
for a in sys.argv[2:]:
    k, v = a.split('=')
    if k not in P: sys.exit('no parameter ' + k)
    P[k] = float(v) if '.' in v else int(v)
globals().update(P)
E = L - u
F0 = S + D0               # the gallery's floor
C = F0 + notch            # the foot of the notch
X = E + W                 # the rock wall
def rect(m, x0, y0, x1, y1, crisp=True):
    s = {"mat": m, "rect": [x0, y0, x1, y1]}
    if crisp: s["crisp"] = True
    return s
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": pts}
    if crisp: s["crisp"] = True
    return s
yt = C - h1 - slope * (W - n1)          # the top of the scree, at the wall
cx0, cx1 = sx - 56, sx + 17             # the burrow's small chamber: room for the picture of the hole (54 left of it), and its ledge
# the roof hangs 18.5 to 20 above the run's floor: uneven to look at, and low enough everywhere that no stair fits
roof = [(cx1 + mouth, 0), (cx1 + mouth + 7, 1.2)] + [(x, 0.7 + 0.8 * math.sin(x * 0.11) * math.cos(x * 0.043 + 1)) for x in range(cx1 + mouth + 14, L - 12, 7)] + [(L - 8, 1.1), (L + over, 0)]
shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": 790},
    {"mat": "soil", "band": [0, 480], "top": 720, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the cleft between the snow and the rock, open to the sky
    poly("air", [[L + over, top - 30], [X, top - 30], [X, yt], [E + n1, C - h1], [E, C], [E, S + 40], [L + over, S + 40]], False),
    # the big cave under the run, lower towards the plug
    poly("air", [[E + 4, S + thick], [E - 44, S + thick], [plug1 + 24, F0 - gallery - 2], [plug1, F0 - gallery + 10], [plug1, F0], [E + 4, F0]], False),
    # the door's room
    poly("air", [[dx0, F0 - gallery + 12], [dx0 + 14, F0 - gallery], [plug0 - 14, F0 - gallery], [plug0, F0 - gallery + 12], [plug0, F0], [dx0, F0]], False),
    # the chamber
    poly("air", [[cx0, S - up - ch + 12], [cx0 + 14, S - up - ch], [cx1 - 10, S - up - ch], [cx1, S - up - ch + 10], [cx1, S - up], [cx0, S - up]], False),
    # the rock: a wall on the right that goes down to the bed of the picture (painted after the air, so that the cleft's
    # back wall stays snow). Kept 6 units off the cleft; the exact edge is drawn below
    poly("stone", [[X + 2, top + 34], [X + 44, top + 14], [480, top + 22], [480, 1040], [E + 30, 1040], [E + 44, C + 210], [E + 24, C + 90], [E + 2, C + 24], [E + n1 + 5, C - h1 + 9], [X + 6, yt + 8], [X + 6, yt - 20], [X + 2, yt - 40]], False),
    # --- what play hangs on, drawn exactly
    # the run's roof is ice: a tunnel is as tall as 21 and would clip it, so on the run every Tunnel is refused and kept
    poly("ice", [[cx1 - 4, S - gap - up - 12], [cx1 + 40, S - gap - up - 9], [L - 60, S - gap - 17], [L + over - 2, S - gap - 15], [L + over - 2, S - gap - 3], [cx1, S - gap - 3]], False),
    rect("ice", cx1, S - gap - up - 6, cx1 + mouth + 6, S - gap),
    rect("ice", cx1 + mouth, S - gap - 7, L + over, S - gap),
    rect("air", cx1, S - gap - up, cx1 + mouth, S - gap),
    rect("air", cx1, S - gap, L + over, S),                              # the run
    poly("ice", [[cx1 + mouth, S - gap - 2]] + [[x, S - gap + d] for x, d in roof] + [[L + over, S - gap - 2]]),
    # right behind the hole stands a bank (ice at its face, snow behind): the burrow's own picture hides it. Nobody can walk
    # back past the hole, so every spot on the ledge is within a twig's reach of the bank or the run's roof: no Build there
    poly("snow", [[cx0 - 6, S - up + 4], [cx0 - 6, S - up - 19], [cx0 + 14, S - up - 25], [sx - 4, S - up - 26], [sx - 4, S - up + 4]], False),
    rect("ice", sx - 7, S - up - 25, sx, S - up + 2),
    rect("ice", sx - 7, S - up, cx1, S + 12),                            # the ledge: no tunnel back
    rect("air", sx, S - up - 30, cx1, S - up),                           # where they come out, exact
    rect("snow", cx1, S, L, S + 12),                                     # the run's floor
    poly("snow", [[L - 40, S + 12], [L, S + 12], [L, S + thick - 16], [L - 5, S + thick - 6], [L - 15, S + thick - 1], [L - 27, S + thick - 3], [L - 40, S + thick - 9]]),  # the shelf's front
    rect("air", L, S - gap, L + 34, S + thick),
    rect("air", E, S + thick, L + 34, F0),                               # the fall
    poly("ice", [[E - 42, F0 + 3], [E - 3, F0 + 3], [E - 3, C + 16], [E - 17, C + 12], [E - 31, F0 + 28]], False),
    rect("air", plug1, F0 - 24, E, F0),                                  # the gallery, flat right up to the plug
    rect("ice", E - 12, F0, E, C + 10),                                  # its edge: a face of ice
    rect("snow", plug1 - 4, F0, E - 38, F0 + 8),
    rect("ice", E - 38, F0, E, F0 + 9),
    poly("air", [[E, S + thick + 20], [X, S + thick + 20], [X, yt], [E + n1, C - h1], [E, C]]),
    poly("stone", [[E, C], [E + n1, C - h1], [X, yt], [X, yt - 46], [X + 14, yt - 46], [X + 14, yt + 14], [E + n1 + 8, C - h1 + 16], [E, C + 20]]),
    rect("snow", plug0, F0 - 26, plug1, F0),                             # the plug, exact where the tunnel goes
    rect("stone", dx0 - 8, F0, plug1 - 4, F0 + 16),                      # a slab under the door's room and the plug
    rect("air", dx0 + 8, F0 - 24, plug0, F0),
]
bp = {
    "name": "The Scout", "kicker": "Level 14",
    "start": "It is a long way down, and there is only one glider. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "One goes down first. The others wait until the landing is ready.",
    "total": 10, "need": 8,
    "jobs": {"guard": guard, "glide": glide, "tunnel": tunnel, "build": build},
    "spawn": {"x": sx, "y": S - up, "dir": 1, "first": first, "every": every},
    "burrow": {"x": sx, "y": S - up, "flip": False},
    "door": {"x": door, "y": F0},
    "teaches": "One goes ahead and makes the way safe for the rest.",
    "solution": [
        {"text": "Give the first one a glider. It goes down alone.", "at": [L + 24, S + 60]},
        {"text": "Make the next one a guard. The rest wait.", "at": [L - 40, S - 32]},
        {"text": "As it comes back down the slope, build over the gap.", "at": [E + 62, C - h1 - slope * 50 - 26]},
        {"text": "Tunnel through the snow to the door.", "at": [plug1 + 26, F0 - 26]},
        {"text": "Send the guard walking. Everyone lands on the steps.", "at": [L - 84, S - 32]},
    ],
    "labels": {"ice": [E - 62, C + 22], "snow": [180, S + 62], "stone": [424, 640], "soil": [150, 860]},
    "shapes": shapes,
}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
print('E', E, 'L', L, 'F0', F0, 'foot', C, 'wall', X, 'scree top', round(yt, 1), 'drop at the lip about', round(C - S - h1 / n1 * u, 1))
