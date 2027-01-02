import sys, io, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/claude/work/critter/tools'); import blueprint as BP
R=os.environ.get('R17','/home/claude/work/out/pic17'); L='/home/claude/work/critter/levels'; NAME='under-the-pond'
OUT=os.environ.get('OUT17','/home/claude/studio/burrow/playtests/2027-01-levels-11-20')
which=sys.argv[1:] or ['main','compare','page']
BG=(244,243,239); INK=(30,30,30)
def font(s,b=False): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf'%('Bold' if b else 'Regular'),s)
TITLE,HEAD,SUB,SMALL=font(30,True),font(15,True),font(15),font(13)
def wrap(d,t,f,w):
    out=['']
    for word in t.split():
        c=(out[-1]+' '+word).strip()
        if d.textlength(c,font=f)<=w or not out[-1]: out[-1]=c
        else: out.append(word)
    return out
def text(d,x,y,t,f,w,lh=19):
    for line in wrap(d,t,f,w):
        assert d.textlength(line,font=f)<=w+1,line
        d.text((x,y),line,font=f,fill=INK); y+=lh
    return y
def save(img,name):
    for q in range(90,40,-2):
        b=io.BytesIO(); img.save(b,'JPEG',quality=q,optimize=True,progressive=True)
        if b.tell()<1000000: break
    open(f'{OUT}/{name}','wb').write(b.getvalue()); print(name,img.size,'q',q,b.tell())
def pic(k): return Image.open(f'{R}/{k}/{NAME}/start.jpg').convert('RGB')
def phone(im,w=390): return im.resize((w,round(w*2329/1075)),Image.LANCZOS)
PPU=1075/480
def crop(im,x0,y0,x1,y1): return im.crop((round(x0*PPU),round(y0*PPU),round(x1*PPU),round(y1*PPU)))

if 'main' in which:
    D=pic('D'); lv=json.load(open(f'{R}/D/{NAME}/level.json')); al=json.load(open(f'{R}/full/D_align.json'))
    worst=max(al[k]['worst'] for k in al if k!='pixels that disagree')
    door=Image.open(f'{R}/D/{NAME}/door.webp').convert('RGBA')
    jb=os.path.getsize(f'{R}/D/{NAME}/start.jpg'); db=os.path.getsize(f'{R}/D/{NAME}/door.webp'); q=json.load(open(f'{R}/scripts/encode_D.json'))['quality']
    ph=phone(D); H=ph.height
    bp=json.load(open(f'{L}/{NAME}/blueprint.json')); mat,back=BP.rasterise(bp,480,1040,960,2080)
    tint=np.zeros((2080,960,4),np.uint8)
    for m,c in (((mat==BP.SNOW)|(mat==BP.SOIL),(255,0,0)),((mat==BP.ICE)|(mat==BP.STONE),(0,0,255)),(mat==BP.WATER,(0,200,0))):
        tint[m]=(*c,128)
    known=np.isin(mat,[BP.AIR,BP.SNOW,BP.SOIL,BP.ICE,BP.STONE,BP.WATER]); assert known.all(), np.unique(mat)
    over=Image.alpha_composite(ph.convert('RGBA'),Image.fromarray(tint,'RGBA').resize(ph.size,Image.NEAREST)).convert('RGB')
    dp=lv['doorPicture']; x,y=round(dp['x']*PPU),round(dp['y']*PPU); tw,th=dp['tw'],dp['th']
    def state(n):
        im=D.convert('RGBA')
        for i in range(n): im.alpha_composite(door.crop((i*tw,0,(i+1)*tw,th)),(x,y))
        return im.crop((x,y,x+tw,y+th)).convert('RGB').resize((260,round(260*th/tw)),Image.LANCZOS)
    X=[20,430,860,1200]; W=1660
    water=crop(D,90,400,480,640)
    crops=[('Snow: the sky edge and the snow under it, full size',crop(D,0,262,190,378)),
           ('Ice: the roof over the low run, full size',crop(D,130,340,300,460)),
           ('Soil, full size',crop(D,140,710,330,815))]
    y1=112; y2=y1+H+70
    y3=y2+H+60
    img=Image.new('RGB',(W,y3+water.height+24),BG); d=ImageDraw.Draw(img)
    d.text((20,16),'Under the Pond (Level 17): the path-traced picture',font=TITLE,fill=INK)
    d.text((20,58),f'start.jpg 1075 × 2329, progressive JPEG, quality {q}, {jb:,} bytes. door.webp 430 × 214, {db:,} bytes. Worst misalignment with the ground {worst:.2f} level units; the lake’s water line 3.3.',font=SUB,fill=INK)
    d.text((X[0],y1-22),'Phone size (390 wide)',font=HEAD,fill=INK); img.paste(ph,(X[0],y1))
    d.text((X[1],y1-22),'The same, its ground laid over at half strength',font=HEAD,fill=INK); img.paste(over,(X[1],y1))
    text(d,X[1],y1+H+8,'Red: snow and soil. Blue: ice and stone (cannot be dug). Green: water. Open parts untinted.',SMALL,390,17)
    yy=y1
    for n,t in enumerate(('Door closed (the picture itself)','Door ajar (tile laid over)','Door open (both tiles laid over)')):
        d.text((X[2],yy-22),t,font=HEAD,fill=INK); s=state(n); img.paste(s,(X[2],yy)); yy+=s.height+32
    yy=y1
    for t,c in crops:
        assert d.textlength(t,font=HEAD)<=430,t
        d.text((X[3],yy-22),t,font=HEAD,fill=INK); img.paste(c,(X[3],yy)); yy+=c.height+32
    assert yy<y2
    for i,(n,t) in enumerate([(NAME,'Level 17, Under the Pond'),('hold-the-line','Level 7, Hold the Line'),('long-way-round','Level 9, The Long Way Round'),('home-before-dark','Level 10, Home Before Dark')]):
        xx=20+i*410; d.text((xx,y2-22),t,font=HEAD,fill=INK)
        img.paste(ph if n==NAME else phone(Image.open(f'{L}/{n}/start.jpg').convert('RGB')),(xx,y2))
    d.text((20,y3-22),'The two waters, the balcony and the door, full size',font=HEAD,fill=INK); img.paste(water,(20,y3))
    save(img,NAME+'.jpg')

