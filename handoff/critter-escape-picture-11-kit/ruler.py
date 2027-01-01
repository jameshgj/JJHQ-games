# own ruler on start.jpg: strongest colour edges across each expected ground edge
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
im=np.asarray(Image.open('/home/claude/work/critter/levels/break-the-fall/start.jpg').convert('RGB'),float)
im=gaussian_filter(im,(0.8,0.8,0)); P=1075/480
def sample(x,y): return np.stack([map_coordinates(im[...,c],[y*P-0.5,x*P-0.5],order=1,mode='nearest') for c in range(3)],-1)
# name: (axis the edge runs along, coordinate, from, to, side that is open: -1 = smaller coordinate, +1 = larger, 0 = none)
E={'cliff top y380, snow x5-295':('x',380,5,295,-1),'cliff top y380, ice lip x305-376':('x',380,305,376,-1),
 'face x380 above cave y385-455':('y',380,385,455,+1),'face x380 below cave y505-612':('y',380,505,612,+1),
 'cave roof y460 x150-376':('x',460,150,376,+1),'cave floor y500 x130-376':('x',500,130,376,-1),'cave left end x126 y480-497':('y',126,480,497,+1),
 'stone top y620, open part x385-425':('x',620,385,425,-1),'stone top y620, open part x465-478':('x',620,465,478,-1),'stone top y620, under snow x305-355':('x',620,305,355,0),
 'stone left end x300 y624-640':('y',300,624,640,0)}
allv=[]
off=np.arange(-6,6.01,0.125)
for n,(ax,c,a,b,side) in E.items():
    res=[]; pos=[]
    for t in np.arange(a+1,b-0.9,3.0):
        tt=t+np.arange(-1,1.01,0.5)
        T,O=np.meshgrid(tt,c+off,indexing='ij')
        v=sample(T,O) if ax=='x' else sample(O,T)
        v=v.mean(0)
        g=np.linalg.norm(v[8:]-v[:-8],axis=1)            # step over 1 unit
        o=off[4:-4]
        peaks=[i for i in range(1,len(g)-1) if g[i]>=g[i-1] and g[i]>=g[i+1] and g[i]>=0.5*g.max() and abs(o[i])<=5]
        if not peaks or g.max()<8: continue
        # the outline: the strong edge met first coming from the open side; with no open side, the strongest
        i=peaks[0] if side<0 else peaks[-1] if side>0 else max(peaks,key=lambda i:g[i])
        res.append(o[i]); pos.append(t)
    r=np.array(res)
    if not len(r): print(n,'no edge found'); continue
    w=np.argmax(np.abs(r)); allv+=list(np.abs(r))
    print('%-40s n=%3d median offset %+.2f (median abs %.2f) worst %+.2f at %s=%.0f'%(n,len(r),np.median(r),np.median(np.abs(r)),r[w],ax,pos[w]))
print('all: n=%d median abs %.2f, p95 %.2f, worst %.2f'%(len(allv),np.median(allv),np.percentile(allv,95),max(allv)))
