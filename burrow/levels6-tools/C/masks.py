# <name>_masks.png: collision mask before and after, changed cells in red (both sides), with an enlarged strip of each changed place
import numpy as np
from PIL import Image, ImageDraw, ImageFont
C='/home/claude/work/out/levels6/C'
COL={0:(30,34,46),1:(214,222,236),9:(150,110,80),3:(110,190,205),11:(130,132,140),4:(40,80,160)}
def load(p): return np.fromfile(p,np.uint8).reshape(1040,480)
def rgb(m):
    im=np.zeros(m.shape+(3,),np.uint8)
    for v in np.unique(m): im[m==v]=COL.get(int(v),(255,0,255))
    return im
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
ZOOMS={'two-ways-down':[('8.2 ice up to the floor, x 150..334',(130,410,350,460))],
       'long-way-round':[('9.1 ice toe x 270..276',(250,335,300,375)),('9.2 ice underside 339 to 330',(340,310,400,365)),('9.3 door-room roof down to 576',(90,495,190,615))]}
for n,zs in ZOOMS.items():
    a,b=load(C+'/before/%s/mask.bin'%n),load(C+'/installed/%s/mask.bin'%n); d=a!=b
    A,B=rgb(a),rgb(b)
    for im,m in ((A,a),(B,b)):
        pass
    B2=B.copy(); B2[d]=(230,50,50)
    ys=slice(200,760)
    full=[Image.fromarray(x[ys]) for x in (A,B,B2)]
    W=480*3+40
    zoom=[]
    for title,(x0,y0,x1,y1) in zs:
        k=min(8,int(710/(x1-x0)))
        za=Image.fromarray(A[y0:y1,x0:x1]).resize(((x1-x0)*k,(y1-y0)*k),Image.NEAREST)
        zb=B[y0:y1,x0:x1].copy(); zb[d[y0:y1,x0:x1]]=(230,50,50)
        zb=Image.fromarray(zb).resize(za.size,Image.NEAREST); zoom.append((title,za,zb))
    H=30+560+10+sum(z.height+30 for _,z,_ in zoom)
    s=Image.new('RGB',(W,H),(250,248,243)); dr=ImageDraw.Draw(s)
    for i,(t,im) in enumerate(zip(('before','after','after, %d changed cells in red'%d.sum()),full)):
        dr.text((i*500,6),t,font=F,fill=(0,0,0)); s.paste(im,(i*500,30))
    y=600
    for title,za,zb in zoom:
        dr.text((0,y+6),title+'   (left before, right after)',font=F,fill=(0,0,0)); s.paste(za,(0,y+30)); s.paste(zb,(W-zb.width,y+30)); y+=za.height+30
    s.save(C+'/%s_masks.png'%n); print(n,int(d.sum()),s.size)
