import sys
from PIL import Image, ImageDraw
# sheet.py out.jpg cols label=file ...
out,cols=sys.argv[1],int(sys.argv[2]); items=[a.split('=',1) for a in sys.argv[3:]]
ims=[(l,Image.open(f).convert('RGB')) for l,f in items]
w=max(i.width for _,i in ims); h=max(i.height for _,i in ims)+26
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*w+(cols-1)*8,rows*h),(20,20,20)); d=ImageDraw.Draw(S)
for k,(l,i) in enumerate(ims):
    x=(k%cols)*(w+8); y=(k//cols)*h; d.text((x+6,y+6),l,fill=(255,230,120)); S.paste(i,(x,y+24))
S.save(out,quality=88); print(out,S.size)
