# fewer pieces: two pinned boxes (the floor strip and the foot of the right wall), traced from the target mask
import numpy as np, json
target=np.fromfile('before/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
reg=target[430:450,150:334]; reg[(reg&1)==1]|=2
def poly(mat,pts): return {"mat":mat,"poly":pts,"crisp":True}
def rect(mat,r): return {"mat":mat,"rect":r,"crisp":True}
def steps(a,b,f):
    out=[];prev=None
    for x in range(a,b):
        y=f(x)
        if y!=prev:
            if prev is not None: out.append([x,prev])
            out.append([x,y]); prev=y
    out.append([b,prev]); return out
def first(x,y,bit):
    while not target[y,x]&bit: y+=1
    return y
def rowend(x,y):                  # first solid cell in row y, going right from x
    while not target[y,x]&1: x+=1
    return x
def build(X0,X1,TOP,W0,WT,WB):
    S=[rect("snow",[X0,424,X1,450]),
       poly("ice",[[150,450]]+steps(150,334,lambda x:first(x,430,2))+[[334,450]]),
       poly("air",[[X0,424]]+steps(X0,330,lambda x:first(x,424,1))+[[330,424]]),
       rect("snow",[W0,WT,X1,WB])]
    pts=[[W0,WT]];prev=None
    for y in range(WT,WB):
        e=rowend(W0,y)
        if e!=prev:
            if prev is not None: pts.append([prev,y])
            pts.append([e,y]);prev=e
    pts+=[[prev,WB],[W0,WB]]
    S.append(poly("air",pts))
    return S
