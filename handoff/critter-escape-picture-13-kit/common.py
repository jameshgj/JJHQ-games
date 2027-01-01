from PIL import Image, ImageDraw, ImageFont
import numpy as np, json, os
R='/home/claude/work/out/art13'; GAME=os.environ.get('GAME','/home/claude/work/critter'); L=GAME+'/levels/'; ST='/home/claude/work/critter/levels/'
N='step-by-step'; D13=L+N+'/'; FULL=os.environ.get('FULL',R+'/full1/D.png'); P=1075/480
F='/usr/share/fonts/opentype/inter/Inter-%s.otf'
def font(s,w='Medium'): return ImageFont.truetype(F%w,s)
BG=(245,243,239); INK=(30,28,26)
def tiles(state, base, D, tile):
    # state 1 ajar, 2 open: the picture with the tiles laid over, as the page does
    im=base.copy(); ppu=base.width/480
    box=(round(D['x']*ppu),round(D['y']*ppu))
    for k in range(state):
        t=tile.crop((k*D['tw'],0,(k+1)*D['tw'],D['th']))
        t=t.resize((round(D['w']*ppu),round(D['h']*ppu)),Image.LANCZOS) if abs(D['w']*ppu-D['tw'])>0.5 else t
        im.paste(t,box,t)
    return im
class Sheet:
    def __init__(s,w,h): s.im=Image.new('RGB',(w,h),BG); s.d=ImageDraw.Draw(s.im); s.mw=0; s.mh=0
    def text(s,x,y,t,size=14,w='Medium',width=None):
        f=font(size,w); lines=[]
        for para in t.split('\n'):
            line=''
            for word in para.split(' '):
                n=(line+' '+word).strip()
                if width and s.d.textlength(n,font=f)>width and line: lines.append(line); line=word
                else: line=n
            lines.append(line)
        for i,l in enumerate(lines): s.d.text((x,y+i*(size+4)),l,fill=INK,font=f); s.mw=max(s.mw,x+s.d.textlength(l,font=f))
        h=len(lines)*(size+4); s.mh=max(s.mh,y+h); return h
    def put(s,x,y,im,label=None):
        if label: y+=s.text(x,y,label,14,'SemiBold',width=max(im.width,120))+4
        s.im.paste(im.convert('RGB'),(x,y)); s.mw=max(s.mw,x+im.width); s.mh=max(s.mh,y+im.height); return y+im.height
    def save(s,path,limit=1500000):
        im=s.im.crop((0,0,int(s.mw)+20,int(s.mh)+20))
        for q in (88,86,84,82,80,75):
            im.save(path,'JPEG',quality=q,optimize=True)
            import os
            if os.path.getsize(path)<limit: break
        print(path,im.size,'quality',q,os.path.getsize(path))