if 'compare' in which:
    S,D=pic('S'),pic('D')
    fine=Image.open(f'{R}/prev/crop_fine.png').convert('RGB')
    cr=[fine,crop(S,80,400,480,650),crop(D,80,400,480,650)]
    cw,ch=cr[1].size; assert fine.size==(cw,ch),(fine.size,cw,ch)
    caps=["The tool's option for caves in earth (--fine): a false wall in the gap",'S: the tool as it is','D: cloudy water also in stone (in the level folder)']
    X=[20+i*(cw+20) for i in range(3)]; W=X[2]+cw+20; ps=phone(S); H=ps.height
    y1=100; y2=y1+ch+44
    img=Image.new('RGB',(W,y2+H+20),BG); d=ImageDraw.Draw(img)
    d.text((20,16),'Under the Pond: which water',font=TITLE,fill=INK)
    for i in range(3):
        d.text((X[i],y1-24),caps[i],font=HEAD,fill=INK); assert d.textlength(caps[i],font=HEAD)<=cw; img.paste(cr[i],(X[i],y1))
    sk=Image.open(f'{L}/{NAME}/sketch.png').convert('RGB'); sk=sk.resize((round(sk.width*H/sk.height),H),Image.LANCZOS)
    for i,(im,t) in enumerate([(sk,"The level's sketch"),(ps,'S, whole picture at phone size'),(phone(D),'D, whole picture at phone size')]):
        xx=X[i]+(cw-im.width)//2; d.text((xx,y2-22),t,font=HEAD,fill=INK); img.paste(im,(xx,y2))
    save(img,NAME+'-compare.jpg')

if 'page' in which:
    caps=['1. Just after the start','2. The guard turns the band back','3. Slant: down to the left','4. Tunnelling under the stone',
          '5. The stair half laid','6. On the finished stair, door open','7. Going in at the door','8. No taps: into the pond']
    img=Image.new('RGB',(1660,80+2*(844+40)+10),BG); d=ImageDraw.Draw(img)
    d.text((20,18),'Under the Pond (Level 17): in the page, 390 × 844',font=TITLE,fill=INK)
    for i in range(8):
        x=20+(i%4)*410; y=102+(i//4)*884
        d.text((x,y-24),caps[i],font=HEAD,fill=INK); assert d.textlength(caps[i],font=HEAD)<=390
        img.paste(Image.open(f'{R}/shots/shot{i+1}.jpg').convert('RGB').resize((390,844),Image.LANCZOS),(x,y))
    save(img,NAME+'-in-the-page.jpg')
