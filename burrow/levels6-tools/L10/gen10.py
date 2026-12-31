# builds Level 10's blueprint from helper B's (before/). usage: gen10.py <out folder> [key=value ...]
import json, sys, os
# Round 2 (after check/REPORT.md). The defaults give the level as installed. New parameters:
#   builds  Build count (1; builds=2 is round 1's)
#   roof    1 brings back round 1's low snow roof from the shaft to the burrow (rx, ry, rt, rm); 0 = open sky
#   st/st2  tops of the far-bank ice block's low and tall parts; sw = the block's whole width, sw2 = the tall part's
#   flat    top of the air rect that cuts the floor beside the block exactly flat (x W+w+sw .. ie, down to 300); 0 = none
#   square  1 cuts the air above the low part too: the organic pass else rounds an ice fillet (290 up to 282, x 285..299)
#           into the corner between the two rectangles; square=0 gives the manager's trial_blueprint.json exactly
#   kerb    4: the low part is a kerb at the water's edge (x 276..280, top st), a dip `pen` wide (floor 300) and a step
#           (top st+1) up to the tall part, so that nobody sent back over the block can walk off it into the pool.
#           kerb=0 is the plain low rectangle (the manager's B); kerb=0 square=0 is trial_blueprint.json
#   foot    left edge of the clean foot on the tunnel's far side (air [foot,410,286,440]); 0 = none
P = dict(L=56, S=160, W=236, w=40, every=0.9, first=0.6, st=290, sw=32, st2=282, sw2=8, rx=150, ry=270, rm='snow', rt=200,
         depth=560, f3=574, pinx=168, ie=372, wall=14, x0=14, sh=5, builds=1, roof=0, flat=262, foot=256, square=1, kerb=4, pen=10)
for a in sys.argv[2:]:
    k, v = a.split('=')
    try: P[k] = float(v) if '.' in v else int(v)
    except ValueError: P[k] = v
L, S, W, w, ry, x0 = P['L'], P['S'], P['W'], P['w'], P['ry'], P['x0']
H = os.path.dirname(os.path.abspath(__file__))
b = json.load(open(H + '/before/home-before-dark/blueprint.json'))
old = b['shapes']
air = lambda r: {"mat": "air", "rect": r, "crisp": True}
ice = lambda r: {"mat": "ice", "rect": r, "crisp": True}
def find(**kw):
    for s in old:
        if all(s.get(k) == v for k, v in kw.items()): return s
    raise SystemExit('missing %s' % kw)
base = old[:3]                                             # snow, soil, stone bands
# the top cave, now reaching left over the shaft
top = find(poly=[[96,199],[112,185],[446,185],[462,199],[462,300],[96,300]])
top['poly'] = [[x0,199],[x0+16,185],[446,185],[462,199],[462,300],[x0,300]]
# helper B's two lower chambers, the wall between them, the second left chamber, the door hall: kept
rright = find(poly=[[316,386],[332,372],[446,372],[462,386],[462,440],[316,440]])
left1 = find(poly=[[100,386],[116,372],[270,372],[286,386],[286,440],[100,440]])
wall = find(mat='snow', rect=[286,365,316,442])
left2 = find(poly=[[100,526],[116,512],[270,512],[286,526],[286,580],[100,580]])
hall = find(poly=[[40,666],[56,652],[424,652],[440,666],[440,720],[40,720]])
for p in left2['poly']:
    if p[1] > 560: p[1] = P['f3']
shapes = base + [top, rright, left1, wall, left2, hall,
    # the pool, made narrow, with the ice shelf under its near lip
    ice([W-10,302,W+w+10,344]), air([W,296,W+w,306]),
    {"mat": "water", "rect": [W,306,W+w,334], "crisp": True},
    *([ice([W,302,W+P["sh"],334])] if P["sh"] else []),
    # the deadly shaft, open all the way down; its inner wall is ice, so nothing can be opened into it
    air([x0,296,L-2,P['depth']]),
    ice([L-2,320,L+12,P['depth']+44]),
    # the top floor from the lip to the pool is ice
    air([L,270,W-10,300]), ice([L,300,W-10,320]),
    # round 1's low roof from the shaft to the burrow, only if asked for (roof=1): with one Build it has no job
    *([{"mat": P['rm'], "poly": [[x0,P['rt']],[P['rx']+14,P['rt']],[P['rx']+8,ry-30],[P['rx']-6,ry],[x0,ry]], "crisp": True}]
      if P['roof'] else []),
    # the far bank: an ice block as two clean rectangles, low on the pool's side (no late stair is cut short on it),
    # tall on its far face (walkers coming back turn there); then ice flush to where the first dig belongs, and the
    # floor beside the block cut exactly flat so that its face has no ledge and nobody can climb it from the right
    # kerb=0: the low part is one rectangle. kerb=n: it is a kerb n wide at the water's edge, a dip `pen` wide (floor 300),
    # then a step one unit lower than st: walkers sent back over the block turn at the kerb (10 above the dip)
    *([ice([W+w,P['st'],W+w+P['kerb'],302]), ice([W+w+P['kerb']+P['pen'],P['st']+1,W+w+P['sw']-P['sw2'],302])] if P['kerb']
      else [ice([W+w,P['st'],W+w+P['sw']-P['sw2'],302])]),
    ice([W+w+P['sw']-P['sw2'],P['st2'],W+w+P['sw'],302]),
    ice([W+w,300,P['ie'],326]),
    *([air([W+w+P['sw'],P['flat'],P['ie'],300])] if P['flat'] else []),
    *(([air([W+w,262,W+w+P['kerb'],P['st']]), air([W+w+P['kerb'],262,W+w+P['kerb']+P['pen'],300]),
        air([W+w+P['kerb']+P['pen'],262,W+w+P['sw']-P['sw2'],P['st']+1])] if P['kerb'] else
       [air([W+w,P['flat'] or 262,W+w+P['sw']-P['sw2'],P['st']])]) if P['square'] else []),
    ice([286,440,462,466]),
    {"mat":"stone","rect":[34,723,446,742],"crisp":True},
    air([316,410,380,440]),
    # a clean foot on the tunnel's far side too: no fillet of ice that would keep a one-cell wall after two Tunnels
    *([air([P['foot'],410,286,440])] if P['foot'] else []),
    ice([190,440,286,460]),
    ice([100,P['f3'],200,P['f3']+20])]
b['shapes'] = shapes
b['jobs']['build'] = P['builds']
b['labels']['water'] = [W + 20, 354]
b['pin'] = {"x": P['pinx'], "y": 300}
b['spawn'] = {"x": S, "y": 300, "dir": 1, "first": P['first'], "every": P['every']}
b['burrow'] = {"x": S, "y": 300, "flip": False}
for st in b['solution']:
    if st['text'] == 'Guard the hollow behind.': st['text'] = 'Guard the drop behind.'
b['lostHint'] = 'Hold the drop, cross the water, then go down a floor at a time.'
b['solution'][0]['at'] = [S + 34, 274]
b['solution'][1]['at'] = [S - 30, 280]
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(b, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
