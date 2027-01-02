import numpy as np
from PIL import Image, ImageDraw
W,H=480,1040
m=np.fromfile('/home/claude/work/critter/levels/both-sides/mask.bin',dtype=np.uint8).reshape(H,W)
print('values',{int(v):int((m==v).sum()) for v in np.unique(m)})
col=np.zeros((H,W,3),np.uint8)+np.array([200,215,240],np.uint8)
s=(m&1)>0; h=(m&2)>0; w=(m&4)>0
col[s&~h]=(250,250,250); col[s&h]=(90,190,190); col[w]=(40,60,200)
y0,y1=250,660; z=3
im=Image.fromarray(col[y0:y1]).resize((W*z,(y1-y0)*z),Image.NEAREST); d=ImageDraw.Draw(im)
for x in range(0,W,20):
    d.line([(x*z,0),(x*z,im.height)],fill=(255,120,120) if x%100==0 else (225,200,200)); 
    if x%40==0: d.text((x*z+2,2),str(x),fill=(200,0,0))
for y in range((y0//20+1)*20,y1,20):
    d.line([(0,(y-y0)*z),(im.width,(y-y0)*z)],fill=(255,120,120) if y%100==0 else (225,200,200)); d.text((2,(y-y0)*z+1),str(y),fill=(200,0,0))
im.save('img/map.png')
# exact runs on a few rows and columns
def runs(a):
    out=[];p=0
    for i in range(1,len(a)+1):
        if i==len(a) or a[i]!=a[p]: out.append((p,i-1,int(a[p])));p=i
    return out
name={0:'.',1:'snow',3:'ICE'}
def sh(r): return ' '.join('%d-%d%s'%(a,b,':'+name.get(v,str(v)) if v!=0 else ':air') for a,b,v in r)
for y in (290,300,310,320,329,330,331,345,354,356,360,400,450,480,485,490,500,520,530,534,535,536,540,545,550,552,553,554,560,575,576,577,578,590,599,600,606,607,608,612,613,614,615,620,630): print('row',y,sh(runs(m[y])))
