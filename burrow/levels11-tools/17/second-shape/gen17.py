#!/usr/bin/env python3
"""Writes Level 17's blueprint. usage: gen17.py <level folder> [key=value ...]
Every shape that matters to play is "crisp" (left as drawn by the organic pass). Names used in the notes:
  y0 the near floor; the run [xl, xi] under snow with the burrow, then the slot under the ice [xi, W], both 20 high; W..W2 the pond
  S the top of the stone shelf: floor of the tunnel, the crack and the balcony; `band` how far above it nothing hard lies
  xc..xh the crack's tall part (walls of soil), xh..xo its low end under the stone foot, xo..xw the balcony, xw..xe the
  open lake, xe the far bank's face, xd the door
"""
import json, os, sys

P = dict(y0=440, D=104, xs=146, xl=75, xi=153, W=334, W2=394, rim=406, xc=265, xh=279, xo=297, xw=372, xe=416, xd=442, xr=474,
         H=30, h1=12, run=14, band=30, every=1.2, first=0.6, builds=2, tunnels=2, slants=1, guards=1, slot=20, cave=70, sy=285, seed=17)
for a in sys.argv[2:]:
    k, v = a.split('=')
    P[k] = float(v) if '.' in v else int(v)
globals().update(P)
S, r = y0 + D, y0 - slot                          # r: the slot's roof
top = S - band - 21                               # nothing hard from here down to the shelf, as far as the crack
lake = S + 30                                     # the lower lake's surface
c0 = y0 - cave                                    # the cave's roof


def shape(mat, pts, crisp=True):
    s = {"mat": mat, "poly": [list(p) for p in pts]}
    if crisp: s["crisp"] = True
    return s


def rect(mat, x0, y0_, x1, y1, crisp=True):
    s = {"mat": mat, "rect": [x0, y0_, x1, y1]}
    if crisp: s["crisp"] = True
    return s


