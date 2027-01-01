from common import *
import os
base=Image.open(L+'break-the-fall/start.jpg').convert('RGB'); lv=json.load(open(L+'break-the-fall/level.json'))
cells=np.fromfile(L+'break-the-fall/mask.bin',np.uint8).reshape(1040,480)
al=json.load(open(R+'/full2/D_align.json'))
phone=base.resize((390,845),Image.LANCZOS)
big=np.asarray(Image.fromarray(cells).resize((390,845),Image.NEAREST))
ov=np.asarray(phone,float).copy()
soft=(big&1>0)&(big&2==0); hard=(big&1>0)&(big&2>0)
ov[soft]=ov[soft]*.5+np.array([235,20,20])*.5; ov[hard]=ov[hard]*.5+np.array([20,30,235])*.5
ov=Image.fromarray(ov.astype(np.uint8))
tile=Image.open(L+'break-the-fall/door.webp').convert('RGBA'); D=lv['doorPicture']; P=1075/480
def crop(im,x0,y0,x1,y1): return im.crop((round(x0*P),round(y0*P),round(x1*P),round(y1*P)))
S=Sheet(2400,2600)
S.text(16,14,'Break the Fall (Level 11): the path-traced picture',24,'Bold')
sz=os.path.getsize(L+'break-the-fall/start.jpg'); q=open(R+'/quality.txt').read().strip(); worst=open(R+'/worst.txt').read().strip()
S.text(16,46,'start.jpg 1075 x 2329, progressive JPEG, quality %s, %s bytes. door.webp %d x %d, %s bytes. Worst misalignment with the ground %s level units.'%(q,format(sz,','),tile.width,tile.height,format(os.path.getsize(L+'break-the-fall/door.webp'),','),worst),14)
S.put(16,72,phone,'Phone size (390 wide)')
y=S.put(422,72,ov,'The same, its ground laid over at half strength'); S.text(422,y+6,'red: snow and soil. blue: ice and stone (cannot be dug). untinted: open.',12,'Regular')
x=828; y=72
for st,lab in ((0,'Door closed (the picture itself)'),(1,'Door ajar (tile laid over)'),(2,'Door open (both tiles laid over)')):
    c=crop(tiles(st,base,D,tile),404,565,480,642).resize((258,262),Image.LANCZOS); y=S.put(x,y,c,lab)+14
for X,items in ((1102,(('Snow in the cut face, its layers, full size',(20,385,180,485)),('The ice lip against the sky, full size',(290,340,440,460)))),(1478,(("The cave's mouth, full size",(280,430,430,540)),('Soil, full size',(40,740,200,850))))):
    y=72
    for lab,b in items:
        y=S.put(X,y,crop(base,*b),lab)+14
top=max(S.mh,945)+24
x=16
for lab,path in (('Level 7, Hold the Line',ST+'hold-the-line/start.jpg'),('Level 11, Break the Fall',L+'break-the-fall/start.jpg'),('Level 10, Home Before Dark',ST+'home-before-dark/start.jpg')):
    S.put(x,top,Image.open(path).convert('RGB').resize((390,845),Image.LANCZOS),lab); x+=406
S.put(x,top,Image.open(R+'/before/start_flat.jpg').convert('RGB').resize((195,423),Image.LANCZOS),'Before: the flat stand-in')
S.save(R+'/break-the-fall.jpg')
