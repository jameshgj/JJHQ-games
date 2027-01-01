#!/usr/bin/env python3
"""Writes Level 17's blueprint. usage: gen17.py <level folder> [key=value ...]
Every shape that matters to play is "crisp" (left as drawn by the organic pass). Names used in the notes:
  y0 near floor (the slot), ye entry ledge, S top of the stone shelf (= tunnel, crack and balcony floor)
  band: how far above the shelf a tunnel may run and still pass under the pond's stone (21 high + band of soil)
  xl the ledge's end, A where the ice comes down to the slot, W the pond's near edge, xc/xh/xo the crack: begins, hard roof
  begins, opens on the balcony; xw the balcony's end (the lake), xe the far bank's face, xd the door
"""
import json, os, sys

P = dict(y0=440, D=98, eh=40, xs=58, xl=100, face=114, A=157, W=244, W2=308, rim=320, xc=268, xh=282, xo=300, xw=368, xe=412,
         xd=442, xr=474, H=30, h1=12, run=14, band=30, every=1.2, first=0.6, builds=2, tunnels=2, slants=1, guards=1, slot=20,
         sy=270, seed=17)
for a in sys.argv[2:]:
    k, v = a.split('=')
    P[k] = float(v) if '.' in v else int(v)
globals().update(P)
S, ye, r = y0 + D, y0 - eh, y0 - slot            # r: the slot's roof
top = S - band - 21                               # nothing hard from here down to the shelf, as far as the crack


def shape(mat, pts, crisp=True):
    s = {"mat": mat, "poly": [list(p) for p in pts]}
    if crisp: s["crisp"] = True
    return s


def rect(mat, x0, y0_, x1, y1, crisp=True):
    s = {"mat": mat, "rect": [x0, y0_, x1, y1]}
    if crisp: s["crisp"] = True
    return s


