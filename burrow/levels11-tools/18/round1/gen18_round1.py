#!/usr/bin/env python3
"""gen18.py <out folder> [key=value ...]: writes blueprint.json of Level 18, "Both Sides". The defaults are the level as installed.
Then: python3 /home/claude/work/critter/tools/blueprint.py <out folder>

All heights hang on T (the shelf). F the crevasse's floor, A the pit's floor, B the hall's floor, G the ledge under the shaft."""
import json, os, sys
P = dict(
    T=330,                # the shelf the band walks on
    LW=30, L=157,         # the crevasse: its far wall, and the shelf's left lip (a stair is 127 long with its first gap)
    R=422, RW=460,        # the shaft: the shelf's right lip, and the far wall (38 wide: a stair gets 12 high at most under the lip)
    D1=177,               # the left drop: 176.5 to 177.5 as the rules count it, over 175; from one stair piece up, 174.5
    cor=24, rec=15,       # the snow cornice at the left lip, and how far the pillar's face stands back under it (room for a stair)
    roof=34,              # headroom over the crevasse's floor under the pillar: a late stair stops there, short of the wall
    W0=225, W1=255,       # the wall between pit and hall
    pit=108, kerb=8,      # the pit's depth below the crevasse's floor; how much lower its floor is than the hall's
    plug=30,              # the snow at the wall's foot, from the hall's floor up
    E2=390, led=16, room=56, gal=46,      # the ledge under the shaft; its thickness; the door's headroom; headroom on the ledge
    door=425, S=240, every=1.5, first=0.6, top=235)
for a in sys.argv[2:]:
    k, v = a.split('=')
    P[k] = float(v) if '.' in v else int(v)
g = P
T, L, R, LW, RW = g['T'], g['L'], g['R'], g['LW'], g['RW']
F = T + g['D1']; A = F + g['pit']; B = A - g['kerb']; G = B - g['room'] - g['led']
W0, W1, E2, top = g['W0'], g['W1'], g['E2'], g['top']
Lp = L + g['rec']                       # the pillar's face under the cornice
HR = G - g['gal']                       # the hall's roof
r = lambda m, x0, y0, x1, y1: {"mat": m, "rect": [x0, y0, x1, y1], "crisp": True}
shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": B + 90},
    {"mat": "soil", "band": [0, 480], "top": B + 48, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the open valley over the shelf
    {"mat": "air", "poly": [[LW, top - 6], [LW + 14, top - 20], [RW - 14, top - 20], [RW, top - 6], [RW, T], [LW, T]]},
    # the hall, its roof and far corner left to the organic pass
    {"mat": "air", "poly": [[W1, HR + 12], [W1 + 14, HR], [E2 + 10, HR], [E2 + 10, B], [W1, B]]},
    r("air", LW, T - 40, RW, T),
    # left: the crevasse, the hollow under the cornice, the pit under the pillar
    r("air", LW, T - 2, L, F), r("air", L, T + g['cor'], Lp, F), r("air", L, F - g['roof'], W0, A),
    # right: the shaft, its foot, the hall's lower part, the hollow with the door
    r("air", R, T - 2, RW, G), r("air", E2, HR, R, G), r("air", W1, B - 44, E2, B), r("air", E2, G + g['led'], RW, B),
    # ice: every wall a lemming can walk up to, but one
    r("ice", LW - 12, top + 24, LW, F + 16), r("ice", LW - 12, F, L, F + 16), r("ice", L - 14, F, L, A + 20),
    r("ice", L - 14, A, W0, A + 20),
    r("ice", Lp, T + g['cor'], Lp + 14, F - g['roof']), r("ice", Lp, F - g['roof'] - 14, W0, F - g['roof']),
    r("ice", W0, F - g['roof'] - 14, W1, B - g['plug']), r("ice", W0, B, W1, A + 20),
    r("ice", R - 14, T + g['cor'], R, HR), r("ice", RW, top + 24, RW + 12, B + 20), r("ice", E2, G, RW, G + g['led']),
    # snow: the shelf's top, and the plug
    r("snow", L, T, L + 44, T + g['cor']), r("snow", R - 44, T, R, T + g['cor']), r("snow", L, T, R, T + 12),
    r("snow", W0, B - g['plug'], W1, B),
    r("stone", W1, B, RW + 12, B + 22),
]
bp = {
    "name": "Both Sides", "kicker": "Level 18",
    "start": "A long drop on both sides, and the door far below. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "No one can be on both sides of the wall. Send one down each drop.",
    "total": 10, "need": 8, "jobs": {"guard": 2, "glide": 2, "tunnel": 1, "build": 1},
    "spawn": {"x": g['S'], "y": T, "dir": 1, "first": g['first'], "every": g['every']},
    "burrow": {"x": g['S'], "y": T, "flip": False},
    "door": {"x": g['door'], "y": B},
    "teaches": "Two things to make ready in two places: one scout down each side, while two guards hold the band.",
    "solution": [
        {"text": "Glide for the first one. It floats down the right side.", "at": [R + 19, T - 24]},
        {"text": "Guard the right side.", "at": [R - 24, T - 24]},
        {"text": "Glide for the first one coming back. It floats down the left side.", "at": [L - 24, T - 24]},
        {"text": "Guard the left side.", "at": [L + 24, T - 24]},
        {"text": "Below on the right: tunnel through the snow at the foot of the ice wall.", "at": [W1 + 26, B - 24]},
        {"text": "Below on the left: turn, then build back under the edge.", "at": [LW + 44, F - 24]},
        {"text": "Send the left guard walking: the band lands on the stair. The right guard goes home last.", "at": [L + 60, T - 24]}],
    "labels": {"ice": [240, F + 30], "snow": [300, T + 80], "stone": [330, B + 12], "soil": [240, B + 130]},
    "shapes": shapes}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
print('T %d F %d A %d B %d G %d; left drop %d, right drop %d, pit %d' % (T, F, A, B, G, F - T, G - T, A - F))
