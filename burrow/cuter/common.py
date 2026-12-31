from PIL import Image, ImageDraw, ImageFont, ImageFilter
W=1080; C='/home/claude/work/critter/'; S='/home/claude/work/out/coats/sheets/'
NAMES=["asnow","smallcap","longcape","rusty","golden","palebib","winter","summer","brown"]
SHEET=[Image.open(S+'lem_%d_%s.webp'%(i+1,n)).convert('RGBA') for i,n in enumerate(NAMES)]
F={'walk%d'%i:i for i in range(8)}; F.update(guard=8,fall=9,fall2=10,float=11,climb=12,front=13,land=14,wave=15,exitA=28,exitB=29,exitC=30)
BG=(24,28,38); AMBER=(246,196,84); WHITE=(245,246,250)
def font(s,w='Bold'): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf'%w,s)
def cell(coat,frame,flip=False):
    i=F[frame]; x,y=(i%8)*256,(i//8)*320; c=SHEET[coat].crop((x,y,x+256,y+320))
    return c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c
GW,GH=55*1075/480,68.75*1075/480          # a sprite cell on the level picture, in picture pixels
def put(img,spr,x,y,scale=1.0,zoom=1.0,shadow=True):
    """paste a 256x320 (or larger, same framing) cell with its feet (middle, 0.86 down) at x,y; drawn at game size * scale * zoom"""
    w,h=GW*scale*zoom,GH*scale*zoom
    s=spr.convert('RGBa').resize((max(1,round(w)),max(1,round(h))),Image.LANCZOS).convert('RGBA')
    if shadow:
        sh=Image.new('L',img.size,0); d=ImageDraw.Draw(sh); rw,rh=w*0.19,w*0.045; d.ellipse([x-rw,y-rh,x+rw,y+rh],fill=110)
        sh=sh.filter(ImageFilter.GaussianBlur(max(1,w*0.025))); img.paste((20,14,10),(0,0),sh)
    img.paste(s,(round(x-w/2),round(y-h*0.86)),s)
def title(img,y,text,size=62):
    d=ImageDraw.Draw(img); d.text((W/2,y),text,font=font(size),fill=WHITE,anchor='mm')
def label(img,xy,text,size=34,anchor='mm',fill=AMBER):
    ImageDraw.Draw(img).text(xy,text,font=font(size,'SemiBold'),fill=fill,anchor=anchor)
def rounded(img,pic,x,y,r=28):
    m=Image.new('L',pic.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,pic.width-1,pic.height-1],r,fill=255); img.paste(pic,(x,y),m)
def level(name='dig-down'): return Image.open(C+'levels/%s/start.jpg'%name).convert('RGB')
def save(img,path):
    for q in range(92,50,-3):
        img.save(path,quality=q,progressive=True,optimize=True)
        import os
        if os.path.getsize(path)<900_000: break
    print(path,img.size,os.path.getsize(path),q)
