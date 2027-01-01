import json
p='/home/claude/work/out/levels6/B/before/long-way-round/blueprint.json'
b=json.load(open(p))
S=b['shapes']
def find(**kw):
    for s in S:
        if all(s.get(k)==v for k,v in kw.items()): return s
    raise SystemExit('missing %s'%kw)
# the deadly drop becomes a shallow hollow with an ice ramp back up
find(poly=[[14,270],[28,256],[86,256],[86,356],[64,368],[64,640],[14,640]])['poly']=[[14,270],[28,256],[96,256],[96,360],[40,398],[14,398]]
S.remove(find(mat='air',rect=[14,356,80,640]))
i=S.index(find(mat='ice',rect=[82,360,186,380]))
S[i]['rect']=[96,360,186,380]
find(mat='air',rect=[86,330,186,360])['rect']=[92,330,186,360]
S.insert(i+1,{"mat":"ice","poly":[[14,398],[40,398],[96,360],[100,360],[100,378],[44,416],[14,416]],"crisp":True})
# the step under the far bank of the small pool is ice
s_=find(mat="snow",rect=[256,338,278,362]); s_["mat"]="ice"; s_["rect"]=[256,343,278,362]
# a shelf just under the near lip of the small pool
i=S.index(find(mat='water',rect=[196,366,256,394]))
S.insert(i+1,{"mat":"ice","rect":[196,362,201,394],"crisp":True})
find(poly=[[106,529],[122,515],[274,515],[290,529],[290,610],[106,610]])['poly']=[[106,529],[122,515],[320,515],[336,529],[336,610],[106,610]]
find(mat='stone',rect=[96,613,300,632])['rect']=[96,613,350,632]
b['burrow']={"x":134,"y":360,"flip":False}
for st in b['solution']:
    for a,c in [('Guard the drop behind.', 'Guard the hollow behind.'), ('Tunnel through the step under the ice.', 'Tunnel through the snow under the ice.')]: st['text']=st['text'].replace(a,c)
for a,c in [('Guard the drop behind.', 'Guard the hollow behind.'), ('Tunnel through the step under the ice.', 'Tunnel through the snow under the ice.')]: b['lostHint']=b['lostHint'].replace(a,c)
json.dump(b,open('/home/claude/work/critter/levels/long-way-round/blueprint.json','w'),indent=1)
