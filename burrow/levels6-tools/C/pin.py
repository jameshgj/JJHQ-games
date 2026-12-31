# cure 8.2: the first cave's floor pinned as crisp pieces traced from the level as it was:
# air above the floor, ice from the floor down over x 150..334, snow just outside both ends, and the foot of the right wall
import numpy as np, json
m=np.fromfile('before/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
def floor(x,lo=424):
    y=lo
    while not m[y,x]&1: y+=1
    return y
def steps(a,b,f):
    out=[];prev=None
    for x in range(a,b):
        y=f(x)
        if y!=prev:
            if prev is not None: out.append([x,prev])
            out.append([x,y]); prev=y
    out.append([b,prev]); return out
def poly(mat,pts): return {"mat":mat,"poly":pts,"crisp":True}
S=[poly("air",[[136,424]]+steps(136,330,floor)+[[330,424]]),
   poly("snow",[[136,447]]+steps(136,150,floor)+[[150,447]]),
   poly("ice",[[150,448]]+steps(150,334,lambda x:max(floor(x),430))+[[334,448]]),
   poly("snow",[[334,448]]+steps(334,338,lambda x:max(floor(x),430))+[[338,448]])]
def wall(x):                     # first air row above the floor's corner, going right: the right wall's own edge
    return next((i for i in range(330,338) if m[x,i]&1),338)
pts=[[330,384]]; prev=None
for y in range(384,412):
    e=wall(y)
    if e!=prev:
        if prev is not None: pts.append([prev,y])
        pts.append([e,y]); prev=e
pts+=[[prev,412],[330,412]]
S.append(poly("air",pts))
json.dump(S,open('ice82.json','w'),separators=(',',':'))
