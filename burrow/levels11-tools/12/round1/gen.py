# writes levels/blue-ice/blueprint.json (run, then: python3 tools/blueprint.py levels/blue-ice)
import json
F0, F1, F2, F3 = 300, 430, 560, 690          # the four floors
SHEET = 28                                  # ice floors
LID = 10                                    # a snow lid over a hollow: Dig and Slant both go straight through
def R(mat, x0, y0, x1, y1): return {"mat": mat, "rect": [x0, y0, x1, y1], "crisp": True}
def cave(x0, y0, x1, y1, r=12):
    return {"mat": "air", "poly": [[x0, y0 + r], [x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1], [x0, y1]], "crisp": True}
def lid(x, y):        # the soft place: 26 wide of snow, 10 deep, a wider hollow beneath down through the sheet
    return [R("snow", x, y, x + 26, y + LID), R("air", x - 7, y + LID, x + 33, y + SHEET)]

shapes = [
  {"mat": "snow", "band": [0, 480], "top": F0 + 14, "bottom": 780},
  {"mat": "soil", "band": [0, 480], "top": 750, "bottom": 1040, "wobble": [7, 0]},
  {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
  # the five rooms
  cave(282, F0 + SHEET, 444, F1), cave(110, F0 + SHEET, 250, F1),
  cave(60, F1 + SHEET, 262, F2), cave(294, F1 + SHEET, 420, F2),
  cave(60, F2 + SHEET, 420, F3),
  # the sky stays exactly flat on the ice: no snow creeps up on to the surface (a Slant would spend itself on the hump)
  R("air", 0, 200, 480, F0),
  # the ice: the surface, three floors
  R("ice", 0, F0, 480, F0 + SHEET),
  R("ice", 42, F1, 462, F1 + SHEET),
  R("ice", 42, F2, 438, F2 + SHEET),
  R("ice", 42, F3, 438, F3 + 22),
  # the ice walls of the rooms
  R("ice", 444, F0 + SHEET, 462, F1), R("ice", 92, F0 + SHEET, 110, F1),
  R("ice", 42, F1 + SHEET, 60, F2), R("ice", 420, F1 + SHEET, 438, F2),
  R("ice", 42, F2 + SHEET, 60, F3), R("ice", 420, F2 + SHEET, 438, F3),
  # the two soft walls (tunnel): snow from floor to roof
  R("snow", 250, F0 + SHEET, 282, F1),
  R("snow", 262, F1 + SHEET, 294, F2),
]
# the three soft floors (dig, or slant)
shapes += lid(370, F0) + lid(152, F1) + lid(356, F2)
# small pockets of snow shut deep in the ice: they look soft and are not (12 units of blue on top, ice all round)
shapes += [{"mat": "snow", "ellipse": [x, y + 19, 15, 6], "crisp": True} for x, y in ((210, F0), (334, F1), (105, F2))]

bp = {
  "name": "Blue Ice", "kicker": "Level 12",
  "start": "Blue ice will not be dug. Find the soft snow. Eight must get home. Try for all ten.",
  "allHome": "All ten are home.",
  "lostHint": " Blue is ice. Dig and tunnel only where the snow shows white.",
  "fact": "",
  "total": 10, "need": 8,
  "jobs": {"dig": 2, "tunnel": 3, "slant": 2},
  "spawn": {"x": 84, "y": F0, "dir": 1, "first": 0.6, "every": 1.2},
  "burrow": {"x": 84, "y": F0, "flip": False},
  "door": {"x": 104, "y": F3},
  "teaches": "Read the ice. White snow gives way; blue ice does not.",
  "solution": [
    {"text": "Dig where the snow goes through the ice.", "at": [382, 282]},
    {"text": "Tunnel through the white wall.", "at": [292, 412]},
    {"text": "Slant down through the next snow gap.", "at": [165, 412]},
    {"text": "Tunnel through the white wall again.", "at": [250, 542]},
    {"text": "Dig once more. Walk home.", "at": [368, 542]}
  ],
  "labels": {"ice": [130, 320], "snow": [140, 752], "soil": [240, 850]},
  "shapes": shapes
}
json.dump(bp, open('/home/claude/work/critter/levels/blue-ice/blueprint.json', 'w'), indent=1)
