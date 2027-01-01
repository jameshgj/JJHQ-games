# Cures as crisp pieces traced at quarter-unit precision from the level as it was, so the painted edges look as before.
import numpy as np, json, copy, importlib.util, shutil, subprocess, sys
C='/home/claude/work/out/levels6/C'
spec=importlib.util.spec_from_file_location('bpt','/home/claude/work/critter/tools/blueprint.py'); T=importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
AIR,SNOW,SOIL,ICE,STONE,WATER=range(6)
def load(n): return json.load(open(C+'/before/%s/blueprint.json'%n))
def fine(bp): T._cache.clear(); return T.rasterise(bp,480,1040,1920,4160)[0].copy()
def cells(f):
    m=f[2::4,2::4]
    solid=np.isin(m,(1,2,3,4)); hard=np.isin(m,(3,4)); earth=np.isin(m,(2,4)); water=m==5
    return (solid|(hard<<1)|(water<<2)|(earth<<3)).astype(np.uint8)
def num(v): return int(v) if v==int(v) else v
def pieces(img,mat,box):
    """crisp polygons covering exactly the pixels of `mat` inside box (units), joined column to column where one run meets one run"""
    x0,y0,x1,y1=[int(v*4) for v in box]
    sub=img[y0:y1,x0:x1]==mat
    open_,done=[],[]
    for i in range(sub.shape[1]):
        col=sub[:,i]; d=np.flatnonzero(np.diff(np.concatenate(([0],col.view(np.int8),[0])))); runs=list(zip(d[::2],d[1::2]))
        nxt=[]; used=set()
        for a,b in runs:
            m=[k for k,p in enumerate(open_) if k not in used and p[-1][0]<b and a<p[-1][1]]
            if m: used.add(m[0]); open_[m[0]].append((a,b,i)); nxt.append(open_[m[0]])
            else: nxt.append([(a,b,i)])
        done+=[p for k,p in enumerate(open_) if k not in used]; open_=nxt
    out=[]
    for p in done+open_:
        def side(k):                       # boundary pixels, inclusive: PIL fills the edge pixels of a polygon too
            val=lambda n:p[n][k]-k
            pts=[(p[0][2],val(0))]
            for n in range(1,len(p)):
                v,w,i=val(n-1),val(n),p[n][2]
                if v!=w:
                    grows=(w<v) if k==0 else (w>v)
                    at=i if grows else i-1
                    pts+=[(at,v),(at,w)]
            pts.append((p[-1][2],val(len(p)-1))); return pts
        pts=side(0)+side(1)[::-1]
        out.append({"mat":T.MATS[mat],"poly":[[num((x0+x+.5)/4),num((y0+y+.5)/4)] for x,y in pts],"crisp":True})
    return out
