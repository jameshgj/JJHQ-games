from common import *
K='/home/claude/work/out/kin/'; base=level()
V=[('today',K+'animC/front_0.png',K+'walkC/w_0.png'),('rounder','r/k_front_1.3.png','r/k_walk_1.3.png'),('roundest','r/k_front_1.6.png','r/k_walk_1.6.png')]
out=Image.new('RGB',(W,1830),BG); title(out,70,'C  Rounder')
for row,(y,idx) in enumerate(((180,1),(575,2))):
    for i,v in enumerate(V):
        t=Image.new('RGB',(352,385),(198,208,224)); a=Image.open(v[idx]).convert('RGBA').crop((62,165,322,450)).resize((352,385),Image.LANCZOS)
        t.paste(a,(0,0),a); rounded(out,t,6+i*358,y,24)
for i,v in enumerate(V): label(out,(182+i*358,145),v[0],38)
label(out,(W/2,1000),'in the game')
for i,v in enumerate(V):
    im=base.copy(); w=Image.open(v[2]).convert('RGBA'); f=Image.open(v[1]).convert('RGBA')
    for x in (300,375,450,525): put(im,w,x,1928)
    put(im,f,625,1928)
    rounded(out,im.crop((200,1820,740,1955)).resize((1064,266),Image.LANCZOS),8,1030+i*264,20)
    label(out,(30,1055+i*264),v[0],30,anchor='lm',fill=WHITE)
save(out,'C_rounder.jpg')
