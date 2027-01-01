#!/usr/bin/env python3
# Level 15, "The Waiting Pit": writes blueprint.json. usage: python3 gen15.py <level folder> [key=value ...]
# The defaults are the level as installed. All numbers are level units; y runs down.
#   H  the hill's floor (burrow, snow patch, lip of the shaft)   S  the shore's floor   T  the cellar's floor (door)
#   PL, PR  the snow patch a Dig can be given on       D0  how deep the stone lies at PL    sl  its slope (1 or more: see below)
#   SX  spawn and burrow       CM  the chute's upper mouth   RS  where its ice floor starts to go down
#   P   the foot of the chute (the hollow's way out)   W1, w1  first water: near edge, width     HX, HW  hole to the cellar
#   W2, w2  second water: its right (near) edge, width   DX  the door
# Why the stone slopes: a Tunnel given in the pit to a lemming facing the shaft has to be refused. Under a slope of one
# row or more per column, going down to the right, the stone one column left of any pit stands higher than that pit's floor.
import json, sys, os
P_ = dict(H=330, hs=65, ls=110, ts=65, PL=82, PR=137, D0=30, sl=1.06, SX=198, CM=214, RS=221, P=318, foot=8, drop=8, W1=378, w1=45, HX=445, RW=462,
          FX=330, W2=270, w2=38, DX=122, every=0.9, first=0.6, L=54, x0=14, shaft=260, lint=20, cc=29, foot1=28, foot2=28, roofS=72, roofT=72, hx=214,
          build=2, tunnel=1, dig=1)
for a in sys.argv[2:]:
    k, v = a.split('='); P_[k] = float(v) if '.' in v else int(v)
globals().update(P_)
S = H + hs; L2 = S + ls; T = L2 + ts           # L2: the landing under the hole, where the second chute begins
def rect(m, *r): return {"mat": m, "rect": list(r), "crisp": True}
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": [list(p) for p in pts]}
    if crisp: s["crisp"] = True
    return s
