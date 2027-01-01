import numpy as np, json, copy, importlib.util, itertools, sys
spec=importlib.util.spec_from_file_location('bpt','/home/claude/work/critter/tools/blueprint.py'); T=importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
sys.path.insert(0,'.')
from box import build,target
base=json.load(open('before/two-ways-down/blueprint.json'))
def mask(S):
    bp=copy.deepcopy(base); bp['shapes']+=S; T._cache.clear()
    m,b=T.rasterise(bp,480,1040,480,1040)
    solid=np.isin(m,(1,2,3,4)); hard=np.isin(m,(3,4)); earth=np.isin(m,(2,4)); water=m==5
    return (solid|(hard<<1)|(water<<2)|(earth<<3)).astype(np.uint8)
for a in ((120,340,0,296,364,430),(128,338,0,310,368,424),(120,344,0,300,340,424),(144,338,0,320,384,424)):
    S=build(*a); m=mask(S); ys,xs=np.nonzero(m!=target)
    print(a,len(S),'differ',len(ys), 'x',(int(xs.min()),int(xs.max())) if len(xs) else '', 'y',(int(ys.min()),int(ys.max())) if len(ys) else '',flush=True)