lake = S + 30                                     # the lower lake's surface
shapes = [
    {"mat": "snow", "band": [0, 480], "top": sy, "bottom": y0 + 40},
    {"mat": "soil", "band": [0, 480], "top": y0 + 12, "bottom": 1040, "wobble": [4, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the ice: one slab from the entry cave to the right side. Over the soft part of the slot it stays 16 above the slot's
    # snow roof; from A on it comes down to the slot
    shape("ice", [(face, ye - 74), (face + 40, ye - 82), (A + 60, ye - 78), (330, ye - 84), (480, ye - 78), (480, r + 6), (xr - 4, r + 2), (xr - 30, r - 7), (xe - 30, r - 13), (xw - 20, r - 8), (rim + 16, r),
                  (A, r), (A, r - 16), (face, r - 16)]),
    shape("snow", [(face, r - 16), (A, r - 16), (A, r), (face, r)]),
    # the entry cave, with its ledge of ice: nothing can be dug up there
    shape("air", [(14, ye - 40), (22, ye - 54), (40, ye - 62), (78, ye - 64), (face, ye - 58), (face, y0), (xl, y0), (xl, ye), (14, ye)]),
    rect("ice", 0, ye - 50, 14, ye + 20),
    rect("ice", 14, ye, xl, r),
    rect("snow", 0, r, xl, y0 + 2),
    rect("snow", 0, y0 - 2, W - 8, y0 + 7),                  # the slot's floor, flat
    rect("soil", 0, top - 1, xc + 4, S + 2),                      # the soil along the shelf: nothing hard in the tunnel's way
    # the slot, to the water and over it
    rect("air", xl, r, rim + 14, y0),
    # two dips of one cell. The rules take a Slant unless ice is within 7.36 units, and the dig itself meets it up to 7.9 away
    # while its first row lasts: a strip half a unit wide where a Slant was taken and stopped at once. One unit lower it passes
    rect("air", A - 8, y0 - 1, A - 7, y0 + 1),
    rect("air", xl + 7, y0 - 1, xl + 8, y0 + 1),
    # the pond in its stone bowl; the bowl's right side has a foot that hangs down to S-20: the crack's low end
    shape("stone", [(W - 12, y0), (W - 11, y0 + 16), (W - 4, y0 + 32), (W + 10, y0 + 42), (W + 24, top - 2), (xh - 2, top - 2),
                    (xh, S - 30), (xh, S - 20), (xo, S - 20), (xo + 3, S - 34), (xo + 1, S - 48), (rim - 2, y0 + 30), (rim + 2, y0 + 10),
                    (rim, y0 - 3), (W2, y0 - 3), (W2, y0 + 10), (W, y0 + 10), (W, y0)]),
    shape("air", [(W, y0 - 4), (W2, y0 - 4), (W2, y0 + 6), (W, y0 + 6)]),
    shape("water", [(W, y0 + 6), (W2, y0 + 6), (W2, y0 + 20), (W2 - 6, y0 + 32), (W2 - 20, y0 + 37), (W + 20, y0 + 37), (W + 6, y0 + 30), (W, y0 + 18)]),
    # the far cave: from under the bowl to the right side, under the same ice
    shape("air", [(rim + 2, r), (rim + 16, r), (xw - 20, r - 8), (xe - 30, r - 13), (xr - 30, r - 7), (xr, r + 3), (xr, lake), (xo, lake), (xo, S - 20), (xo + 3, S - 34), (xo + 1, S - 48), (rim - 2, y0 + 30), (rim + 2, y0 + 10)]),
    # the crack under the pond: a tall part with walls of soil, which every good tunnel opens into, then the low end
    shape("soil", [(W - 20, top - 1), (xh - 2, top - 1), (xh - 2, top + 4), (W - 20, top + 4)]),
    shape("air", [(xc, top + 5), (xc + 4, top + 1), (xh - 3, top + 1), (xh, S - 30), (xh, S - 20), (xo, S - 20), (xo, S), (xc, S)]),
    # the lower lake, reaching back under the shelf
    shape("stone", [(128, S + 4), (480, S + 4), (480, S + 92), (430, S + 98), (180, S + 96), (136, S + 84), (120, S + 40)]),
    shape("air", [(146, S + 12), (xe, S + 12), (xe, lake), (142, lake)]),
    shape("water", [(142, lake), (xe, lake), (xe, lake + 34), (xe - 14, lake + 44), (200, lake + 46), (160, lake + 40), (144, lake + 24)]),
    rect("air", xw, S - 2, xe, lake),
    # the shelf: caught the slope, carries the tunnel, ends as a balcony over the lake
    shape("stone", [(0, S), (xw, S), (xw, S + 9), (xw - 8, S + 14), (150, S + 15), (100, S + 20), (0, S + 18)]),
    # the far bank: a low face out of the water, then a slope up to the door's ledge
    shape("stone", [(xe, lake + 50), (xe, S - h1), (xe + run, S - H), (480, S - H), (480, lake + 50)]),
]
labels = {"water": [(W + W2) / 2, y0 + 58]}
bp = {
    "name": "Under the Pond", "kicker": "Level 17",
    "start": "The door is across the pond, and the ice hangs too low for steps. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "Go down before the ice begins, and under the pond.",
    "total": 10, "need": 8,
    "jobs": {"guard": guards, "slant": slants, "tunnel": tunnels, "build": builds},
    "spawn": {"x": xs, "y": ye, "dir": 1, "first": first, "every": every},
    "door": {"x": xd, "y": S - H},
    "burrow": {"x": xs, "y": ye, "flip": False},
    "teaches": "The straight way is shut. Go under it, at the right depth.",
    "solution": [
        {"text": "Guard: hold the band back, behind the first one.", "at": [xl - 14, ye - 26]},
        {"text": "Slant down where the roof is still snow.", "at": [128, y0 + 6]},
        {"text": "Tunnel on along the stone, under the pond.", "at": [(A + xc) / 2 + 20, S - 10]},
        {"text": "Build from the balcony, over the lower lake, up to the door.", "at": [xo + 34, S - 24]},
        {"text": "Send the guard walking.", "at": [xl - 62, ye - 26]}],
    "shapes": shapes, "labels": labels, "organic_seed": seed}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(os.path.join(sys.argv[1], 'blueprint.json'), 'w'), indent=1)
