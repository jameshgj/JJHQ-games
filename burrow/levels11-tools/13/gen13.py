#!/usr/bin/env python3
"""Level 13, "Step by Step": writes blueprint.json from a few numbers, so that a shape can be tried and measured.

    python3 gen13.py <level folder> [key=value ...]        then  python3 tools/blueprint.py <level folder>

The band comes out of a burrow in a tall hall and walks RIGHT, down a low passage, to a deep shaft. The one Guard holds it in the
passage; it turns back LEFT through the hall to a rock cliff with the red door on top, too high for one stair.
"""
import json
import sys

P = dict(
    F=520,          # the floor
    XL=70,          # the cliff's face (rock to the left of it)
    N=47,           # the foothold: a step in the rock, this high above the floor (one stair climbs 36, and a walker steps up 9) ...
    nw=10,          # ... and this wide. Without it a stair can stop up to 5 units short of a sheer face, and all fall through the gap
    H=55,           # the rock behind the foothold
    H2=68,          # the ledge where the door stands (a ramp leads up to it)
    door=36,
    R=248,          # the mouth of the passage: the low roof begins here
    roof=33,        # how high the passage is. Not 34 or 35: a stair's top step leaves 18 under a roof, and a guard stops walkers up to 15
                    # above his feet, so under 33 no stair, begun at whatever height, leads over the Guard's head (second check, 1 Jan)
    brink=238,      # the hall's floor is level from the lip to here, then slopes down into a hollow before the rock: the brink is where a
                    # player begins a stair (Level 6 taught it), and from there on back every start works
    hollow=22,      # how deep the hollow is ...
    slope=60,       # ... and how long the slope into it, which walkers climb again (a stair begun up to 9 past the brink still does)
    lump=1,         # a lump of snow under the roof over the far side of the shaft: without it a stair begun at x 412 to 413 or 422 to
                    # 423 ended flush with the far wall, and the Guard was not needed (found by both helpers, 1 Jan)
    lip=430,        # the shaft
    wall=470,       # its far side
    deep=290,       # how far down it goes (175 kills)
    ceil=142,       # the hall's ceiling above the floor
    burrow=250,     # at the mouth itself: wherever the Guard is given, it stands under the low roof
    brow=94,        # a low brow of snow in front of the door: no stair gets higher than 75 there, so none leads over the door
    every=1.2,
    top=292,        # the surface of the snow
    guard=1, build=3,
)
folder = sys.argv[1]
for a in sys.argv[2:]:
    k, v = a.split('=')
    P[k] = type(P[k])(float(v)) if k != 'every' else float(v)
F, XL, N, H, H2, R, roof, lip, wall = (P[k] for k in ('F', 'XL', 'N', 'H', 'H2', 'R', 'roof', 'lip', 'wall'))
XT = XL - P['nw']
C = F - P['ceil']

shapes = [
    {'mat': 'snow', 'band': [0, 480], 'top': P['top'], 'bottom': 760},
    {'mat': 'soil', 'band': [0, 480], 'top': F + 130, 'bottom': 1040, 'wobble': [7, 0]},
    {'mat': 'stone', 'band': [0, 480], 'top': 975, 'bottom': 1040, 'wobble': [8, 0]},
    # stones in the soil, and the rock that the door stands on, rising out of the ground (buried: nothing here touches play)
    {'mat': 'stone', 'stones': [[150, F + 226, 48, 30], [286, F + 290, 60, 38], [356, F + 190, 34, 24], [214, F + 372, 42, 26]]},
    {'mat': 'stone', 'poly': [[0, F - 10], [XL - 2, F - 10], [XL + 8, F + 52], [XL - 4, F + 96], [XL + 14, F + 150], [XL - 10, F + 214], [0, F + 236]]},
    # the hall
    {'mat': 'air', 'poly': [[14, C + 26], [34, C], [R - 22, C], [R - 4, C + 16], [R, C + 40], [R, F], [14, F]]},
    # the passage and the shaft at its end
    {'mat': 'air', 'rect': [R - 30, F - roof, wall, F], 'crisp': True},
    {'mat': 'air', 'rect': [lip, F - roof, wall, F + P['deep']], 'crisp': True},
    # an even floor from the cliff to the lip, and an even roof over the passage
    {'mat': 'air', 'rect': [XL, F - 34, R, F], 'crisp': True},
    {'mat': 'snow', 'rect': [XL, F, lip, F + P['hollow'] + 26], 'crisp': True},
    {'mat': 'air', 'poly': [[XL, F - 2], [P['brink'], F - 2], [P['brink'], F], [P['brink'] - P['slope'], F + P['hollow']], [XL, F + P['hollow']]], 'crisp': True},
    {'mat': 'air', 'rect': [R - 26, F - 84, R, F - 2], 'crisp': True},
    {'mat': 'snow', 'rect': [R, F - roof - 30, wall, F - roof], 'crisp': True},
    *([{'mat': 'snow', 'poly': [[lip + 20, F - roof - 4], [wall + 4, F - roof - 4], [wall + 4, F - 26], [lip + 26, F - 26]], 'crisp': True}] if P['lump'] else []),
    # the brow over the ledge, and the nook the door stands in
    {'mat': 'snow', 'poly': [[0, C - 20], [XL + 4, C - 20], [XL + 4, F - P['brow'] - 12], [XL - 4, F - P['brow']], [0, F - P['brow']]], 'crisp': True},
    # the rock with the ledge, and the air round it exact too: the organic pass would leave a slant at the foothold's edge, and a
    # single stair would do (measured: 38 starts of 470)
    {'mat': 'air', 'rect': [XL, F - 82, XL + 26, F], 'crisp': True},
    {'mat': 'air', 'rect': [14, F - P['brow'], XL, F], 'crisp': True},
    {'mat': 'air', 'rect': [14, F - H2 - 38, XL - 20, F - H2], 'crisp': True},
    {'mat': 'stone', 'poly': [[0, F - H2], [XT - 16, F - H2], [XT, F - H], [XT, F - N], [XL, F - N], [XL, F + P['hollow'] + 22], [0, F + P['hollow'] + 22]], 'crisp': True},
]
bp = {
    'name': 'Step by Step', 'kicker': 'Level 13',
    'start': 'The door is high up on a rock, and a deep hole lies the other way. Eight must get home. Try for all ten.',
    'allHome': 'All ten are home.',
    'lostHint': 'One stair is not high enough. Begin it before the hollow, and begin the next one near the top of the first.',
    'total': 10, 'need': 8, 'jobs': {'guard': P['guard'], 'build': P['build']},
    'spawn': {'x': P['burrow'], 'y': F, 'dir': 1, 'first': 0.6, 'every': P['every']},
    'door': {'x': P['door'], 'y': F - H2},
    'teaches': 'A stair can be begun on top of another stair.',
    'solution': [
        {'text': 'Guard the deep hole at the end of the passage.', 'at': [lip - 44, F - 18]},
        {'text': 'They turn back. Build before the hollow.', 'at': [226, F - 20]},
        {'text': 'Build again when one is near the top of that stair.', 'at': [150, F - 66]},
        {'text': 'Everyone climbs to the door. Send the guard home last.', 'at': [96, F - 104]},
    ],
    'labels': {'stone': [240, 1008], 'soil': [250, 700], 'snow': [330, F - 110]},
    'shapes': shapes,
    'burrow': {'x': P['burrow'], 'y': F, 'flip': False},
}
with open(folder + '/blueprint.json', 'w') as f:
    json.dump(bp, f, indent=1)
    f.write('\n')