shapes = [
    {"mat": "snow", "band": [0, 480], "top": sy, "bottom": y0 + 40},
    {"mat": "soil", "band": [0, 480], "top": y0 + 14, "bottom": 1040, "wobble": [5, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the ice: one slab from the cave to the right side, down to the slot's roof; over the far cave it is a low vault
    rect("snow", xl, r - 40, xi, y0 - 1),
    shape("ice", [(xi, c0 - 2), (xi + 40, c0 - 20), (230, c0 - 14), (330, c0 - 22), (480, c0 - 15), (480, r + 6), (xr - 4, r + 2), (xr - 22, r - 8),
                  (rim + 30, r - 11), (rim + 14, r - 5), (rim + 6, r), (xi, r)]),
    # the run's left end: ice down to 20 above the floor, so that a Tunnel into it is refused; a slope passes under it
    shape("ice", [(xl - 24, r - 34), (xl - 6, r - 30), (xl, r - 22), (xl, r), (xl - 30, r), (xl - 33, r - 20)]),
    rect("snow", 0, r, xl, y0 + 2),
    # the run under the snow, 20 high, and the slot, as low, under the ice to the water and over it. Under so low a roof a Build
    # is refused and kept ("No room to build here."); under the ice a Slant is too, and a Tunnel everywhere
    rect("air", xl, r, xi, y0),
    rect("air", xi, r, rim + 6, y0),
    rect("snow", 0, y0 - 2 + 2, W - 10, y0 + 7),              # the floor, flat
    rect("soil", 0, top - 1, xc + 4, S + 2),                  # the soil along the shelf: nothing hard in the tunnel's way
    # two dips of one cell. The rules take a Slant unless ice is within 7.36 units, and the dig itself meets it up to 7.9 away
    # while its first row lasts: a strip half a unit wide where a Slant was taken and stopped at once. One unit lower it passes
    rect("air", xi - 8, y0 - 1, xi - 7, y0 + 1),
    rect("air", xl + 7, y0 - 1, xl + 8, y0 + 1),
    # the pond in its stone bowl, and the stone root that runs from it down to S-20: the crack's low end
    shape("stone", [(W - 12, y0), (W - 11, y0 + 14), (W - 17, y0 + 28), (W - 32, S - 62), (xh + 8, S - 46), (xh, S - 32), (xh, S - 20), (xo, S - 20),
                    (xo + 2, S - 32), (xo + 14, S - 48), (W + 2, S - 58), (W2 - 14, S - 60), (W2 + 2, y0 + 32), (rim + 2, y0 + 12), (rim, y0 - 3),
                    (W2, y0 - 3), (W2, y0 + 10), (W, y0 + 10), (W, y0)]),
    shape("air", [(W, y0 - 4), (W2, y0 - 4), (W2, y0 + 6), (W, y0 + 6)]),
    shape("water", [(W, y0 + 6), (W2, y0 + 6), (W2, y0 + 19), (W2 - 6, y0 + 29), (W2 - 20, y0 + 34), (W + 18, y0 + 34), (W + 5, y0 + 27), (W, y0 + 17)]),
    # the far cave: under the bowl and right of it, up to the same ice
    shape("air", [(rim + 6, r), (rim + 14, r - 5), (rim + 30, r - 11), (xr - 22, r - 8), (xr, r + 3), (xr, lake), (xo, lake), (xo, S - 20), (xo + 2, S - 32),
                  (xo + 14, S - 48), (W + 2, S - 58), (W2 - 14, S - 60), (W2 + 2, y0 + 32), (rim + 2, y0 + 12), (rim, y0 - 3), (rim, r)]),
    # the crack: a tall part with walls and a roof of soil, which every good tunnel opens into, then the low end
    shape("soil", [(xc - 12, top - 4), (xh + 4, top - 4), (xh + 8, S - 46), (xh, S - 32), (xh, top + 4), (xc - 12, top + 4)]),
    shape("air", [(xc, top + 5), (xc + 4, top + 1), (xh - 2, top + 1), (xh, top + 3), (xh, S - 20), (xo, S - 20), (xo, S), (xc, S)]),
    # the lower lake, reaching back under the shelf
    shape("stone", [(128, S + 4), (480, S + 4), (480, S + 92), (430, S + 98), (180, S + 96), (136, S + 84), (120, S + 40)]),
    shape("air", [(146, S + 12), (xe, S + 12), (xe, lake), (142, lake)]),
    shape("water", [(142, lake), (xe, lake), (xe, lake + 34), (xe - 14, lake + 44), (200, lake + 46), (160, lake + 40), (144, lake + 24)]),
    rect("air", xw, S - 2, xe, lake),
    # the shelf: it catches the slope, carries the tunnel and ends as a balcony over the lake
    shape("stone", [(0, S), (xw, S), (xw, S + 9), (xw - 8, S + 14), (150, S + 15), (100, S + 20), (0, S + 18)]),
    # the far bank: a low face out of the water, then a slope up to the door's ledge
    shape("stone", [(xe, lake + 50), (xe, S - h1), (xe + run, S - H), (480, S - H), (480, lake + 50)]),
]
bp = {
    "name": "Under the Pond", "kicker": "Level 17",
    "start": "The door is across the pond, and the ice hangs too low for steps. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "Go down behind the burrow, where there is no ice above, and then under the pond.",
    "total": 10, "need": 8,
    "jobs": {"guard": guards, "slant": slants, "tunnel": tunnels, "build": builds},
    "spawn": {"x": xs, "y": y0, "dir": 1, "first": first, "every": every},
    "door": {"x": xd, "y": S - H},
    "burrow": {"x": xs, "y": y0, "flip": False},
    "teaches": "The straight way is shut. Go round it underneath.",
    "solution": [
        {"text": "Guard: turn the band back before the water.", "at": [xi + 62, y0 - 9]},
        {"text": "Slant down behind the burrow, where the ice ends.", "at": [xl + 42, y0 + 12]},
        {"text": "Tunnel on along the stone, under the pond.", "at": [xc - 24, S - 10]},
        {"text": "The first one out builds, over the lower lake.", "at": [xo + 30, S - 14]},
        {"text": "Send the guard home last.", "at": [xi + 20, y0 - 9]}],
    "shapes": shapes, "labels": {"water": [(W + W2) / 2, y0 + 20], "ice": [250, r - 32], "stone": [250, S + 78], "soil": [120, S - 50], "snow": [60, 320]},
    "organic_seed": seed}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(os.path.join(sys.argv[1], 'blueprint.json'), 'w'), indent=1)
