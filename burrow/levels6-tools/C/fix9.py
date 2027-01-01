# Level 9: the three cures as pieces, then tiny crisp rects until the mask equals the target (cured) cell for cell
import numpy as np, json, copy, importlib.util
spec=importlib.util.spec_from_file_location('bpt','/home/claude/work/critter/tools/blueprint.py'); T=importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
base=json.load(open('before/long-way-round/blueprint.json'))
before=np.fromfile('before/long-way-round/mask.bin',np.uint8).reshape(1040,480)
target=np.fromfile('/home/claude/work/out/check4/cured/levels/long-way-round/mask.bin',np.uint8).reshape(1040,480)
def mask(bp):
    T._cache.clear()
    m,b=T.rasterise(bp,480,1040,480,1040)
    solid=np.isin(m,(1,2,3,4)); hard=np.isin(m,(3,4)); earth=np.isin(m,(2,4)); water=m==5
    return (solid|(hard<<1)|(water<<2)|(earth<<3)).astype(np.uint8)
S=base['shapes']
[x for x in S if x.get('rect')==[356,322,394,339]][0]['rect']=[356,322,394,330]     # 9.2
[x for x in S if x.get('rect')==[356,339,394,360]][0]['rect']=[356,330,394,360]     # 9.2
toe={"mat":"ice","rect":[270,352,276,366],"crisp":True}                              # 9.1
def top(x):                                                                          # 9.3: the door room's old ceiling
    y=575
    while not before[y-1,x]&1: y-=1
    return y
pts=[[104,576]];prev=None
for x in range(104,170):
    y=top(x)
    if y!=prev:
        if prev is not None: pts.append([x,prev])
        pts.append([x,y]);prev=y
pts+=[[170,prev],[170,576]]
roof={"mat":"snow","poly":pts,"crisp":True}
S+=[toe,roof]
MAT={0:'air',1:'snow',3:'ice',5:None}
pinned={}
for it in range(7):
    fixes=[]
    for y in sorted(set(k[1] for k in pinned)):
        xs=sorted(k[0] for k in pinned if k[1]==y); i=0
        while i<len(xs):
            j=i
            while j+1<len(xs) and xs[j+1]==xs[j]+1 and pinned[(xs[j+1],y)]==pinned[(xs[i],y)]: j+=1
            v=pinned[(xs[i],y)]; assert v in (0,1,3), v
            fixes.append({"mat":MAT[v],"rect":[xs[i],y,xs[j]+1,y+1],"crisp":True}); i=j+1
    bp=copy.deepcopy(base); bp['shapes']+=fixes
    m=mask(bp); ys,xs_=np.nonzero(m!=target)
    print('pass',it,'fix rects',len(fixes),'cells different',len(ys),flush=True)
    if not len(ys): break
    for x,y in zip(xs_,ys): pinned[(int(x),int(y))]=int(target[y,x])
assert not len(ys)
json.dump(bp,open('bp9.json','w'),indent=1)
