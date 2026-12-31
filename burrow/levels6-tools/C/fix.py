# add tiny crisp rects for whatever cells still differ from the target (first cave's ice brought up to the floor), until none do
import numpy as np, json, copy, importlib.util, subprocess
spec=importlib.util.spec_from_file_location('bpt','/home/claude/work/critter/tools/blueprint.py'); T=importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
base=json.load(open('before/two-ways-down/blueprint.json'))
before=np.fromfile('before/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
target=before.copy()
reg=target[430:450,150:334]; reg[(reg&1)==1]|=2
assert np.array_equal(target,np.fromfile('/home/claude/work/out/check4/cured/levels/two-ways-down/mask.bin',np.uint8).reshape(1040,480))
def mask(bp):
    T._cache.clear()
    m,b=T.rasterise(bp,480,1040,480,1040)
    solid=np.isin(m,(1,2,3,4)); hard=np.isin(m,(3,4)); earth=np.isin(m,(2,4)); water=m==5
    return (solid|(hard<<1)|(water<<2)|(earth<<3)).astype(np.uint8)
S=json.load(open('ice82.json')); pinned={}
MAT={0:'air',1:'snow',3:'ice'}
for it in range(8):
    fixes=[]
    for y in sorted(set(k[1] for k in pinned)):
        xs=sorted(k[0] for k in pinned if k[1]==y); i=0
        while i<len(xs):
            j=i
            while j+1<len(xs) and xs[j+1]==xs[j]+1 and pinned[(xs[j+1],y)]==pinned[(xs[i],y)]: j+=1
            fixes.append({"mat":MAT[pinned[(xs[i],y)]],"rect":[xs[i],y,xs[j]+1,y+1],"crisp":True}); i=j+1
    bp=copy.deepcopy(base); bp['shapes']+=S+fixes
    m=mask(bp); ys,xs=np.nonzero(m!=target)
    print('pass',it,'fix rects',len(fixes),'cells still different',len(ys),flush=True)
    if not len(ys): break
    for x,y in zip(xs,ys): pinned[(int(x),int(y))]=int(target[y,x])
json.dump(S+fixes,open('ice82_full.json','w'),separators=(',',':'))
