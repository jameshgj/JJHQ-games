import sys, io, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/claude/work/critter/tools'); import blueprint as BP
R='/home/claude/work/out/pic20'; L='/home/claude/work/critter/levels'; NAME='last-light'
OUT=os.environ.get('OUT20','/home/claude/studio/burrow/playtests/2027-01-levels-11-20')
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
CROPS=[(150,140,340,265),(120,330,290,430),(140,870,330,975)]
CAPS=['1. The band leaves the burrow','2. Snow patch dug: waiting in the hollow','3. The scout glides down the cleft',"4. First stair at the cleft's foot",'5. Tunnelling between two strips of ice','6. Second stair half laid','7. Falling from the tunnel to the stair','8. Guard at the deep drop','9. Slant through the snow bank','10. Guard at the well, others walk on','11. Going in at the door','12. No taps: down the cleft','13. The whole level, zoomed out','14. Brown coat against the black cleft']
def pic(n=NAME): return Image.open(f'{L}/{n}/start.jpg').convert('RGB')
def phone(im,w=390): return im.resize((w,round(w*2329/1075)),Image.LANCZOS)
PPU=1075/480
def crop(im,x0,y0,x1,y1): ppu=im.width/480; return im.crop((round(x0*ppu),round(y0*ppu),round(x1*ppu),round(y1*ppu)))
def label(d,x,y,t,w,f=HEAD): assert d.textlength(t,font=f)<=w,t; d.text((x,y),t,font=f,fill=INK)
FOUR=[(NAME,'Level 20, Last Light'),('hold-the-line','Level 7, Hold the Line'),('long-way-round','Level 9, The Long Way Round'),('home-before-dark','Level 10, Home Before Dark')]

if 'main' in which:
    D=pic(); lv=json.load(open(f'{L}/{NAME}/level.json')); al=json.load(open(f'{R}/full/D2_align.json'))
    worst=max(al[k]['worst'] for k in al if k!='pixels that disagree')
    door=Image.open(f'{L}/{NAME}/door.webp').convert('RGBA')
    jb=os.path.getsize(f'{L}/{NAME}/start.jpg'); db=os.path.getsize(f'{L}/{NAME}/door.webp'); q=json.load(open(f'{R}/full/encode.json'))['quality']
    ph=phone(D); H=ph.height
    bp=json.load(open(f'{L}/{NAME}/blueprint.json')); mat,back=BP.rasterise(bp,480,1040,960,2080)
    tint=np.zeros((2080,960,4),np.uint8)
    for m,c in (((mat==BP.SNOW)|(mat==BP.SOIL),(255,0,0)),((mat==BP.ICE)|(mat==BP.STONE),(0,0,255)),(mat==BP.WATER,(0,200,0))):
        tint[m]=(*c,128)
    assert np.isin(mat,[BP.AIR,BP.SNOW,BP.SOIL,BP.ICE,BP.STONE,BP.WATER]).all()
    over=Image.alpha_composite(ph.convert('RGBA'),Image.fromarray(tint,'RGBA').resize(ph.size,Image.NEAREST)).convert('RGB')
    dp=lv['doorPicture']; x,y=round(dp['x']*PPU),round(dp['y']*PPU); tw,th=dp['tw'],dp['th']
    def state(n):
        im=D.convert('RGBA')
        for i in range(n): im.alpha_composite(door.crop((i*tw,0,(i+1)*tw,th)),(x,y))
        return im.crop((x,y,x+tw,y+th)).convert('RGB').resize((260,round(260*th/tw)),Image.LANCZOS)
    X=[20,430,860,1200]; W=1660
    crops=[('Snow: the sky edge, full size',crop(D,*CROPS[0])),('Ice edge, full size',crop(D,*CROPS[1])),('Soil, full size',crop(D,*CROPS[2]))]
    y1=112; y2=y1+H+70; W=20+4*410
    img=Image.new('RGB',(W,y2+H+24),BG); d=ImageDraw.Draw(img)
    label(d,20,16,'Last Light (Level 20): the path-traced picture',W-40,TITLE)
    text(d,20,58,f'start.jpg 1075 × 2329, progressive JPEG, quality {q}, {jb:,} bytes. door.webp {door.width} × {door.height}, {db:,} bytes. Worst misalignment with the ground {worst:.2f} level units, at three slivers a cell or two wide; 2.50 with such specks left out.',SUB,W-40)
    label(d,X[0],y1-22,'Phone size (390 wide)',390); img.paste(ph,(X[0],y1))
    label(d,X[1],y1-22,'Its ground laid over at half strength',390); img.paste(over,(X[1],y1))
    text(d,X[1],y1+H+8,'Red: snow and soil. Blue: ice and stone (cannot be dug). Open parts untinted.',SMALL,390,17)
    yy=y1
    for n,t in enumerate(('Door closed (the picture itself)','Door ajar (tile laid over)','Door open (both tiles laid over)')):
        label(d,X[2],yy-22,t,320); s=state(n); img.paste(s,(X[2],yy)); yy+=s.height+32
    assert yy<y2
    yy=y1
    for t,c in crops:
        assert c.width<=W-X[3]-10,c.size
        label(d,X[3],yy-22,t,c.width if c.width>300 else 430); img.paste(c,(X[3],yy)); yy+=c.height+32
    assert yy<y2
    for i,(n,t) in enumerate(FOUR):
        xx=20+i*410; label(d,xx,y2-22,t,390); img.paste(phone(pic(n)),(xx,y2))
    save(img,NAME+'.jpg')

