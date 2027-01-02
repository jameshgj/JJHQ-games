#!/usr/bin/env python3
"""gen18.py <out folder> [key=value ...]: writes blueprint.json of Level 18, "Both Sides". The defaults are the level as installed.
Then: python3 /home/claude/work/critter/tools/blueprint.py <out folder>

All heights hang on T (the shelf). F the crevasse's foot, A the pit's floor, B the hall's floor, G the ledge under the shaft.
Round 2 (after the sweep of round 1, `round1/`): the slope in the crevasse, the low roof over the pit and the icicles over the shelf,
so that a Build in the crevasse is either refused or right, and no stair can be begun on the shelf.
Round 3 (after the independent check, `check/`): the rim at the crevasse's foot, a spare Guard, a left drop of 180 (was 177)."""
import json, os, random, sys
P = dict(
    T=330,                # the shelf the band walks on
    low=44,               # the roof over the shelf (a lemming is drawn 34 high, the burrow's mound too)
    ice=20, eave=11,      # the icicles under that roof end this high over the shelf: a lemming walks beneath (17), the first twig of a stair
                          # does not fit (21). They hang 12 apart at most, and as far as `eave` past both edges: every Build there is refused.
                          # (Without them a stray stair on the shelf carries walkers over a guard and off the edge: round 1)
    high=62,              # the roofs over the two drops
    LW=30, L=157,         # the crevasse: its far wall, and the shelf's left lip
    R=422, RW=460,        # the shaft: the shelf's right lip, and its far wall (38 wide: a stair gets 12 high at most under the lip)
    D1=180,               # the left drop at the lip: over 175 by 4.5 at least; the lowest stair that the slope allows makes it about 171
    slope=0.64, toe=152, step=4,      # the ice slope up from the crevasse's foot to its far wall: going up it a Build is refused
    rim=12, rx0=158, rx1=166,        # the ice rim at the crevasse's foot: whoever walks there is turned back (so the scout paces until it is
                          # given the Build), but every stair begun on the slope comes down on top of it or over it
    cor=24, rec=12,       # the snow cornice at the left lip, and how far the ice under it stands back
    roof=20,              # the roof over the pit, above the crevasse's foot: a Build in the last 5 units is refused, and no stair goes on
    W0=210, W1=240,       # the wall between pit and hall
    pit=108, kerb=8,      # the pit's depth below the crevasse's foot; how much lower its floor is than the hall's
    sh=46, shx=182,       # the step in the pit: its depth and its edge (whoever walks off the end of the highest stair lands on it)
    plug=30,              # the snow at the wall's foot, from the hall's floor up
    E2=414, led=16, room=56, gal=46,      # the ledge under the shaft; its thickness; the door's headroom; headroom on the ledge
    guard=3,              # one spare: the solution needs two
    door=438, S=240, every=1.5, first=0.6, top=226)
for a in sys.argv[2:]:
    k, v = a.split('=')
    if k not in P: sys.exit('no parameter ' + k)
    P[k] = float(v) if '.' in v else int(v)
g = P
T, L, R, LW, RW = g['T'], g['L'], g['R'], g['LW'], g['RW']
F = T + g['D1']; A = F + g['pit']; B = A - g['kerb']; G = B - g['room'] - g['led']
W0, W1, E2, top, toe = g['W0'], g['W1'], g['E2'], g['top'], g['toe']
Lp = L + g['rec']                       # the pillar's ice under the cornice
HR = G - g['gal']                       # the hall's roof
yS = F - g['step'] - g['slope'] * (toe - LW)      # the slope's top, at the far wall
low, high = T - g['low'], T - g['high']
r = lambda m, x0, y0, x1, y1: {"mat": m, "rect": [x0, y0, x1, y1], "crisp": True}
# the icicles: one every 9.5 to 12.5 units, the long ones all ending at T - ice; short ones between, for the eye only
rnd, icicles = random.Random(18), []
x, last, tip = L - g['eave'] + 3.0, R + g['eave'] - 3.0, T - g['ice']
while True:
    half = rnd.uniform(2.8, 4.2)
    icicles.append([[x - half, low - 1], [x + half, low - 1], [x + 1.6, tip - 6], [x + 1.2, tip], [x - 1.2, tip], [x - 1.6, tip - 6]])
    if x >= last: break
    step = rnd.uniform(9.5, 12.0)
    if x + step > last - 5: step = last - x                       # the last one hangs out over the right edge
    if rnd.random() < 0.7:
        m, d = x + step / 2 + rnd.uniform(-1, 1), rnd.uniform(5, 15)
        icicles.append([[m - 2, low - 1], [m + 2, low - 1], [m + 0.5, low + d], [m - 0.5, low + d]])
    x += step
