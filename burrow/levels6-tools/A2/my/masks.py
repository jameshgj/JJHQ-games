import sys
from PIL import Image, ImageDraw, ImageFont
A='/home/claude/work/out/levels6/A2/'; L='/home/claude/work/critter/levels/'
def panel(path,y0,y1,title,door):
    im=Image.open(path).convert('RGB'); s=im.width/480
    d=ImageDraw.Draw(im)
    x,y=door[0]*s,door[1]*s
    d.rounded_rectangle([x-10*s,y-28*s,x+10*s,y],8*s,fill=(184,55,44))
    im=im.crop((0,int(y0*s),im.width,int(y1*s))).resize((480,y1-y0),Image.LANCZOS)
    out=Image.new('RGB',(480,y1-y0+34),(250,248,243)); out.paste(im,(0,34))
    ImageDraw.Draw(out).text((8,6),title,fill=(20,20,20),font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18))
    return out
def sheet(ps,name):
    W=sum(p.width for p in ps)+8*(len(ps)-1); s=Image.new('RGB',(W,ps[0].height),(200,40,40)); x=0
    for p in ps: s.paste(p,(x,0)); x+=p.width+8
    s.save(A+name); print(name,s.size)
sheet([panel(A+'try/orig7/start.jpg',270,760,'before helper A',(420,440)),
       panel(A+'before/hold-the-line/start.jpg',270,760,"helper A",(420,440)),
       panel(L+'hold-the-line/start.jpg',270,760,'now',(443,440))],'hold-the-line_masks.png')
sheet([panel(A+'before/two-ways-down/start.jpg',270,760,"helper A",(95,720)),
       panel(L+'two-ways-down/start.jpg',270,760,'now',(95,720))],'two-ways-down_masks.png')
