#!/usr/bin/env python3
# Level 15, "The Waiting Pit": writes blueprint.json. usage: python3 gen15.py <level folder> [key=value ...]
# The defaults are the level as installed. All numbers are level units; y runs down.
#   H  the hill's floor (burrow, snow patch, lip of the shaft)   S  the shore's floor   T  the cellar's floor (door)
#   PL, PR  the snow patch a Dig can be given on       D0  how deep the stone lies at PL; from there one row deeper in every column
#   SX  spawn and burrow       CM  the chute's upper mouth   RS  where its ice floor starts to go down
#   P   the foot of the chute (the hollow's way out)   W1, w1  first water: near edge, width     HX, HW  hole to the cellar
#   WX  where the second chute ends, at an ice wall about 16 high: too high to step up, and nobody is lost there   FX  where its ceiling ends   DX  the door
#   x0, L  the shaft: its far edge and its lip   bank: ice on the far side, rising away from it, so that a stair laid over the shaft always comes to land
# Why the stone slopes: a Tunnel given in the pit to a lemming facing the shaft has to be refused. Under a slope of one
# row per column, going down to the right, the stone one column left of any pit stands higher than that pit's floor.
import json, math, sys, os
P_ = dict(H=330, hs=70, ls=102, ts=73, PL=96, PR=136, D0=28, SX=198, CM=214, RS=221, P=318, foot=8, drop=9, lip=16, W1=378, w1=45, HX=445, RW=462,
          FX=330, WX=302, DX=150, every=1.45, first=0.6, L=70, x0=30, rim=4, shaft=320, lint=20, cc=27.5, foot1=28, foot2=27, roofS=72, roofT=72, bulge=5, hx=214,
          build=2, tunnel=1, dig=1)
for a in sys.argv[2:]:
    k, v = a.split('='); P_[k] = float(v) if '.' in v else int(v)
globals().update(P_)
S = H + hs; L2 = S + ls; T = L2 + ts           # L2: the second chute's height at the right wall, under the hole
def rect(m, *r): return {"mat": m, "rect": list(r), "crisp": True}
def poly(m, pts, crisp=True):
    s = {"mat": m, "poly": [list(p) for p in pts]}
    if crisp: s["crisp"] = True
    return s
bedx = PR - 13 + 3                               # the last column a pit's left side can stand on, and a little more
bed, y = [], H + D0                              # the stone's upper edge as whole steps: never two columns level
for x in range(PL, bedx + 1):
    bed += [(x, y), (x + 1, y)]
    y += 2 if (x - PL) % 11 == 10 else 1
bedx, bedy = bed[-1]
LX, LY = P - 2 - lip // 2, S - foot - lip          # the top of the lip: from here two units up for one along
plate = [(CM - 4, H), (RS, H), (LX, LY), (P - 2, S - foot), (P, S - foot)]               # top of the ice floor of the chute
under = [(P, S - foot + 3), (P - 2, S - foot + 3), (LX - 1, LY + 5), (RS + 4, H + 7), (CM - 4, H + 6)]    # and its underside
def ramp2(x): return L2 + (T - L2) * (RW - x) / (RW - FX)
def over(line, up=15):                            # a band of snow lying on a ceiling line, its upper edge a little uneven
    return line + [(x, y - up - 2 * math.sin(x * 0.21)) for x, y in reversed(line)]
def ramp1(x): return H + (LY - H) * (x - RS) / (LX - RS)
roof1 = [(CM - 1, H - lint), (RS + 1, H - lint), (RS + 20, ramp1(RS + 20) - cc), (RS + 38, ramp1(RS + 38) - cc + 1.5), (RS + 56, ramp1(RS + 56) - cc),
         (RS + 72, ramp1(RS + 72) - cc + 1.5), (LX + 1, LY - cc + 1), (P, S - foot1 - 1), (P + 5, S - foot1)]
roof2 = [(HX, ramp2(HX) - cc), (HX - 20, ramp2(HX - 20) - cc), (HX - 42, ramp2(HX - 42) - cc + 1.5), (HX - 64, ramp2(HX - 64) - cc),
         (HX - 88, ramp2(HX - 88) - cc + 1.5), (FX, T - foot2)]