shapes = [
    {"mat": "snow", "band": [0, 480], "top": top, "bottom": B + 90},
    {"mat": "soil", "band": [0, 480], "top": B + 48, "bottom": 1040, "wobble": [7, 0]},
    {"mat": "stone", "band": [0, 480], "top": 975, "bottom": 1040, "wobble": [8, 0]},
    # the two drops' upper ends and the hall: their roofs are left to the organic pass
    {"mat": "air", "poly": [[LW, high + 16], [LW + 14, high + 2], [L - 30, high], [L - g['eave'], low + 4], [L - 2, low + 4], [L - 2, F - 30], [LW, F - 90]]},
    {"mat": "air", "poly": [[R + 2, low + 4], [R + g['eave'], low + 4], [R + 16, high + 4], [RW - 10, high], [RW, high + 12], [RW, G], [R + 2, G]]},
    {"mat": "air", "poly": [[W1, HR + 12], [W1 + 14, HR], [E2 + 10, HR], [E2 + 10, B], [W1, B]]},
    # the gallery the band walks in
    r("snow", L - g['eave'], low - 34, L + 8, low - 5), r("snow", R - 8, low - 34, R + g['eave'], low - 5),      # (whole corners at its two mouths)
    r("ice", L - g['eave'], low - 9, R + g['eave'], low), r("air", L, low, R, T),
    # left: the crevasse, the hollow under the cornice, the pit under the pillar
    r("air", LW, low + 6, L, F), r("air", L, T + g['cor'], Lp, F), r("air", L, F - g['roof'], W0, A),
    # right: the shaft, its foot, the hall's lower part, the hollow with the door
    r("air", R, low + 6, RW, G), r("air", E2, HR, R, G), r("air", W1, B - 44, E2, B), r("air", E2, G + g['led'], RW, B),
    # ice: every wall a lemming can walk up to, but one
    r("ice", LW - 12, high + 22, LW, F + 16),
    {"mat": "ice", "poly": [[LW - 12, yS], [LW, yS], [toe, F - g['step']], [toe, F], [L + 2, F], [L + 2, F + 16], [LW - 12, F + 16]], "crisp": True},
    r("ice", L - 14, F, g['rx1'], A + 20), r("ice", g['rx0'], F - g['rim'], g['rx1'], F + 2), r("ice", L - 14, F + g['sh'], g['shx'], A + 20), r("ice", L - 14, A, W0, A + 20),
    r("ice", Lp, T + g['cor'], Lp + 14, F - g['roof']), r("ice", Lp, F - g['roof'] - 14, W0, F - g['roof']),
    r("ice", W0, F - g['roof'] - 14, W1, B - g['plug']), r("ice", W0, B, W1, A + 20),
    r("ice", R - 14, T + g['cor'], R, HR), r("ice", RW, high + 20, RW + 12, B + 20), r("ice", E2, G, RW, G + g['led']),
    # snow: the shelf, and the plug
    r("snow", L, T, L + 44, T + g['cor']), r("snow", R - 44, T, R, T + g['cor']), r("snow", L, T, R, T + 12),
    r("snow", W0, B - g['plug'], W1, B),
    r("stone", W1, B, RW + 12, B + 22),
] + [{"mat": "ice", "poly": [[round(a, 2), round(b, 2)] for a, b in p], "crisp": True} for p in icicles]
bp = {
    "name": "Both Sides", "kicker": "Level 18",
    "start": "A long drop on both sides, and the door far below. Eight must get home. Try for all ten.",
    "allHome": "All ten are home.",
    "lostHint": "No one can be on both sides of the wall. Send one down each drop.",
    "total": 10, "need": 8, "jobs": {"guard": g['guard'], "glide": 2, "tunnel": 1, "build": 1},
    "spawn": {"x": g['S'], "y": T, "dir": 1, "first": g['first'], "every": g['every']},
    "burrow": {"x": g['S'], "y": T, "flip": False},
    "door": {"x": g['door'], "y": B},
    "teaches": "Two things to make ready in two places: one scout down each side, while two guards hold the band.",
    "solution": [
        {"text": "Glide for the first one. It floats down the right side.", "at": [R + 19, T + 30]},
        {"text": "Guard the right side.", "at": [318, T - 17]},
        {"text": "Glide for the first one coming back. It floats down the left side.", "at": [L - 24, T + 30]},
        {"text": "Guard the left side.", "at": [L + 28, T - 17]},
        {"text": "Below on the right: tunnel through the snow at the foot of the ice wall.", "at": [W1 + 26, B - 24]},
        {"text": "Below on the left: as it comes back down the slope, build.", "at": [LW + 44, F - 88]},
        {"text": "Send the left guard walking: the band lands on the stair. The right guard goes home last.", "at": [L + 62, T - 17]}],
    "labels": {"ice": [72, F - 14], "snow": [300, T + 70], "stone": [330, B + 12], "soil": [240, B + 130]},
    "shapes": shapes}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(bp, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
print('T %d F %d A %d B %d G %d; left drop %d, right drop %d, pit %d (step at %d); slope top %.0f: highest stair end %.0f above the step' %
      (T, F, A, B, G, F - T, G - T, A - F, F + g['sh'], yS, F + g['sh'] - yS + 36))
