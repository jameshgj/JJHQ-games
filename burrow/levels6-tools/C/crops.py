from PIL import Image, ImageDraw
C='/home/claude/work/out/levels6/C'
u=1075/480
rows=[('two-ways-down',(120,350,360,480)),('two-ways-down',(280,360,360,450)),('long-way-round',(240,310,400,380)),('long-way-round',(90,490,200,615))]
tiles=[]
for n,(x0,y0,x1,y1) in rows:
    a=Image.open(C+'/before/%s/start.jpg'%n).crop((int(x0*u),int(y0*u),int(x1*u),int(y1*u)))
    b=Image.open(C+'/try/final/%s/start.jpg'%n).crop((int(x0*u),int(y0*u),int(x1*u),int(y1*u)))
    k=480/a.width
    a,b=[i.resize((480,int(a.height*k)),Image.NEAREST) for i in (a,b)]
    t=Image.new('RGB',(970,a.height+4),(255,0,255)); t.paste(a,(0,0)); t.paste(b,(490,0)); tiles.append(t)
s=Image.new('RGB',(970,sum(t.height+6 for t in tiles)),(0,0,0)); y=0
for t in tiles: s.paste(t,(0,y)); y+=t.height+6
s.save(C+'/try/crops.png')
