# My own ruler. For every straight border of the blueprint: a profile across it, 3 px wide along it, in Lab; all places where the colour
# changes fast (peaks of the gradient) within +-8 units; offset in level units (+ = picture is right of / below the ground).
import numpy as np, json, sys
from PIL import Image
from skimage import color
G='/home/claude/studio/burrow/game/levels/break-the-fall/'
TH=2.0
P=sys.argv[1] if len(sys.argv)>1 else G+'start.jpg'
im=np.asarray(Image.open(P).convert('RGB')).astype(float)/255
H,W,_=im.shape; sx=W/480; sy=H/1040
lab=color.rgb2lab(im)
def prof(x,y,nx,ny,half=8,along=1.0,n=321):
    # positions in units along normal
    t=np.linspace(-half,half,n); tx,ty=-ny,nx
    acc=0
    for a in (-along,0,along):
        X=(x+a*tx+t*nx)*sx-0.5; Y=(y+a*ty+t*ny)*sy-0.5
        X=np.clip(X,0,W-1.001);Y=np.clip(Y,0,H-1.001)
        x0=X.astype(int);y0=Y.astype(int);fx=(X-x0)[:,None];fy=(Y-y0)[:,None]
        acc=acc+(lab[y0,x0]*(1-fx)*(1-fy)+lab[y0,x0+1]*fx*(1-fy)+lab[y0+1,x0]*(1-fx)*fy+lab[y0+1,x0+1]*fx*fy)
    return t,acc/3
def edges(t,c):
    k=6
    g=np.linalg.norm(c[2*k:]-c[:-2*k],axis=1); tt=t[k:-k]
    pk=[i for i in range(1,len(g)-1) if g[i]>=g[i-1] and g[i]>g[i+1] and g[i]>TH]
    return [(float(tt[i]),float(g[i])) for i in pk]
SEG=[
('cliff top, snow against sky',[(x,380) for x in range(4,299,2)],(0,1)),
('cliff top, ice against sky',[(x,380) for x in range(302,379,2)],(0,1)),
('face, big ice block against sky',[(380,y) for y in range(383,459,2)],(1,0)),
('face, ice column against sky/trees',[(380,y) for y in range(503,586,2)],(1,0)),
('face, ice column against snow bank/shade',[(380,y) for y in range(586,619,2)],(1,0)),
('cave roof under snow',[(x,460) for x in range(150,243,2)],(0,1)),
('cave roof under ice',[(x,460) for x in range(246,378,2)],(0,1)),
('cave floor (ice strip top)',[(x,500) for x in range(128,378,2)],(0,1)),
('cave left end',[(126,y) for y in range(480,499,1)],(1,0)),
('slab top under snow',[(x,620) for x in range(303,359,2)],(0,1)),
('slab top under ice',[(x,620) for x in range(362,379,1)],(0,1)),
('slab top, open side',[(x,620) for x in range(382,479,2)],(0,1)),
('slab bottom',[(x,642) for x in range(303,479,2)],(0,1)),
('slab left end',[(300,y) for y in range(623,640,1)],(1,0)),
('small ice block left',[(244,y) for y in range(438,459,1)],(1,0)),
('small ice block top',[(x,436) for x in range(246,299,1)],(0,1)),
('big ice block left',[(300,y) for y in range(383,435,1)],(1,0)),
('ice strip top in snow',[(x,500) for x in range(3,125,2)],(0,1)),
('ice strip bottom',[(x,514) for x in range(3,359,2)],(0,1)),
('ice column left',[(360,y) for y in range(516,619,1)],(1,0)),
]
res={}
for name,pts,n in SEG:
    near=[];strong=[];gst=[]
    for (x,y) in pts:
        t,c=prof(x,y,*n); e=edges(t,c)
        if not e: continue
        s=max(e,key=lambda q:q[1]); strong.append(s[0]); gst.append(s[1])
        big=[q for q in e if q[1]>=0.35*s[1]]
        near.append(min(big,key=lambda q:abs(q[0]))[0])
    nr=np.array(near);st=np.array(strong)
    if not len(st): print(name,'NO EDGE FOUND'); continue
    gs=np.array(gst)
    res[name]=dict(grad_med=float(np.median(gs)),grad_min=float(gs.min()),n=len(pts),found=len(nr),strong_med=float(np.median(st)),strong_min=float(st.min()),strong_max=float(st.max()),near_med=float(np.median(nr)),near_worst=float(nr[np.argmax(abs(nr))]))
    i=int(np.argmax(abs(st)))
    print(f'{name:42s} n {len(pts):3d}/{len(nr):3d}  strongest edge: median {np.median(st):+.2f}  range {st.min():+.2f}..{st.max():+.2f}   nearest clear edge: median {np.median(nr):+.2f} worst {nr[np.argmax(abs(nr))]:+.2f}   >3u strongest: {(abs(st)>3).sum()}   strength median {np.median(gs):.0f} min {gs.min():.0f}')
json.dump(res,open('b_ruler.json','w'),indent=1)
