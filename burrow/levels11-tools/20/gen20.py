# builds Level 20's blueprint ("Last Light"). usage: python3 gen20.py <out folder> [key=value ...]
# Every number that matters to play is a parameter; the defaults are the level as installed. All x here are for a band that
# sets off to the RIGHT; mirror=1 (the level as installed) turns the whole level round at the end.
import json, os, sys
P = dict(
    mirror=1,
    top=186,              # the snow's surface
    # 1. the run
    S=300,                # its floor (feet at y = S)
    sx=70, up=11, ch=50,  # spawn and burrow hole; the burrow's chamber stands `up` above the run (nobody steps back up), `ch` high
    gap=20, mouth=8,      # the run's roof above its floor: a walker needs 17, a stair's first piece 21, a slope or tunnel 21
    over=5,               # the roof reaches this far past the lip, so that a Build at the lip is refused too
    p0=182, p1=232,       # the patch of snow in the run's floor: the only place up there that takes a Dig
    hx0=176, hx1=238,     # the hollow under it
    H=350, hh=20,         # the hollow's floor (stone), and its height: too low for a stair
    # 2. and 3. the two screes (Level 14's shape): a steep foot, then a slope that refuses a Build going up
    L2=256, u=5,          # the face the hollow opens in; the kerb's face is u further in
    n1=12, h1=30, slope=0.62, notch=42,   # the kerb stands `notch` above the scree's foot
    F2=544, W2=50,        # the shaft's foot, and how far its far wall is from the kerb
    wall1=24, low=25, ent=9, k=10,        # from the shaft to the scout's room: the snow wall, the ledge (low, then open), the kerb
    yb=476, lip1=14, W1=60,               # the ledge's floor, its kerb above it, the length of the scout's scree
    # 4. the ice room
    C=616, bank=31, bh=40, roofC=482,
    a0=14, a1=70, dA=180,                 # the deadly shaft, and how far down the last room's floor lies
    # 5. the last room
    ceilR=666, ceilL=732, xR=246,         # its roof: high where the slope comes out, lower over the door
    b0=430, b1=466, dB=92,                # the well
    door=122,
    every=1.5, first=0.6,
    guard=2, dig=1, tunnel=2, slant=1, glide=1, build=2,
)
for a in sys.argv[2:]:
    key, v = a.split('=')
    if key not in P: sys.exit('no parameter ' + key)
    P[key] = float(v) if '.' in v else int(v)
globals().update(P)
E2 = L2 - u; X2 = E2 + W2; T2 = F2 - notch          # kerb face, far wall, kerb top of the shaft under the hollow
B0 = X2 + wall1; B1 = B0 + low; B2 = B1 + ent       # the ledge: [B0,B1) low, [B1,B2) open
E1 = B2 + k; X1 = E1 + W1; T1 = yb - lip1; F1 = T1 + notch; L1 = E1 + u     # the scout's room; L1 is the run's lip
D = C + dA
yt = lambda F, W: F - h1 - slope * (W - n1)          # the top of a scree, at its wall
y1, y2 = yt(F1, W1), yt(F2, W2)
open1, open2 = F1 - 104, F2 - 104                    # the openings over the kerbs: every stair passes, with room to stand on it
cx0, cx1 = sx - 56, sx + 17
hs = S + 26                                          # the icy floor of the run ends here; the tunnel out of the hollow needs 21 of snow

def rect(m, x0, y0, x1, y1, crisp=True):
    s = {"mat": m, "rect": [x0, y0, x1, y1]}
    if crisp: s["crisp"] = True
    return s
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": [[round(x, 2), round(y, 2)] for x, y in pts]}
    if crisp: s["crisp"] = True
    return s
def scree(E, F, W, wall_top, thick):
    """the stone a walker meets, exactly: the slope and the foot of the wall behind it"""
    X, t = E + W, yt(F, W)
    return poly("stone", [[E, F], [E + n1, F - h1], [X, t], [X, wall_top], [X + 10, wall_top], [X + 10, t + 12], [E + n1 + 6, F - h1 + thick], [E + 2, F + 7], [E, F + 7]])

shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": 720, "wobble": [5, 0]},
    {"mat": "soil", "band": [0, 480], "top": 640, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 985, "bottom": 1040, "wobble": [8, 0]},
    # the ice the run lies in
    poly("ice", [[cx1 - 4, S - 44], [cx1 + 60, S - 52], [L1 - 90, S - 46], [L1 + over, S - 54], [L1 + over, S + 30], [L2, S + 36], [hx0 - 30, S + 66], [hx0 - 70, S + 34], [cx1 - 4, S + 30]], False),
    # the cleft the scout goes down, open to the sky
    poly("air", [[L1 + over, top - 40], [X1, top - 40], [X1, y1], [E1 + n1, F1 - h1], [E1, F1], [E1, S + 50], [L1 + over, S + 50]], False),
    # the shaft under the hollow's way out
    poly("air", [[L2, S + 34], [L2 + 12, S + 24], [X2 - 10, S + 24], [X2, S + 34], [X2, y2], [E2 + n1, F2 - h1], [E2, F2], [L2, open2]], False),
    # the ice room and the deadly shaft at its end
    poly("air", [[a0, 520], [a0 + 16, 502], [a1 + 50, 494], [B0 - 110, 486], [E2 - k, roofC], [E2 - k, C], [a1, C], [a1, D - 8], [a0, D - 8]], False),
    # the last room
    poly("air", [[a0, D - 70], [a1 + 14, D - 70], [a1 + 30, ceilL], [xR - 24, ceilL], [xR - 4, ceilR + 12], [xR + 14, ceilR], [b1 - 22, ceilR], [b1, ceilR + 22], [b1, D], [a0, D]], False),
    # the rock on the scout's side, from the snow's surface down to the last room
    poly("stone", [[X1 + 6, top + 40], [X1 + 20, top + 14], [480, top + 24], [480, D - 60], [b1 + 8, D - 92], [b1 - 16, ceilR - 16], [B2 + 8, ceilR - 22], [B1, F1 + 90], [E1 - 4, F1 + 24], [E1 + n1 + 5, F1 - h1 + 9], [X1 + 6, y1 + 8]], False),
    # the scree under the hollow: its rock reaches no lower than the slope out of the ice room can pass (see "bank")
    poly("stone", [[E2 - 1, F2 + 2], [E2 + n1 + 4, F2 - h1 + 8], [X2, y2 + 6], [X2 + 12, y2 + 4], [X2 + 14, E2 + 300], [X2, X2 + 290], [E2 + 14, E2 + 306], [E2, F2 + 6]], False),
    # ---- what play hangs on, drawn exactly
    # the burrow's chamber
    poly("air", [[cx0, S - up - ch + 12], [cx0 + 14, S - up - ch], [cx1 - 10, S - up - ch], [cx1, S - up - ch + 10], [cx1, S - up], [cx0, S - up]], False),
    rect("air", cx1 - 14, S - up - 30, cx1, S - up),
    rect("ice", cx0 - 12, S - up, cx1, S + 12),
    rect("ice", cx0 - 12, S - up - 34, cx0, S),
    # the run
    rect("ice", cx1, S - gap - up - 12, L1 + over, S - gap),
    rect("air", cx1, S - gap - up, cx1 + mouth, S - gap),
    rect("air", cx1, S - gap, L1 + over, S),
    rect("ice", cx1, S, L1, hs),
    rect("air", L1, S - gap, L1 + 30, S + 50),
    rect("snow", p0, S, p1, hs),
    # the hollow
    rect("snow", hx0, hs, L2, H),
    rect("air", hx0, H - hh, hx1, H),
    rect("ice", hx0 - 12, hs - 2, hx0, H + 12),
    rect("stone", hx0 - 6, H, L2, H + 13),
    # the cliff faces over the kerbs: ice, so that no Tunnel goes astray there from a stair
    rect("ice", L1 - 10, hs, L1, open1),
    rect("air", B2, open1, L1, T1),
    rect("air", L1, S + 40, L1 + 30, F1 - 60),
    rect("air", E1, open1, L1 + 30, F1),
    rect("ice", B2 - 9, open1 - 10, B2, T1 - 20),
    rect("ice", L2 - 10, H + 13, L2, open2),
    rect("air", E2 - k, open2, L2, T2),
    rect("air", L2, S + 36, X2, y2 - 2),
    rect("air", E2, open2, X2 - 4, F2 - h1),
    poly("air", [[E2, F2 - h1 - 1], [X2, F2 - h1 - 1], [X2, y2], [E2 + n1, F2 - h1], [E2, F2]]),
    poly("air", [[E1, F1 - h1 - 1], [X1, F1 - h1 - 1], [X1, y1], [E1 + n1, F1 - h1], [E1, F1]]),
    rect("ice", E2 - k - 9, open2 - 10, E2 - k, roofC),
    # the scout's ledge: an icy floor, a snow roof and a snow wall
    rect("snow", X2, yb - gap - 24, B1, yb),
    rect("air", B1, T1 - 20, B2, yb),
    rect("air", B0, yb - gap, B1, yb),
    rect("ice", X2, yb, B2, yb + 14),
    # the kerbs and the screes
    rect("ice", B2, T1, E1, F1 + 8),
    scree(E1, F1, W1, top + 44, 15),
    rect("ice", E2 - k, T2, E2, F2 + 4),
    scree(E2, F2, W2, yb + 12, 15),
    # the ice room: an icy floor, and the one bank of snow
    rect("air", a1, C - 34, E2 - k, C),
    rect("air", E2 - k - bank, T2, E2 - k, C),
    rect("ice", a1, C, E2 - k - bank, C + 12),
    poly("snow", [[E2 - k - bank, C], [E2 - k, C - bh], [E2 - k + 1, C - bh], [E2 - k + 1, C + 30], [E2 - k - bank, C + 30]]),
    rect("ice", a1, C, a1 + 12, ceilL + 2),
    rect("air", a0, C - 30, a1, D),
    # the last room
    rect("air", a0, D - 34, b0, D),
    rect("stone", a0 - 4, D, b0, D + 14),
    rect("ice", b0 - 12, D, b0, D + dB + 12),
    rect("ice", b0 - 12, D + dB, b1 + 12, D + dB + 14),
    rect("ice", b1, D - 40, b1 + 12, D + dB + 14),
    rect("air", b0, D - 40, b1, D + dB),
]
bp = {
    "name": "Last Light", "kicker": "Level 20",
    "start": "All six jobs, and none to spare. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "Count the drops before you place a guard.",
    "total": 10, "need": 8,
    "jobs": {"guard": guard, "dig": dig, "tunnel": tunnel, "slant": slant, "glide": glide, "build": build},
    "spawn": {"x": sx, "y": S - up, "dir": 1, "first": first, "every": every},
    "burrow": {"x": sx, "y": S - up, "flip": False},
    "door": {"x": door, "y": D},
    "teaches": "All six jobs and none to spare: both guards are for the end.",
    "solution": [
        {"text": "Give the first one a glider. It goes down the long drop alone.", "at": [L1 - 40, S - 34]},
        {"text": "The next one digs where the floor is snow. The rest wait in the hollow.", "at": [(p0 + p1) / 2, S - 34]},
        {"text": "The scout comes back down the rocks: build, up over the ice.", "at": [X1 - 24, y1 - 30]},
        {"text": "Tunnel through the snow, over the ice.", "at": [B0 + 8, yb - 44]},
        {"text": "Down the next rocks: build again. This stair catches the others.", "at": [X2 - 20, y2 - 40]},
        {"text": "The scout stands guard before the deep drop.", "at": [a1 + 46, C - 26]},
        {"text": "Now tunnel out of the hollow.", "at": [hx1 + 8, H + 32]},
        {"text": "One that was turned back: slant down through the snow bank.", "at": [E2 - k - 20, C - 44]},
        {"text": "The first one down stands guard before the well.", "at": [b0 - 34, D - 26]},
        {"text": "Send the upper guard walking, then the lower one.", "at": [a1 + 96, C - 26]},
    ],
    "labels": {"ice": [130, S + 48], "snow": [120, 420], "stone": [452, 420], "soil": [330, 940]},
    "shapes": shapes,
}
if mirror:
    m = lambda x: round(480 - x, 2)
    for s in shapes:
        if 'rect' in s: s['rect'] = [m(s['rect'][2]), s['rect'][1], m(s['rect'][0]), s['rect'][3]]
        if 'poly' in s: s['poly'] = [[m(x), y] for x, y in s['poly']]
    for p in [bp['spawn'], bp['burrow'], bp['door']]: p['x'] = m(p['x'])
    bp['spawn']['dir'] = -1; bp['burrow']['flip'] = True
    for s in bp['solution']: s['at'][0] = m(s['at'][0])
    for v in bp['labels'].values(): v[0] = m(v[0])
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
G = {n: v for n, v in globals().items() if isinstance(v, (int, float)) and not n.startswith('_')}
json.dump(G, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'geo.json'), 'w'), indent=0)
print('run to', L1, '| scout: kerb', T1, 'foot', F1, 'x', E1, X1, 'drop', round(F1 - h1 / n1 * u - S, 1), '| shaft: kerb', T2, 'foot', F2, 'x', E2, X2, 'bare drop', round(F2 - h1 / n1 * (u + .5) - H, 1),
      '| ice room floor', C, 'bank', E2 - k - bank, E2 - k, '| last floor', D)
