# Writes levels/break-the-fall/blueprint.json. Run: python3 gen.py  then  (cd /home/claude/work/critter && python3 tools/blueprint.py levels/break-the-fall)
import json
T = 380            # cliff top
F = 380            # cliff face (ground is x < F)
ROOF, FLOOR = 460, 500     # the cave
BASE = 620         # floor at the foot of the cliff
LIN_X, LIN_Y = 244, 436
CAP_X = 300            # the icy brow over the cave's mouth
CL = 126           # back of the cave
SPAWN = 170
def rect(mat, x0, y0, x1, y1, crisp=True):
    s = {'mat': mat, 'rect': [x0, y0, x1, y1]}
    if crisp: s['crisp'] = True
    return s
shapes = [
    rect('snow', 0, BASE, 480, 760),
    {'mat': 'soil', 'band': [0, 480], 'top': 730, 'bottom': 1040, 'wobble': [7, 0]},
    {'mat': 'stone', 'band': [0, 480], 'top': 965, 'bottom': 1040, 'wobble': [8, 0]},
    rect('snow', 0, T, F, BASE + 1),
    {'mat': 'air', 'poly': [[CL, 478], [CL + 8, 466], [CL + 22, ROOF], [F, ROOF], [F, FLOOR], [CL, FLOOR]], 'crisp': True},
    rect('ice', LIN_X, LIN_Y, F, ROOF),
    rect('ice', 0, FLOOR, F, FLOOR + 14),
    rect('ice', CAP_X, T, F, ROOF),      # the ice cap at the lip: a slant there is refused and kept
    rect('ice', F - 20, FLOOR, F, BASE),
    rect('stone', 300, BASE, 480, BASE + 22),
    rect('air', F, 0, 480, BASE),      # nothing juts from the face
    rect('air', 0, 300, F, T),         # and the cliff top is flat
]
bp = {
    'name': 'Break the Fall', 'kicker': 'Level 11',
    'start': 'The door is far below, and the cliff is ice. One long drop is too far. Eight must get home. Try for all ten.',
    'allHome': 'All ten are home.',
    'lostHint': 'Hold the band back, then slope down into the cave under the cliff.',
    'fact': '',
    'total': 10, 'need': 8,
    'jobs': {'guard': 1, 'slant': 2},
    'spawn': {'x': SPAWN, 'y': T, 'dir': 1, 'first': 0.6, 'every': 1.2},
    'door': {'x': 444, 'y': BASE},
    'burrow': {'x': SPAWN, 'y': T, 'flip': False},
    'teaches': 'One fall that is too far can be made into two short ones.',
    'solution': [
        {'text': 'Make the first lemming a guard at the edge.', 'at': [350, 356]},
        {'text': 'As one walks back, start a slope down to the left. It breaks into the cave.', 'at': [262, 356]},
        {'text': 'Everyone walks down the slope, through the cave and drops the short way down.', 'at': [300, 480]},
        {'text': 'Tap the guard twice so it follows them home.', 'at': [356, 356]},
    ],
    'shapes': shapes,
}
json.dump(bp, open('/home/claude/work/critter/levels/break-the-fall/blueprint.json', 'w'), indent=1)
