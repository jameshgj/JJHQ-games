# view.py <level folder> <out.png> [x0 y0 x1 y1 scale] : the mask in plain colours, one cell = `scale` pixels, a ruler every 20
import sys
from PIL import Image, ImageDraw
d,out=sys.argv[1:3]; x0,y0,x1,y1,s=(list(map(int,sys.argv[3:8])) or [0,240,480,640,2])
b=open(d+'/mask.bin','rb').read(); im=Image.new('RGB',(x1-x0,y1-y0)); p=im.load()
for j in range(y0,y1):
    for i in range(x0,x1):
        c=b[j*480+i]
        p[i-x0,j-y0]=(31,60,132) if c&4 else (199,215,240) if not c&1 else ((122,122,128) if c&8 else (100,190,200)) if c&2 else ((140,100,70) if c&8 else (245,245,250))
im=im.resize(((x1-x0)*s,(y1-y0)*s),Image.NEAREST); g=ImageDraw.Draw(im)
for x in range((x0+19)//20*20,x1,20): g.line([((x-x0)*s,0),((x-x0)*s,6 if x%100 else 14)],fill=(200,0,0)); (x%100==0) and g.text(((x-x0)*s+2,8),str(x),fill=(200,0,0))
for y in range((y0+19)//20*20,y1,20): g.line([(0,(y-y0)*s),(6 if y%100 else 14,(y-y0)*s)],fill=(200,0,0)); (y%100==0) and g.text((16,(y-y0)*s-5),str(y),fill=(200,0,0))
im.save(out)
