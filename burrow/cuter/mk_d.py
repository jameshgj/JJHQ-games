from common import *
base=level(); door=Image.open(C+'levels/dig-down/door.webp').convert('RGBA'); FLOOR=1927
DX,DY=759,1831                      # where the door tile sits on the dig-down picture
CX=867                              # middle of the doorway on the picture
def step(n):
    im=base.copy()
    if n>=3:
        t=door.crop((215,0,430,214)); im.paste(t,(DX,DY),t)          # open tile
    if n==1: put(im,cell(3,'walk2'),CX-92,FLOOR)
    if n==2:
        put(im,cell(3,'fall2'),CX-62,FLOOR-34,shadow=False)
        d=ImageDraw.Draw(im)
        for k,(a,b) in enumerate([(-24,0),(0,7),(24,0)]): d.line([(CX-62+a,FLOOR-8+b),(CX-62+a*1.35,FLOOR+4+b)],fill=(255,236,200),width=4)
    if n==3: put(im,cell(3,'wave'),CX-44,FLOOR+2)
    if n==4: put(im,cell(3,'exitB'),CX,FLOOR-7,scale=.66,shadow=False)
    box=(CX-175,FLOOR-170,CX+75,FLOOR+40)                             # 250 x 210 picture pixels
    return im.crop(box).resize((528,444),Image.LANCZOS)
out=Image.new('RGB',(W,2130),BG); title(out,70,'D  Happy moments')
for n in range(1,5):
    x=8 if n%2 else 544; y=135+((n-1)//2)*456; p=step(n); d=ImageDraw.Draw(p)
    d.ellipse([16,16,76,76],fill=AMBER); d.text((46,46),str(n),font=font(36),fill=(30,24,10),anchor='mm'); rounded(out,p,x,y,24)
# end card
y0=1075; d=ImageDraw.Draw(out); d.rounded_rectangle([70,y0,1010,y0+490],44,fill=(38,33,32),outline=(92,82,70),width=3)
row=[0,3,4,6,1,8,5,2,7,3]
for i,c in enumerate(row): put(out,cell(c,'wave',flip=i%2==1),138+i*89.5,y0+190+(8 if i%2 else 0),scale=1.25,shadow=False)
d.text((W/2,y0+285),'Every one is home.',font=font(64),fill=WHITE,anchor='mm')
d.rounded_rectangle([370,y0+355,710,y0+445],45,fill=AMBER); d.text((W/2,y0+400),'Next level',font=font(42),fill=(34,26,10),anchor='mm')
# the guard, watched
im=base.copy()
put(im,cell(0,'guard'),540,FLOOR,scale=1.08)
for x,c,p,fl in [(330,3,2,False),(398,4,2,False),(466,6,2,False),(618,2,2,True),(690,5,2,True),(762,8,2,True)]:
    put(im,cell(c,'walk%d'%p,flip=fl),x,FLOOR)
rounded(out,im.crop((280,1775,800,1965)).resize((1064,389),Image.LANCZOS),8,1610,24)
out=out.crop((0,0,W,2015)); save(out,'D_happy_moments.jpg')
