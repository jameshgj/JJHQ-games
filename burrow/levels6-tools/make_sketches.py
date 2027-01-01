#!/usr/bin/env python3
"""The owner's picture: sketches_1.jpg (levels 6 to 8) and sketches_2.jpg (9 and 10), big enough for a phone held upright."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
C='/home/claude/work/critter/levels/'; O='/home/claude/work/out/levels6/'
W=1080; M=30; PW=W-2*M
INK=(24,26,32); YELLOW=(244,193,82); PAPER=(250,248,243); RED=(150,40,32); TWIG=(122,78,40); MARK=(190,60,30)
def font(size,bold=False):
    for p in ('/usr/share/fonts/opentype/inter/Inter-%s.otf'%('Bold' if bold else 'Medium'),
              '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if bold else '')):
        try: return ImageFont.truetype(p,size)
        except OSError: pass
def wrap(t,f,width):
    out,line=[],''
    for w in t.split():
        trial=(line+' '+w).strip()
        if line and f.getlength(trial)>width: out.append(line); line=w
        else: line=trial
    return out+[line]

LEVELS=[
 dict(n='up-and-over',num=6,jobs='Build 3',work='Where to start the steps so they reach right over the gap.',crop=(390,640),
      paths=[('stair',192,560,1)],marks=[(186,520),(335,515)],
      steps=['Build a little way back from the gap.','Everyone walks over the steps to the door.'],
      tags=[('gap',267,600)]),
 dict(n='hold-the-line',num=7,jobs='Guard 2, Build 2',work='While one builds, who stops the rest walking off the drop?',crop=(280,720),
      paths=[('stair',240,440,1),('guard',170,440)],marks=[(272,370),(160,372),(388,378)],
      steps=['The first one builds over the water.','As the others turn back, one stands guard.','All cross. Send the guard home last.'],
      tags=[('long drop:\ndeadly',63,610),('water:\ndeadly',316,505)]),
 dict(n='two-ways-down',num=8,jobs='Dig 4, Tunnel 2, Glide 2',work='Where to dig so that every fall is a short one.',crop=(245,775),
      paths=[('down',232,300,440),('down',108,440,580),('along',196,254,568),('down',303,580,720)],
      marks=[(268,276),(72,414),(225,540),(338,552)],
      steps=['Dig between the ice and the deep cave.','Walk back and dig clear of the ice.','Tunnel through the wall.','Dig again. They all drop to the door.'],
      tags=[('ice',95,315),('ice',262,459),('stone',120,596),('deep cave:\ndeadly fall',412,500)]),
 dict(n='long-way-round',num=9,jobs='Guard 2, Build 2, Slant 2, Tunnel 2',work='One pool is too wide to cross. Go under it.',crop=(235,650),
      paths=[('stair',156,360,1),('guard',108,360),('along',326,372,348),('slope',410,470,290,590)],
      marks=[(212,296),(84,300),(348,268),(430,436),(228,566)],
      steps=['Build over the small pool.','Guard the drop behind.','Tunnel through the snow under the ice.','Slant down, under the wide pool.','Send the guard home last.'],
      tags=[('water',216,384),('wide pool',214,488),('ice',350,311),('deadly\ndrop',42,520)]),
 dict(n='home-before-dark',num=10,jobs='Guard 2, Build 2, Dig 4, Tunnel 2',work='Hold the drop, cross the water, then find each safe way down.',crop=(180,765),
      paths=[('stair',192,300,1),('guard',136,300),('down',410,300,440),('along',320,282,428),('down',153,440,580),('down',228,580,720)],
      marks=[(252,228),(108,232),(440,272),(300,394),(120,412),(262,552),(360,690)],
      steps=['Build over the water.','Guard the drop behind.','Dig down, clear of the ice.','Tunnel through the wall.','Dig where there is no ice.','Dig once more, down to the door hall.','Send the guard home last.'],
      tags=[('water',262,323),('ice',348,318),('ice',420,456),('stone',120,744),('deadly\ndrop',52,470)]),
]

def panel(L):
    bp=json.load(open(C+L['n']+'/blueprint.json'))
    y0,y1=L['crop']; s=PW/480
    pic=Image.open(C+L['n']+'/start_flat.jpg').convert('RGB')
    pic=pic.resize((PW,round(1040*s)),Image.LANCZOS).crop((0,round(y0*s),PW,round(y1*s)))
    d=ImageDraw.Draw(pic)
    P=lambda x,y:(x*s,(y-y0)*s)
    def dashed(a,b,colour=MARK):
        (x1,y1_),(x2,y2)=a,b; n=max(1,int(((x2-x1)**2+(y2-y1_)**2)**.5//30))
        for k in range(n):
            t0,t1=k/n,(k+.6)/n
            d.line([x1+(x2-x1)*t0,y1_+(y2-y1_)*t0,x1+(x2-x1)*t1,y1_+(y2-y1_)*t1],fill=colour,width=9)
    def head(tip,dx,dy):
        x,y=tip; l=(dx*dx+dy*dy)**.5; dx,dy=dx/l,dy/l
        d.polygon([(x,y),(x-24*dx-15*dy,y-24*dy+15*dx),(x-24*dx+15*dy,y-24*dy-15*dx)],fill=MARK)
    for p in L['paths']:
        if p[0]=='stair':
            _,x,y,dr=p
            for q in range(12):
                a=x+3*dr+q*10*dr; top=y-3-3*q
                d.line([P(a,top),P(a+14*dr,top)],fill=TWIG,width=9)
        elif p[0]=='down':
            _,x,a,b=p; dashed(P(x,a),P(x,b-14)); head(P(x,b-4),0,1)
        elif p[0]=='along':
            _,a,b,y=p; dashed(P(a,y),P(b,y)); head(P(b,y),b-a,0)
        elif p[0]=='slope':
            _,a,b,c,e=p; dashed(P(a,b),P(c,e)); head(P(c,e),c-a,e-b)
        elif p[0]=='guard':
            _,x,y=p; cx,cy=P(x,y)
            d.rounded_rectangle([cx-9,cy-58,cx+9,cy],8,fill=(46,92,170),outline=INK,width=3)
            d.line([cx-28,cy-36,cx+28,cy-36],fill=(46,92,170),width=9)
    # door
    x,y=P(bp['door']['x'],bp['door']['y']); hw,high=26,44
    for g,col in ((7,(74,52,38)),(0,(184,55,44))):
        d.pieslice([x-hw-g,y-high-hw-g,x+hw+g,y-high+hw+g],180,360,fill=col); d.rectangle([x-hw-g,y-high,x+hw+g,y],fill=col)
    d.ellipse([x+8,y-32,x+19,y-21],fill=(240,196,90))
    def tag(cx,cy,text,f,fill=(255,255,255)):
        lines=text.split('\n'); tw=max(f.getlength(t) for t in lines)+26; th=len(lines)*(f.size+6)+14
        cx=min(PW-tw/2-6,max(tw/2+6,cx)); cy=min(pic.height-th/2-6,max(th/2+6,cy))
        d.rounded_rectangle([cx-tw/2,cy-th/2,cx+tw/2,cy+th/2],14,fill=fill,outline=INK,width=3)
        for k,t in enumerate(lines): d.text((cx,cy-th/2+8+k*(f.size+6)),t,font=f,fill=INK,anchor='ma')
    f=font(34,True)
    for text,tx,ty in L['tags']: tag(*P(tx,ty),text,f)
    tag(x,y+40,'door',f)
    sp=bp['spawn']; ax,ay=P(sp['x'],sp['y']-40)
    d.polygon([(ax-44,ay-11),(ax+6,ay-11),(ax+6,ay-28),(ax+44,ay),(ax+6,ay+28),(ax+6,ay+11),(ax-44,ay+11)],fill=YELLOW,outline=INK,width=3)
    tag(ax,ay-56,'start',f,YELLOW)
    for k,(mx,my) in enumerate(L['marks'],1):
        a,b=P(mx,my)
        d.ellipse([a-34,b-34,a+34,b+34],fill=YELLOW,outline=INK,width=4)
        d.text((a,b),str(k),font=font(44,True),fill=INK,anchor='mm')

    title=font(66,True); sub=font(42,True); body=font(42)
    head_rows=[('Level %d'%L['num'],sub,(90,90,96)),(bp['name'],title,INK)]
    head_rows+=[(t,sub,RED) for t in wrap('Jobs: '+L['jobs'],sub,PW)]
    head_rows+=[(t,body,INK) for t in wrap('Work out: '+L['work'],body,PW)]
    steps=[]
    for n,t in enumerate(L['steps'],1):
        for k,line in enumerate(wrap(t,body,PW-84)): steps.append((n if k==0 else 0,line))
    hh=sum(f.size+16 for _,f,_ in head_rows)+M+14
    fh=sum(70 if n else 54 for n,_ in steps)+2*M
    sheet=Image.new('RGB',(W,hh+pic.height+fh),PAPER); sd=ImageDraw.Draw(sheet)
    y=M
    for t,f_,col in head_rows: sd.text((M,y),t,font=f_,fill=col); y+=f_.size+16
    sheet.paste(pic,(M,hh)); y=hh+pic.height+M
    for n,line in steps:
        if n:
            sd.ellipse([M,y,M+60,y+60],fill=YELLOW,outline=INK,width=3)
            sd.text((M+30,y+30),str(n),font=font(36,True),fill=INK,anchor='mm')
            sd.text((M+84,y+6),line,font=body,fill=INK); y+=70
        else:
            sd.text((M+84,y-6),line,font=body,fill=INK); y+=54
    return sheet

def stack(panels,out):
    gap=36
    img=Image.new('RGB',(W,sum(p.height for p in panels)+gap*(len(panels)-1)),(70,74,86)); y=0
    for p in panels: img.paste(p,(0,y)); y+=p.height+gap
    img.save(out,quality=88); print(out,img.size)
ps=[panel(L) for L in LEVELS]
stack(ps[:3],O+'sketches_1.jpg'); stack(ps[3:],O+'sketches_2.jpg')
