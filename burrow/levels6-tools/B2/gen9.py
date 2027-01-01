# builds Level 9's blueprint from the old one (B/before). usage: gen9.py <out folder> [key=value ...]
import json, sys, os
P = dict(L=56, S=160, W=236, w=40, every=0.9, first=0.6, wx=356, st=346, rx=150, ry=330)
for a in sys.argv[2:]:
    k, v = a.split('='); P[k] = float(v) if '.' in v else int(v)
L, S, W, w, wx = P['L'], P['S'], P['W'], P['w'], P['wx']
b = json.load(open('/home/claude/work/out/levels6/B/before/long-way-round/blueprint.json'))
old = b['shapes']
air = lambda r: {"mat": "air", "rect": r, "crisp": True}
ice = lambda r: {"mat": "ice", "rect": r, "crisp": True}
def find(**kw):
    for s in old:
        if all(s.get(k) == v for k, v in kw.items()): return s
    raise SystemExit('missing %s' % kw)
base = old[:3]
top = find(poly=[[76,269],[92,255],[384,255],[400,269],[400,360],[76,360]])
top['poly'] = [[L-6,269],[L+10,255],[384,255],[400,269],[400,360],[L-6,360]]
shaft = find(poly=[[14,270],[28,256],[86,256],[86,356],[64,368],[64,640],[14,640]])
shaft['poly'] = [[14,270],[28,256],[L+4,256],[L+4,356],[L-4,368],[L-4,640],[14,640]]
rright = find(poly=[[388,300],[400,285],[450,285],[462,300],[462,470],[404,470],[404,360],[388,360]])
low = find(poly=[[90,414],[106,400],[446,400],[462,414],[462,470],[90,470]])
door = find(poly=[[106,529],[122,515],[274,515],[290,529],[290,610],[106,610]])
door['poly'] = [[106,529],[122,515],[320,515],[336,529],[336,610],[106,610]]      # wider door room (helper B)
shapes = base + [top, shaft, rright, low, door,
    ice([wx-18,300,wx+38,322]), ice([wx,322,wx+38,339]),      # ice down to head height: no snow is left above a tunnel
    {"mat": "snow", "rect": [wx,339,wx+38,360], "crisp": True},
    ice([W-10,362,W+w+10,404]), air([W,356,W+w,366]),
    {"mat": "water", "rect": [W,366,W+w,394], "crisp": True},
    ice([W,362,W+5,394]),                                     # shelf under the near lip (helper B)
    air([14,356,L-2,640]),                                    # the shaft, open all the way down
    ice([L-2,380,L+12,640]),                                  # its inner wall is ice, so nothing can be opened into it
    air([L,330,W-10,360]), ice([L,360,W-10,380]),
    # a low roof from the shaft to the burrow: a stair built back over the drop has no room (no second Build instead of the Guard)
    {"mat": "snow", "poly": [[14,240],[P['rx']+14,240],[P['rx']+8,P['ry']-30],[P['rx']-6,P['ry']],[14,P['ry']]], "crisp": True},
    air([W+w+22,330,wx,360]), ice([W+w,360,404,380]),
    ice([W+w,P["st"],W+w+22,362]),                                # the step on the far bank is ice (helper B), lowered
    ice([130,472,300,506]), air([140,466,290,476]), {"mat":"water","rect":[140,476,290,496],"crisp":True},
    ice([140,400,286,424]), ice([286,400,326,444]), ice([290,454,310,474]),
    {"mat":"stone","rect":[96,613,350,632],"crisp":True}]
b['shapes'] = shapes
at = [[206, 334], [110, 334], [wx - 8, 334], [408, 444], [215, 584]]
texts = ['Build over the small pool.', 'Guard the drop behind.', 'Tunnel through the snow under the ice.',
         'The pool is too wide. Slant down under it.', 'Send the guard home last.']
b['solution'] = [{"text": t, "at": a} for t, a in zip(texts, at)]
b['labels']['ice'] = [wx + 4, 282]
b['pin'] = {"x":134,"y":360}
b['spawn'] = {"x": S, "y": 360, "dir": 1, "first": P['first'], "every": P['every']}
b['burrow'] = {"x": S, "y": 360, "flip": False}
os.makedirs(sys.argv[1], exist_ok=True)
json.dump(b, open(sys.argv[1] + '/blueprint.json', 'w'), indent=1)
