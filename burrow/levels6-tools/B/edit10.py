import json
b=json.load(open('/home/claude/work/out/levels6/B/before/home-before-dark/blueprint.json'))
S=b['shapes']
def find(**kw):
    for s in S:
        if all(s.get(k)==v for k,v in kw.items()): return s
    raise SystemExit('missing %s'%kw)
ice=lambda r:{"mat":"ice","rect":r,"crisp":True}
# the deadly drop becomes a shallow hollow with an ice ramp back up
find(poly=[[20,200],[34,186],[106,186],[106,296],[84,308],[84,560],[20,560]])['poly']=[[20,200],[34,186],[106,186],[106,300],[96,300],[40,338],[20,338]]
S.remove(find(mat='air',rect=[20,296,84,560]))
find(mat='ice',rect=[80,301,226,328])['rect']=[96,300,226,328]
S.append({"mat":"ice","poly":[[20,338],[40,338],[96,300],[100,300],[100,318],[44,356],[20,356]],"crisp":True})
# a shelf under the near lip of the pool; the ice bank a little lower so the stair still clears it
i=S.index(find(mat='water',rect=[232,306,292,334]))
pass #(i+1,ice([232,302,237,334]))
find(mat="ice",rect=[292,278,314,302])["rect"]=[292,280,314,302]
# the far side of the pool: ice up to where the first dig belongs, flush with the floor
find(mat='ice',rect=[300,301,330,326])['rect']=[292,300,372,326]
S.remove(find(mat='ice',rect=[322,306,372,326]))
# lower right chamber and under the wall: all ice, flush
find(mat='ice',rect=[322,444,458,466])['rect']=[286,440,462,466]
S.remove(find(mat='snow',rect=[316,440,380,444]))
# the two dig floors: snow left then ice, ice then snow right, so the two holes never line up
S.append(ice([190,440,286,460]))
S.append(ice([100,580,200,600]))
b['burrow']={"x":168,"y":300,"flip":False}
b['labels']['ice']=[400,456]
for st in b['solution']:
    for a,c in [('Guard the drop behind.', 'Guard the hollow behind.'), ('Hold the drop, cross the water, then go down a floor at a time.', 'Cross the water, then go down a floor at a time.')]: st['text']=st['text'].replace(a,c)
for a,c in [('Guard the drop behind.', 'Guard the hollow behind.'), ('Hold the drop, cross the water, then go down a floor at a time.', 'Cross the water, then go down a floor at a time.')]: b['lostHint']=b['lostHint'].replace(a,c)
json.dump(b,open('/home/claude/work/critter/levels/home-before-dark/blueprint.json','w'),indent=1)
