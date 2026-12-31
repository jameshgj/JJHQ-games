import sys
from PIL import Image, ImageDraw, ImageFont
B='/home/claude/work/out/levels6'
def pic(p):
    im=Image.open(p).convert('RGB'); w,h=480,1040; im=im.resize((w,h),Image.NEAREST)
    cells=open(p.replace('mask.png','mask.bin'),'rb').read()
    out=Image.new('RGB',(w,h))
    px=out.load()
    for j in range(h):
        for i in range(w):
            c=cells[j*w+i]
            if c&4: col=(31,60,132)
            elif not c&1: col=(199,215,240)
            elif c&2: col=(122,122,128) if c&8 else (100,190,200)
            else: col=(140,100,70) if c&8 else (245,245,250)
            px[i,j]=col
    return out.crop((0,150,480,800))
for n in sys.argv[1:]:
    items=[('old shape (deadly drop)',B+'/B/before/%s/mask.png'%n),('helper B',B+'/L10/before/%s/mask.png'%n),('now','/home/claude/work/critter/levels/%s/mask.png'%n)]
    sheet=Image.new('RGB',(1480,690),'white'); d=ImageDraw.Draw(sheet)
    f=ImageFont.load_default(size=20)
    for k,(t,p) in enumerate(items):
        sheet.paste(pic(p),(k*500,40)); d.text((k*500+4,8),n+' - '+t,fill='black',font=f)
    sheet.save(B+'/L10/%s_masks.png'%n)
