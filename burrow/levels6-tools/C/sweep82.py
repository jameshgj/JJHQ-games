# one plain (not crisp) ice polygon painted only over ground; search its few numbers for the closest match to the cured mask
import numpy as np, json, shutil, subprocess, sys, itertools, importlib.util, copy, os
sys.argv=['x']
spec=importlib.util.spec_from_file_location('bpt','/home/claude/work/critter/tools/blueprint.py'); T=importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
base=json.load(open('before/two-ways-down/blueprint.json'))
cured=np.fromfile('/home/claude/work/out/check4/cured/levels/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
def mask(bp):
    T._cache.clear()
    m,b=T.rasterise(bp,480,1040,480,1040)
    solid=np.isin(m,(1,2,3,4)); hard=np.isin(m,(3,4)); earth=np.isin(m,(2,4)); water=m==5
    return (solid|(hard<<1)|(water<<2)|(earth<<3)).astype(np.uint8)
def score(m):
    air=int((((m&1)!=(cured&1))).sum())
    so=[]
    for x in range(150,334):
        y=420
        while not m[y,x]&1: y+=1
        while y<480 and not m[y,x]&2: so.append((x,y)); y+=1
    return int((m!=cured).sum()),air,len(so)
def shape(left,top,cx,cy,wy,right):
    return {"mat":"ice","poly":[[left,top],[cx,top],[cx,cy],[330,cy],[330,wy],[right,wy],[right,452],[left,452]]}
if __name__=='__main__':
    res=[]
    for left,top,cx,cy,wy,right in itertools.product((145,147),(443,),(312,318,323),(440,),(426,430),(334,338)):
        bp=copy.deepcopy(base); bp['shapes'].append(shape(left,top,cx,cy,wy,right))
        s=score(mask(bp)); res.append((s,(left,top,cx,cy,wy,right))); print(s,(left,top,cx,cy,wy,right),flush=True)
    print('best by snow-over-ice then diff',sorted(res,key=lambda r:(r[0][2],r[0][0]))[:6])