shapes = [
    {"mat": "snow", "band": [0, 480], "top": 215, "bottom": 740},
    {"mat": "soil", "band": [0, 480], "top": 680, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the caves, weathered: the hill's, the shore's, the cellar
    poly("air", [(rim, H - 84), (rim + 16, H - 98), (CM - 16, H - 98), (CM, H - 84), (CM, H), (rim, H)], False),
    poly("air", [(P + 5, S - roofS + 14), (P + 21, S - roofS), (RW - 16, S - roofS), (RW, S - roofS + 14), (RW, S), (P + 5, S)], False),
    poly("air", [(DX - 30, T - roofT + 14), (DX - 14, T - roofT), (FX - 16, T - roofT), (FX, T - roofT + 14), (FX, T), (DX - 30, T)], False),
    # the deadly shaft, its inner wall of ice
    rect("air", x0, H - 9, L, H + shaft),
    rect("ice", L, H + 24, L + 14, H + shaft),
    # the bank on its far side: a slope of one in one, so that a stair's end always lies on it, and no slot is left over the shaft
    poly("air", [(rim, H - 66), (L + 4, H - 66), (L + 4, H), (L, H), (L, H + 6), (x0, H + 6), (x0, H - 8), (rim, H - 8 - x0 + rim)]),
    poly("ice", [(rim, H - 8 - x0 + rim), (x0, H - 8), (x0, H + 30), (18, H + 46), (0, H + 38), (0, H - 12 - x0 + rim), (rim, H - 12 - x0 + rim)]),
    # the stone: bare at the lip, then it dives under the snow patch, and comes out again as the floor of the hollow
    poly("stone", [(L, H), (PL, H)] + bed + [(bedx + 20, bedy + 12), (hx, S + 20), (P - 8, S + drop), (P, S + drop), (P, S + 26), (hx - 20, S + 36), (bedx - 12, bedy + 24), (L + 14, H + 60), (L, H + 40)]),
    # the snow the pit and the tunnel go through, left exactly as drawn: no bump of stone in it, no dip on top
    poly("snow", [(PL, H)] + bed + [(bedx + 20, bedy + 12), (hx, S + 20), (hx, H)]),
    rect("air", L, H - 40, CM - 4, H),
    # the hollow under the ice
    poly("air", [(hx, H + 8), (RS + 4, H + 7), (LX - 1, LY + 5), (P - 2, S - foot + 3), (P, S - foot + 3), (P, S + drop), (P - 8, S + drop), (hx, S + 20)]),
    # the chute: its ceiling of snow, air, then its ice floor; low enough that a Build begun in it finds no room (and is kept)
    poly("snow", over(roof1)),
    poly("air", roof1 + [(P + 5, S), (P, S), (P, S - foot), (P - 2, S - foot), (LX, LY), (RS, H), (CM - 1, H)]),
    rect("ice", PR, H, CM, H + 6),
    poly("ice", plate + under),
    # the shore, the first water, its far bank
    rect("air", P + 5, S - 50, RW, S),
    rect("ice", P, S, W1 + 6, S + 14),
    rect("ice", W1 - 10, S + 2, W1 + w1 + 10, S + 34),
    rect("air", W1, S - 6, W1 + w1, S + 6),
    rect("water", W1, S + 6, W1 + w1, S + 26),
    rect("ice", W1 + w1, S, HX, S + 20),
    # the hole, and under it the second chute down to the cellar: low again, so that no Build is begun in it
    rect("air", HX, S - 6, RW, ramp2(HX)),
    poly("snow", over(roof2)),
    poly("air", [(HX + 1, ramp2(HX) - cc - 4)] + roof2 + [(FX, T), (RW, L2), (RW, ramp2(HX) - cc - 4)]),
    poly("ice", [(RW + 4, L2), (RW, L2), (WX, ramp2(WX)), (WX - 12, ramp2(WX)), (WX - 12, ramp2(WX) + 14), (WX + 8, ramp2(WX) + 14), (RW - 4, L2 + 16), (RW + 4, L2 + 14)]),
    rect("ice", RW, S - roofS, RW + 12, L2 + 14),
    # a bulge of ice over the hole: a stair stops short of it, so there is always room to drop past the stair's end
    poly("ice", [(RW - 7, S - roofS + 2), (RW + 1, S - roofS + 2), (RW + 1, S - 35), (RW - bulge, S - 37), (RW - bulge, S - 58)]),
    poly("air", [(RW - bulge - 24, S - 57), (RW - bulge, S - 57), (RW - bulge, S - 37), (RW, S - 35), (RW, S), (RW - bulge - 24, S)]),
    # the cellar: the chute runs on below the door's floor to a wall too high to step up (a Build begun there is refused, or lands on top)
    rect("air", DX - 24, T - 52, FX, T),
    poly("air", [(FX, T - 30), (FX, T), (WX, ramp2(WX)), (WX, T - 30)]),
    rect("ice", WX - 12, T, WX, ramp2(WX) + 14),
    rect("stone", DX - 34, T, WX - 12, T + 18),
]
bp = {
    "name": "The Waiting Pit", "kicker": "Level 15",
    "start": "Water ahead, a deep shaft behind, and nobody to stand guard. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "A hole with stone at the bottom holds a band as well as a guard does.",
    "total": 10, "need": 8, "jobs": {"dig": dig, "tunnel": tunnel, "build": build},
    "spawn": {"x": SX, "y": H, "dir": 1, "first": first, "every": every}, "door": {"x": DX, "y": T},
    "teaches": "There is no guard: a pit dug down on to stone holds the band until the way is ready.",
    "solution": [
        {"text": "Build over the water. The ones behind turn back.", "at": [W1 - 26, S - 30]},
        {"text": "The first to come back digs in the snow on the stone. The others fall in, and wait.", "at": [(PL + PR) // 2, H - 24]},
        {"text": "Down below, build over the wall at the end of the ice.", "at": [WX + 22, T - 34]},
        {"text": "Tunnel out of the pit. Under the ice, over both stairs, and home.", "at": [PR + 30, H + 46]}],
    "labels": {"water": [W1 + 22, S + 54], "stone": [176, H + 122], "snow": [60, 668], "ice": [396, T + 26]},
    "burrow": {"x": SX, "y": H, "flip": False}, "shapes": shapes,
    "geometry": dict(H=H, S=S, L2=L2, T=T, PL=PL, PR=PR, P=P, W1=W1, w1=w1, HX=HX, RW=RW, FX=FX, WX=WX, x0=x0, DX=DX, L=L, CM=CM, RS=RS, SX=SX, plate=plate[1:])}      # for the scripts beside this file; the tools do not read it
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(os.path.join(sys.argv[1], 'blueprint.json'), 'w'), indent=1)
print('H', H, 'S', S, 'T', T, 'stone at PR side', round(bedy - H, 1), 'below the snow')
