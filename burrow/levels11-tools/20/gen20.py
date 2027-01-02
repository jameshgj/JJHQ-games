# builds Level 20's blueprint ("Last Light"). usage: python3 gen20.py <out folder> [key=value ...]
# Every number that matters to play is a parameter; the defaults are the level as installed. All x here are for a band that
# sets off to the RIGHT; mirror=1 (the level as installed) turns the whole level round at the end.
#
# Why the shapes refuse what they refuse (row numbers count up from a walker's feet at y):
#   a stair's first piece needs the row y-21 free along 15 columns; a tunnel or slope takes the rows y-21 to y-1 (a slope y too)
#   - a roof 20 above an icy floor: nothing fits (the run);   20 above, of ice, at a closed end: no tunnel back (the hollow)
#   - a ledge 12 wide between a snow wall and an ice kerb: no stair either way, a tunnel only into the wall (the scout's ledge)
#   - a bank steeper than 1 in 1 under ice that runs 21 above it: a slope going up it is taken, one going down it is not
#   - a scree of 0.62: a stair going up it is refused, one coming down always crosses (Level 14)
import json, math, os, sys
P = dict(
    mirror=1,
    top=188,              # the snow's surface
    # 1. the run
    S=330, SL=264,        # its floor (feet at y = S) as far as the hollow; then it climbs to its lip at SL. The lip is so high that not even the
                          # scout's highest stair, which passes under it, breaks the fall (175 kills): the hollow is the only way down for the band
    rs=246, rup=0.6, rstep=8,             # where it starts to climb, how steeply (a stair going up it is refused), and the step at its top
    sx=70, up=11, ch=50,  # spawn and burrow hole; the burrow's chamber stands `up` above the run (nobody steps back up), `ch` high
    gap=20, mouth=8,      # the run's roof above its floor
    over=5,               # the roof reaches this far past the lip, so that a Build at the lip is refused too
    p0=182, p1=232,       # the patch of snow in the run's floor: the only place up there that takes a Dig
    back=31, hx1=237,     # the hollow under it: it reaches `back` units behind the patch, and to hx1. The snow plug in its way out
                          # is 18 thick and the roof of the shaft 20 above it: no twig can be laid out over the pit from there
    slab=16, hh=20,       # the floor over the hollow, and the hollow's height
    # 2. and 3. the two screes: a steep foot, then the slope
    L2=255, u=5,          # the face the hollow opens in; the scout's kerb stands u further in than the run's lip
    u2=4, pit=12, div=8, dh=30, pd=12,    # under the hollow's way out: an ice pit, 12 wide (no stair fits), `pd` deep; its far side stands `dh`
                          # above the scree's foot. Whoever drops from the hollow too soon, glider or not, lives but sits in it;
                          # the scout's stair, from the other side, passes over it
    n1=12, h1=30, slope=0.62, notch=42, notch2=36,      # the scout's kerb stands `notch` above its scree's foot, the shelf `notch2` above the other's
    F2=555, W2=50,        # the shaft's foot, and how far its far wall is from the kerb
    wall1=30, ledge=12, k=10,             # from the shaft to the scout's room: the snow wall, the ledge, the kerb
    F1=523, lip1=10, W1=60,               # the scout's room: its foot, the kerb above the ledge, the length of its scree
    # 4. the ice room
    shelf=41, brow=8,     # the kerb of the shaft is this wide on top, an ice shelf that hangs over the bank, and `brow` more beyond the bank's foot
    bank=31, bh=40, ytop=592,             # the snow bank under the shelf: how long, how high, and its top
    a0=14, a1=70, dA=180,                 # the deadly shaft, and how far down the last room's floor lies
    # 5. the last room
    dc=50, ceilL=748, xR=246,             # its roof: dc under the ice room's floor where the slope comes out, lower over the door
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
H = S + slab + hh; hx0 = p0 - back                  # the hollow's floor, and its closed end
Q2 = L2 - u2; E2 = Q2 + pit + div; X2 = E2 + W2; T2 = F2 - notch2; PF = F2 - dh + pd     # the shaft: the kerb's face, the scree's foot, far wall, kerb top
B0 = X2 + wall1; B1 = B0 + ledge                    # the ledge
E1 = B1 + k; X1 = E1 + W1; T1 = F1 - notch; yb = T1 + lip1; L1 = E1 + u     # the scout's room; L1 is the run's lip
C = ytop + bh; D = C + dA; ceilR = C + dc
K0 = Q2 - shelf; K1 = K0 + bank; Kb = K0 - brow                     # the bank lies under the shelf, from K0 (foot) to K1 (top)
yt = lambda F, W: F - h1 - slope * (W - n1)          # the top of a scree, at its wall
y1, y2 = yt(F1, W1), yt(F2, W2)
open1, open2 = F1 - 104, F2 - 104                    # the openings over the kerbs: every stair passes, with room to stand on it
roof1, roof2 = T1 - 20, T2 - 20                      # the roof over the ledge and over the shelf
cx0, cx1 = sx - 56, sx + 17

def rect(m, x0, y0, x1, y1, crisp=True):
    s = {"mat": m, "rect": [x0, y0, x1, y1]}
    if crisp: s["crisp"] = True
    return s
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": [[round(x, 2), round(y, 2)] for x, y in pts]}
    if crisp: s["crisp"] = True
    return s
def scree(E, F, W, wall_top, under):
    """the stone a walker meets, exactly: the slope and the foot of the wall behind it; `under`: its lower edge"""
    X, t = E + W, yt(F, W)
    return poly("stone", [[E, F], [E + n1, F - h1], [X, t], [X, wall_top], [X + 10, wall_top]] + under)
steps = [C - math.ceil(bh * (i + 1) / bank) for i in range(bank)]      # the bank's surface, column by column: always 1 or 2 up
def stairs(off):
    pts = []
    for i, y in enumerate(steps): pts += [[K0 + i, y + off], [K0 + i + 1, y + off]]
    return pts
n_up = math.ceil((S - SL - rstep) / rup); rt = rs + n_up        # the run climbs over n_up columns, then one step
climb = [S - min(S - SL - rstep, math.floor(rup * (i + 1))) for i in range(n_up)]
def run(off, x1):
    """the run's floor line from the hollow's side to x1, moved down by `off`"""
    pts = [[cx1, S + off], [rs, S + off]]
    for i, y in enumerate(climb): pts += [[rs + i, y + off], [rs + i + 1, y + off]]
    return pts + [[rt, SL + off], [x1, SL + off]]
under2 = lambda x: x + ytop - 21 - K1 - 9            # the rock of the shaft's scree reaches no lower than a slope from the bank's top passes

shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": 720, "wobble": [5, 0]},
    {"mat": "soil", "band": [0, 480], "top": C + 24, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 985, "bottom": 1040, "wobble": [8, 0]},
    # the ice the run lies in
    poly("ice", [[cx1 - 4, S - 44], [cx1 + 60, S - 52], [rs - 20, S - 44], [rs + 40, S - 64], [rt - 10, SL - 50], [L1 + over, SL - 42], [L1 + over, SL + 26], [rt, SL + 34], [rs + 50, S + 8], [X2, S + 24], [L2, S + 20], [hx0 - 20, H + 24], [hx0 - 50, S + 34], [cx1 - 4, S + 28]], False),
    # the rock on the scout's side, from the snow's surface down to the last room
    poly("stone", [[X1 + 3, top + 40], [X1 + 16, top + 14], [480, top + 24], [480, D - 60], [b1 + 8, D - 92], [b1 - 16, ceilR - 16], [B1 + 14, ceilR - 22], [B1 + 2, F1 + 80], [E1 - 6, F1 + 20], [E1 + 3, F1 + 3], [E1 + n1 + 3, F1 - h1 + 6], [X1 + 3, y1 + 6]], False),
    # the cleft the scout goes down, open to the sky
    poly("air", [[L1 + over, top - 40], [X1, top - 40], [X1, y1], [E1 + n1, F1 - h1], [E1, F1], [E1, S + 50], [L1, S + 50], [L1, SL], [L1 + over, SL]], False),
    # the shaft under the hollow's way out
    poly("air", [[L2, S + slab], [X2 - 6, S + slab], [X2, S + slab + 6], [X2, y2], [E2 + n1, F2 - h1], [E2, F2], [E2, PF], [Q2, PF], [Q2, open2], [L2, open2]], False),
    # the ice room and the deadly shaft at its end
    poly("air", [[a0, C - 88], [a0 + 16, C - 104], [a1 + 50, C - 112], [Kb - 24, C - 124], [Kb, roof2], [Kb, C], [a1, C], [a1, D - 8], [a0, D - 8]], False),
    # the last room
    poly("air", [[a0, D - 70], [a1 + 14, D - 70], [a1 + 30, ceilL], [xR - 24, ceilL], [xR - 4, ceilR + 12], [xR + 14, ceilR], [b1 - 22, ceilR], [b1, ceilR + 22], [b1, D], [a0, D]], False),
    # ---- what play hangs on, drawn exactly
    # the burrow's chamber
    poly("air", [[cx0, S - up - ch + 12], [cx0 + 14, S - up - ch], [cx1 - 10, S - up - ch], [cx1, S - up - ch + 10], [cx1, S - up], [cx0, S - up]], False),
    rect("air", cx1 - 14, S - up - 30, cx1, S - up),
    rect("ice", cx0 - 12, S - up, cx1, S + 12),
    rect("ice", cx0 - 12, S - up - 34, cx0, S),
    # the run
    poly("ice", run(-gap - 13, L1 + over) + run(-gap, L1 + over)[::-1]),
    rect("ice", cx1, S - gap - up - 12, cx1 + 40, S - gap),
    rect("air", cx1, S - gap - up, cx1 + mouth, S - gap),
    poly("air", run(-gap, L1 + over) + run(0, L1 + over)[::-1]),
    poly("ice", run(0, L1) + run(slab - 1, L1)[::-1]),
    rect("ice", L2, S, X2 + 8, S + slab),
    poly("ice", [[L2, S + slab], [L2, S], [rs + 30, S - 12], [X2 + 8, S - 26], [X2 + 8, S + slab]]),
    poly("ice", run(0, L1) + run(slab - 1, L1)[::-1]),
    rect("air", L1, SL - gap, L1 + 30, S + 50),
    rect("snow", p0, S, p1, S + slab),
    # the hollow: its roof behind the patch is ice, towards its way out snow
    rect("ice", hx0 - 14, S + slab - 2, p0, H + 12),
    rect("snow", p0, S + slab - 1, L2, H),
    rect("snow", p0, S, p1, S + slab),
    rect("air", hx0, H - hh, hx1, H),
    rect("stone", hx0 - 8, H, L2, H + 13),
    # the cliff faces over the kerbs: ice, so that no Tunnel goes astray there from a stair
    rect("ice", L1 - 10, SL + 4, L1, open1),
    rect("air", B1, open1, L1, T1),
    rect("air", L1, S + 40, L1 + 30, F1 - 60),
    rect("air", E1, open1, L1 + 30, F1 - h1),
    poly("air", [[E1, open1], [X1, open1], [X1, y1], [E1 + n1, F1 - h1], [E1, F1]]),
    rect("ice", B1 - 10, open1 - 10, B1, roof1),
    rect("ice", L2 - 10, H + 13, L2, open2),
    rect("air", Q2 - k, open2, L2, T2),
    rect("air", L2, S + slab, X2 - 4, S + 40),
    rect("air", L2, S + 36, X2, y2 - 2),
    rect("air", Q2, open2, E2, F2 - dh),
    rect("air", Q2, F2 - dh, Q2 + pit, PF),
    poly("air", [[E2, open2], [X2, open2], [X2, y2], [E2 + n1, F2 - h1], [E2, F2]]),
    # the scout's ledge: an icy floor and a snow wall
    rect("snow", X2, yb - 34, B0, yb),
    rect("ice", X2, yb - 29, B0 - 4, yb - 21),                          # over the scout's tunnel: no slope into its ceiling from a stair begun in its mouth
    rect("ice", B0 - 4, roof1 - 12, B1, roof1),
    rect("air", B0, roof1, B1, yb),
    rect("ice", X2, yb, B1, yb + 14),
    # the kerbs and the screes
    rect("ice", B1, T1, E1, F1 + 8),
    scree(E1, F1, W1, top + 44, [[X1 + 10, y1 + 30], [E1 + n1 + 14, F1 + 12], [E1, F1 + 12]]),
    poly("ice", [[Kb, T2], [Q2, T2], [Q2, F2], [Q2, under2(Q2)], [K1, under2(K1)]] + stairs(-21)[::-1] + [[K0, C - 21], [Kb, C - 21]]),
    poly("ice", [[Q2, PF], [Q2 + pit, PF], [Q2 + pit, F2 - dh], [E2, F2 - dh], [E2, under2(E2)], [Q2, under2(Q2)]]),
    scree(E2, F2, W2, yb + 12, [[X2 + 10, under2(X2 + 10)], [E2, under2(E2)]]),
    # the ice room: the roof over the shelf, an icy floor, and the one bank of snow
    rect("ice", Kb + 4, roof2 - 14, Q2 - k, roof2),
    rect("ice", Q2 - k - 10, open2 - 10, Q2 - k, roof2),
    rect("air", Kb - 2, roof2, Q2 - k, T2),
    rect("air", a1, C - 40, Kb, C),
    rect("air", Kb - 26, roof2, Kb, C),
    rect("air", Kb, C - 21, K0, C),
    rect("ice", a1, C, K0, C + 12),
    poly("snow", [[K0, C + 34], [K0, C]] + stairs(0) + [[K1, steps[-1] - 21], [K1, under2(K1)], [E2, under2(E2)], [E2 + 6, under2(E2 + 6)], [E2 + 6, C + 34]]),
    poly("air", stairs(0) + stairs(-21)[::-1]),
    rect("ice", a1, C, a1 + 12, ceilL + 2),
    rect("air", a0, C - 30, a1, D),
    # the last room
    rect("air", a0, D - 34, b0, D),
    rect("stone", a0 - 12, D, b0, D + 14),
    rect("stone", a0 - 12, D - 46, a0, D + 14),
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
        {"text": "Give the first one a glider. It goes down the long drop alone.", "at": [L1 - 30, SL - 34]},
        {"text": "The next one digs where the floor is snow. The rest wait in the hollow.", "at": [(p0 + p1) / 2, S - 34]},
        {"text": "The scout comes back down the rocks: build, up over the ice.", "at": [X1 - 24, y1 - 30]},
        {"text": "Tunnel through the snow, over the ice.", "at": [B0 - 14, yb - 42]},
        {"text": "Down the next rocks: build again. This stair catches the others.", "at": [X2 - 20, y2 - 40]},
        {"text": "The scout stands guard before the deep drop.", "at": [a1 + 46, C - 26]},
        {"text": "Now tunnel out of the hollow.", "at": [hx1 + 8, H + 34]},
        {"text": "One that was turned back: slant down through the snow bank.", "at": [K0 + 6, C - 24]},
        {"text": "The first one down stands guard before the well.", "at": [b0 - 34, D - 26]},
        {"text": "Send the upper guard walking, then the lower one.", "at": [a1 + 92, C - 26]},
    ],
    "labels": {"ice": [128, S + 46], "snow": [112, 462], "stone": [452, 620], "soil": [330, 950]},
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
print('run climbs', rs, rt, 'to', SL, 'lip', L1, '| hollow', hx0, hx1, 'floor', H, '| scout: kerb', T1, 'foot', F1, 'x', E1, X1, 'ledge', B0, B1, 'at', yb, 'bare drop', round(F1 - h1 / n1 * (u + .5) - SL, 1),
      '| shaft: kerb', T2, 'foot', F2, 'x', E2, X2, 'scree top', round(y2, 1), '| pit', PF, 'fall into it', PF - H, '| ice room', C, 'bank', K0, K1, '| last floor', D)
