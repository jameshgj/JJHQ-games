import numpy as np, json, sys
from PIL import Image, ImageDraw
A='/home/claude/work/out/rules8/game_after/levels/'
names=sys.argv[2:]
ims=[]
for n in names:
    L=json.load(open(A+n+'/level.json')); w,h=L['size']['w'],L['size']['h']
    c=np.fromfile(A+n+'/mask.bin',dtype=np.uint8).reshape(h,w)
    im=np.zeros((h,w,3),np.uint8)+np.array([18,24,40],np.uint8)
    so=(c&1)>0; ha=(c&2)>0; wa=(c&4)>0; ea=(c&8)>0
    im[so]=(235,240,250); im[so&ea]=(150,110,70); im[so&ha]=(110,170,220); im[so&ha&ea]=(110,110,110); im[wa&~so]=(20,90,200)
    p=Image.fromarray(im); d=ImageDraw.Draw(p)
    for y in range(0,h,100): d.line([(0,y),(w,y)],fill=(90,60,60)); d.text((2,y),str(y),fill=(255,80,80))
    for x in range(0,w,100): d.line([(x,0),(x,h)],fill=(60,60,90)); d.text((x+2,h-12),str(x),fill=(255,80,80))
    D=L['door']; d.ellipse([D['x']-5,D['y']-25,D['x']+5,D['y']],outline=(255,0,0)); S=L['spawn']; d.ellipse([S['x']-5,S['y']-25,S['x']+5,S['y']],outline=(0,255,0))
    d.text((150,10),n,fill=(255,255,0))
    ims.append(p)
W=sum(i.width for i in ims)+10*(len(ims)-1); H=max(i.height for i in ims)
o=Image.new('RGB',(W,H),(0,0,0)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save(sys.argv[1])
