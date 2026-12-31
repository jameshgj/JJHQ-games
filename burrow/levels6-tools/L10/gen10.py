# builds Level 10's blueprint from helper B's (before/). usage: gen10.py <out folder> [key=value ...]
import json, sys, os
P = dict(L=56, S=160, W=236, w=40, every=0.9, first=0.6, st=290, sw=22, st2=282, sw2=6, rx=150, ry=270, rm='snow', rt=200,
         depth=560, f3=574, pinx=168, ie=372, wall=14, x0=14, sh=5)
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
    # a low roof from the shaft to the burrow: a stair built back over the drop has no room
    {"mat": P['rm'], "poly": [[x0,P['rt']],[P['rx']+14,P['rt']],[P['rx']+8,ry-30],[P['rx']-6,ry],[x0,ry]], "crisp": True},
    # the far bank: the ice step, then ice flush up to where the first dig belongs
    # an ice block in two steps: low on the pool side, so no late stair is cut short on it; tall on its far face, so
    # walkers coming back along the far bank still turn
    {"mat": "ice", "poly": [[W+w,P['st']],[W+w+P['sw']-P['sw2'],P['st']],[W+w+P['sw']-P['sw2'],P['st2']],[W+w+P['sw'],P['st2']],
                            [W+w+P['sw'],302],[W+w,302]], "crisp": True},
    ice([W+w,300,P['ie'],326]),
    ice([286,440,462,466]),
    {"mat":"stone","rect":[34,723,446,742],"crisp":True},
    air([316,410,380,440]),
    ice([190,440,286,460]),
    ice([100,P['f3'],200,P['f3']+20])]
b['shapes'] = shapes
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
