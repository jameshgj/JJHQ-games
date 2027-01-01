#!/usr/bin/env python3
# Writes Level 16's blueprint. Numbers: BRIEF-builder.md and proto/shape3.mjs. usage: python3 gen16.py
import json, os
OUT = '/home/claude/work/critter/levels/over-the-ice'
crisp = lambda mat, x0, y0, x1, y1: {"mat": mat, "rect": [x0, y0, x1, y1], "crisp": True}
air = lambda *r: crisp('air', *r)
snow = lambda *r: crisp('snow', *r)
ice = lambda *r: crisp('ice', *r)
poly = lambda mat, pts, **k: dict({"mat": mat, "poly": pts}, **k)
band = lambda mat, top, bottom, wob: {"mat": mat, "band": [0, 480], "top": top, "bottom": bottom, "wobble": [wob, 0]}

shapes = [
    band('snow', 250, 1040, 4), band('soil', 570, 1040, 7), band('stone', 975, 1040, 8),
    # the three caves and the way home, with uneven roofs (these may wander)
    poly('air', [[12, 304], [28, 292], [52, 296], [80, 285], [100, 290], [140, 286], [160, 294], [176, 291], [184, 300],
                 [184, 407], [12, 407]]),
    poly('air', [[218, 302], [232, 289], [258, 292], [280, 280], [304, 284], [326, 279], [344, 290], [356, 296],
                 [356, 400], [218, 400]]),
    poly('air', [[380, 338], [390, 318], [410, 305], [426, 310], [446, 300], [462, 316], [468, 344], [468, 520], [380, 520]]),
    poly('air', [[156, 457], [196, 453], [236, 458], [270, 451], [312, 457], [350, 452], [384, 456], [468, 448],
                 [468, 520], [156, 520]]),
    # blue ice showing through behind the ice wall's back and under the door hall, for the look only
    poly('ice', [[376, 276], [383, 292], [381, 330], [384, 366], [381, 398], [383, 424], [376, 434]]),
    # the margins: ice beside the pit and the left cave, and beside the tall cave and the gallery
    poly('ice', [[0, 276], [14, 284], [12, 330], [12, 487], [0, 496]], crisp=True),
    poly('ice', [[468, 292], [480, 284], [480, 540], [468, 532]], crisp=True),

    # --- exact to the unit from here ---
    # the room: lowest air and floor
    air(218, 366, 356, 400), snow(228, 400, 356, 418),
    # the ice wall, from above the roof to under the floor; no snow on its face
    ice(356, 272, 380, 435),
    # the wall between the room and the left cave: snow face x 218, and its far face x 184
    snow(200, 298, 218, 377), air(218, 298, 228, 377), snow(184, 316, 218, 377), air(170, 316, 184, 377),
    # the ice step in the room and under the wall, and the shelf it runs on into
    ice(184, 377, 228, 412),
    air(12, 377, 154, 407), air(154, 389, 184, 407),
    # the ridge: top, the pit's snow face, the shaft's left wall
    snow(66, 407, 156, 419), snow(66, 407, 98, 492),      # (wide enough to leave no crumbs beside the pit's ice)
    snow(140, 407, 156, 462),
    ice(154, 377, 184, 389),
    # the shaft
    air(156, 389, 184, 462), snow(184, 412, 196, 436),
    # the pit: air, floor, ice step
    air(12, 407, 66, 467), snow(12, 467, 66, 480),
    poly('ice', [[56, 456], [79, 456], [83, 460], [84, 468], [80, 476], [72, 481], [62, 480], [56, 477]], crisp=True),
    ice(0, 370, 12, 487),
    # the ice curtain, wide at the roof, about 10 at the tip (36 above the ridge)
    poly('ice', [[104, 270], [144, 270], [137, 306], [133, 336], [130, 352], [130, 371], [120, 371], [119, 356], [115, 334], [111, 304]], crisp=True),
]
bp = {
    "name": "Over the Ice", "kicker": "Level 16",
    "start": "The door is just behind the blue wall. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "Ice cannot be dug. Look at where the snow begins.",
    "total": 10, "need": 8, "jobs": {"guard": 1, "build": 2, "tunnel": 2},
    "spawn": {"x": 288, "y": 400, "dir": 1, "first": 0.6, "every": 1.2},
    "door": {"x": 372, "y": 520},
    "burrow": {"x": 288, "y": 400, "flip": False},
    "teaches": "A stair lifts a tunnel over the ice.",
    "solution": [
        {"text": "Build from the far end of the room, up to the left wall.", "at": [338, 386]},
        {"text": "Tunnel from the stair, over the ice.", "at": [232, 358]},
        {"text": "Guard the way to the pit.", "at": [106, 396]},
        {"text": "Send the guard home last.", "at": [90, 372]}],
    "labels": {"ice": [70, 262], "snow": [262, 262]},
    "shapes": shapes}
os.makedirs(OUT, exist_ok=True)
json.dump(bp, open(OUT + '/blueprint.json', 'w'), indent=1)
