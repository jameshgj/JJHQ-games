# writes blueprint.json for Blue Ice, second round (decoys). usage: python3 gen.py [outdir] [key=val ...]
import json, sys
F0, F1, F2, F3 = 300, 430, 560, 690          # the four floors
SHEET = 28                                  # ice floors
LID = 10                                    # a snow lid over a hollow: Dig and Slant both go straight through
cfg = {"burrow": 24, "A": 54, "Bw": 76, "C": 116, "door": 244}
out = '/home/claude/work/critter/levels/blue-ice'
for a in sys.argv[1:]:
    if '=' in a: k, v = a.split('='); cfg[k] = int(v)
    else: out = a
def R(mat, x0, y0, x1, y1): return {"mat": mat, "rect": [x0, y0, x1, y1], "crisp": True}
def cave(x0, y0, x1, y1, r=12):
    return {"mat": "air", "poly": [[x0, y0 + r], [x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1], [x0, y1]], "crisp": True}
def lid(x, y):        # the soft place: 26 wide of snow, 10 deep, a wider hollow beneath down through the sheet
    return [R("snow", x, y, x + 26, y + LID), R("air", x - 7, y + LID, x + 33, y + SHEET)]
BW = cfg["Bw"]                              # decoy B: left edge of its white wall, in the middle floor

shapes = [
  {"mat": "snow", "band": [0, 480], "top": F0 + 14, "bottom": 780},
  {"mat": "soil", "band": [0, 480], "top": 750, "bottom": 1040, "wobble": [7, 0]},
  {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
  # the five rooms
  cave(282, F0 + SHEET, 444, F1), cave(110, F0 + SHEET, 250, F1),
  cave(BW + 32, F1 + SHEET, 262, F2), cave(294, F1 + SHEET, 420, F2),
  cave(218 if cfg["C"] else 60, F2 + SHEET, 420, F3),
  # decoy A: a sealed room under a gap in the top ice. decoy B: a blind room behind a white wall
  cave(10, F0 + SHEET, 92, F1), cave(12, F1 + SHEET, BW, F2),
  # the sky stays exactly flat on the ice: no snow creeps up on to the surface (a Slant would spend itself on the hump)
  R("air", 0, 200, 480, F0),
  # the ice: the surface, three floors
  R("ice", 0, F0, 480, F0 + SHEET),
  R("ice", 0, F1, 462, F1 + SHEET),
  R("ice", 0, F2, 438, F2 + SHEET),
  R("ice", 90 if cfg["C"] else 42, F3, 438, F3 + 22),
  # the ice walls of the rooms
  R("ice", 444, F0 + SHEET, 462, F1), R("ice", 92, F0 + SHEET, 110, F1),
  R("ice", 0, F0 + SHEET, 10, F1), R("ice", 0, F1 + SHEET, 12, F2),
  R("ice", 420, F1 + SHEET, 438, F2),
  R("ice", 420, F2 + SHEET, 438, F3),
  # the last row's left wall; or, with decoy C, the two walls of its sealed room (x 108..200) and the last room's left wall
  *([R("ice", 90, F2 + SHEET, 108, F3), R("ice", 200, F2 + SHEET, 218, F3)] if cfg["C"] else [R("ice", 42, F2 + SHEET, 60, F3)]),
  *([cave(108, F2 + SHEET, 200, F3)] if cfg["C"] else []),
  # the soft walls (tunnel): snow from floor to roof. two real ones, and decoy B
  R("snow", 250, F0 + SHEET, 282, F1),
  R("snow", 262, F1 + SHEET, 294, F2),
  R("snow", BW, F1 + SHEET, BW + 32, F2),
]
# the soft floors (dig, or slant): three real ones, and decoy A
shapes += lid(370, F0) + lid(152, F1) + lid(356, F2) + lid(cfg["A"], F0) + (lid(cfg["C"], F2) if cfg["C"] else [])
# small pockets of snow shut deep in the ice: they look soft and are not (12 units of blue on top, ice all round)
shapes += [{"mat": "snow", "ellipse": [x, y + 19, 15, 6], "crisp": True} for x, y in ((210, F0), (334, F1), ((322 if cfg["C"] else 140), F2))]

bp = {
  "name": "Blue Ice", "kicker": "Level 12",
  "start": "Blue ice will not be dug. Look where the snow leads. Eight must get home. Try for all ten.",
  "allHome": "All ten are home.",
  "lostHint": " Blue is ice. Dig and tunnel only where the snow shows white.",
  "fact": "",
  "total": 10, "need": 8,
  "jobs": {"dig": 2, "tunnel": 4, "slant": 2},
  "spawn": {"x": cfg["burrow"], "y": F0, "dir": 1, "first": 0.6, "every": 1.2},
  "burrow": {"x": cfg["burrow"], "y": F0, "flip": False},
  "door": {"x": cfg["door"], "y": F3},
  "teaches": "Read the ice. White snow gives way; blue ice does not.",
  "solution": [
    {"text": "Dig where the snow goes through the ice.", "at": [382, 282]},
    {"text": "Tunnel through the white wall.", "at": [292, 412]},
    {"text": "Slant down through the next snow gap.", "at": [165, 412]},
    {"text": "Tunnel through the white wall again.", "at": [250, 542]},
    {"text": "Dig once more. Walk home.", "at": [368, 542]}
  ],
  "labels": {"ice": [200, 320], "snow": [140, 752], "soil": [240, 850]},
  "shapes": shapes
}
json.dump(bp, open(out + '/blueprint.json', 'w'), indent=1)