bedx = PL + (PR - PL - 13) + 3                   # the last column a pit's left side can stand on, and a little more
bedy = H + D0 + sl * (bedx - PL)
plate = [(CM - 4, H), (RS, H), (P - 8, S - foot - 8), (P, S - foot)]                    # top of the ice floor of the chute
under = [(P, S - foot + 4), (P - 8, S - foot - 3), (RS + 4, H + 7), (CM - 4, H + 6)]    # and its underside
def ramp2(x): return L2 + (T - L2) * (HX - 4 - x) / (HX - 4 - FX)
shapes = [
    {"mat": "snow", "band": [0, 480], "top": 215, "bottom": 740},
    {"mat": "soil", "band": [0, 480], "top": 680, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the caves, weathered: the hill's, the shore's, the cellar
    poly("air", [(x0, H - 84), (x0 + 16, H - 98), (CM - 16, H - 98), (CM, H - 84), (CM, H), (x0, H)], False),
    poly("air", [(P + 5, S - roofS + 14), (P + 21, S - roofS), (RW - 16, S - roofS), (RW, S - roofS + 14), (RW, S), (P + 5, S)], False),
    poly("air", [(DX - 30, T - roofT + 14), (DX - 14, T - roofT), (FX - 16, T - roofT), (FX, T - roofT + 14), (FX, T), (DX - 30, T)], False),
    # the deadly shaft, its inner wall of ice
    rect("air", x0, H - 4, L, H + shaft),
    rect("ice", L, H + 24, L + 14, H + shaft),
    # the stone: bare at the lip, then it dives under the snow patch, and comes out again as the floor of the hollow
    poly("stone", [(L, H), (PL, H), (PL, H + D0), (bedx, bedy), (hx, H + hs + 20), (P, S + drop), (P, S + 26), (hx - 20, S + 36), (bedx - 12, bedy + 24), (L + 14, H + 60), (L, H + 40)]),
    rect("air", L, H - 40, CM - 4, H),
    # the hollow under the ice
    poly("air", [(hx, H + 8), (RS + 4, H + 7), (P - 8, S - foot - 3), (P, S - foot + 4), (P, S + drop), (hx, S + 20)]),
    # the chute: air, then its ice floor; low enough that a Build begun in it finds no room
    poly("air", [(CM - 1, H - lint), (RS + 1, H - lint), (RS + 24, H + 13 - cc), (P - 8, S - foot - 8 - cc + 1), (P, S - foot1 - 2), (P + 5, S - foot1), (P + 5, S), (P, S), (P, S - foot), (P - 8, S - foot - 8), (RS, H), (CM - 1, H)]),
    rect("ice", PR, H, CM, H + 6),
    poly("ice", plate + under),
    # the shore, the first water, its far bank
    rect("air", P + 5, S - 50, RW, S),
    rect("ice", P, S, W1 + 6, S + 14),
    rect("ice", W1 - 10, S + 2, W1 + w1 + 10, S + 34),
    rect("air", W1, S - 6, W1 + w1, S + 6),
    rect("water", W1, S + 6, W1 + w1, S + 26),
    rect("ice", W1, S + 2, W1 + 5, S + 26),
    rect("ice", W1 + w1, S, HX, S + 20),
    # the hole, the landing under it, and the second chute down to the cellar: low again, so that no Build is begun in it
    rect("air", HX, S - 6, RW, L2),
    poly("air", [(HX + 1, L2 - lint), (HX - 11, L2 - lint), (HX - 27, ramp2(HX - 27) - cc), (FX, T - foot2), (FX, T), (HX - 4, L2), (HX + 1, L2)]),
    poly("ice", [(RW + 4, L2), (HX - 4, L2), (FX, T), (W2, T), (W2, T + 14), (FX - 4, T + 14), (HX - 8, L2 + 14), (RW + 4, L2 + 14)]),
    rect("ice", RW, S - roofS, RW + 12, L2 + 14),
    # the cellar: the second water and the door's side
    rect("air", DX - 24, T - 52, FX, T),
    rect("ice", W2 - w2 - 10, T + 2, W2 + 10, T + 34),
    rect("air", W2 - w2, T - 6, W2, T + 6),
    rect("water", W2 - w2, T + 6, W2, T + 26),
    rect("ice", W2 - 5, T + 2, W2, T + 26),
    rect("stone", DX - 34, T, W2 - w2, T + 18),
]
bp = {
    "name": "The Waiting Pit", "kicker": "Level 15",
    "start": "Two waters ahead, a deep shaft behind, and nobody to stand guard. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "A hole with stone at the bottom holds a band as well as a guard does.",
    "total": 10, "need": 8, "jobs": {"dig": dig, "tunnel": tunnel, "build": build},
    "spawn": {"x": SX, "y": H, "dir": 1, "first": first, "every": every}, "door": {"x": DX, "y": T},
    "teaches": "There is no guard: a pit dug down on to stone holds the band until the way is ready.",
    "solution": [
        {"text": "Build over the first water. The others turn back.", "at": [W1 - 30, S - 26]},
        {"text": "Dig in the snow on the stone. They fall in, and wait.", "at": [(PL + PR) // 2, H - 26]},
        {"text": "Build over the second water.", "at": [W2 + 34, T - 26]},
        {"text": "Tunnel out of the pit, under the burrow.", "at": [PR + 24, H + 46]},
        {"text": "Out under the ice, over both stairs and home.", "at": [P + 22, S - 26]}],
    "labels": {"water": [W1 + 22, S + 50], "stone": [110, H + 96], "snow": [60, 660], "ice": [400, T + 24]},
    "burrow": {"x": SX, "y": H, "flip": False}, "shapes": shapes}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(os.path.join(sys.argv[1], 'blueprint.json'), 'w'), indent=1)
print('H', H, 'S', S, 'T', T, 'stone at PR side', round(bedy - H, 1), 'below the snow')
