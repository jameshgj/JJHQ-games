# cure 8.2 tried as: a plain ice strip from y 443 plus two small crisp pieces that follow the floor at the two ends
import numpy as np, json, sys, subprocess
m=np.fromfile('before/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
def floor(x):
    y=420
    while not m[y,x]&1: y+=1
    return max(y,430)
def trace(a,b,bottom):
    pts=[[a,bottom]]
    prev=None
    for x in range(a,b):
        y=floor(x)
        if y!=prev:
            if prev is not None: pts.append([x,prev])
            pts.append([x,y]); prev=y
    pts+=[[b,prev],[b,bottom]]
    return {"mat":"ice","poly":pts,"crisp":True}
la,lb,ra,rb=map(int,sys.argv[1:5])
shapes=[{"mat":"ice","rect":[150,443,334,452]},trace(la,lb,447),trace(ra,rb,447)]
json.dump(shapes,open('ice82.json','w'),separators=(',',':'))