if 'compare' in which:
    # what the tool draws as it is, the first full picture (175, the foot black), and the picture in the folder
    D=pic(); A=Image.open(f'{R}/prev/A_plain_deep.png').convert('RGB'); D1=Image.open(f'{R}/D1/start.jpg').convert('RGB')
    sk=Image.open(f'{L}/{NAME}/sketch.png').convert('RGB').crop((24,300,744,1860))
    ph=phone(D); H=ph.height; G=12; y1=100; X=[20,430,840,1250]
    def close(im,box,S): return crop(im,*box).resize((round((box[2]-box[0])*S),round((box[3]-box[1])*S)),Image.LANCZOS)
    top,foot,mid,drop=(30,170,130,300),(30,400,165,540),(150,340,235,560),(290,560,480,835)
    rows=[[("The cleft's top",[(close(A,top,2.24),"The brief's options alone: a false bank of snow in the mouth"),(close(D,top,2.24),"With Level 10's --pit")]),
           ('The second shaft, where nobody dies',[(close(A,mid,2.24),"The brief's options alone: a black stripe"),(close(D,mid,2.24),'The corner rule: none')]),
           ("The cleft's foot, where the scout lands and builds",[(close(A,foot,2.24),"The brief's options alone: black"),(close(D,foot,2.24),"With Level 14's --deep-floor")])],
          [('The deadly drop beside the door',[(close(A,drop,2.24),"The brief's options alone: pale snow over a dark box, black foot, 6 units of shade under the door"),(close(D1,drop,2.24),'The first full picture: --deep-by 175, --shade 36'),(close(D,drop,2.24),'Taken: dark by 140, its floor lit, no flake of sun on its wall')])]]
    tmp=ImageDraw.Draw(Image.new('RGB',(10,10)))
    def rowh(r): return 30+max(im.height+6+17*len(wrap(tmp,c,SMALL,im.width)) for _,pr in r for im,c in pr)+28
    W=1660; y2=y1+H+44
    img=Image.new('RGB',(W,y2+sum(map(rowh,rows))),BG); d=ImageDraw.Draw(img)
    label(d,20,16,'Last Light: how the picture came about',W-40,TITLE)
    for i,(im,t) in enumerate([(phone(A),"The brief's options alone (half-size preview)"),(phone(D1),'The first full picture (not taken)'),(ph,'In the level folder'),(sk.resize((390,round(390*sk.height/sk.width)),Image.LANCZOS),"The level's sketch")]):
        label(d,X[i],y1-24,t,390); img.paste(im.crop((0,0,390,min(im.height,H))),(X[i],y1))
    yy=y2
    for r in rows:
        xx=20
        for title,pr in r:
            label(d,xx,yy,title,sum(im.width for im,c in pr)+G*(len(pr)-1)+20)
            for im,c in pr:
                assert xx+im.width<=W-10,(title,xx,im.width)
                img.paste(im,(xx,yy+26)); text(d,xx,yy+26+im.height+5,c,SMALL,im.width,17); xx+=im.width+G
            xx+=26
        yy+=rowh(r)
    save(img,NAME+'-compare.jpg')

if 'page' in which:
    assert all(len(c.split()[1:])<=8 for c in CAPS) and len(CAPS)==14
    img=Image.new('RGB',(20+7*410,80+2*(844+40)+10),BG); d=ImageDraw.Draw(img)
    label(d,20,18,'Last Light (Level 20): in the page, 390 × 844',1000,TITLE)
    for i in range(14):
        x=20+(i%7)*410; y=102+(i//7)*884
        label(d,x,y-24,CAPS[i],390)
        img.paste(Image.open(f'{R}/shots/shot{i+1}.jpg').convert('RGB').resize((390,844),Image.LANCZOS),(x,y))
    save(img,NAME+'-in-the-page.jpg')
