# Level 8 ice under the first cave: from x 150, its left end kept exactly (a crisp snow block beside it, painted before it is rounded off);
# the right end carried into the wall. usage: python3 mk8.py OUT [right]
import json,sys
b=json.load(open('/home/claude/work/out/levels6/A2/before/two-ways-down/blueprint.json'))
right=int(sys.argv[2]) if len(sys.argv)>2 else 334
i=next(i for i,s in enumerate(b['shapes']) if s.get('rect')==[184,446,334,470])
b['shapes'][i]['rect']=[150,446,right,470]
b['shapes'].insert(i+1,{'mat':'snow','rect':[130,446,150,480],'crisp':True})
json.dump(b,open(sys.argv[1]+'/blueprint.json','w'),indent=1)
