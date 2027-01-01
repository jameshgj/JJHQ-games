# the level's flat picture with real sprites on it at the page's scale, to judge the look. usage: python3 mock.py <out.jpg> "x,y,dir;x,y,dir;..." [x0,y0,x1,y1 crop] [zoom]
import json, sys
from PIL import Image
W='/home/claude/work/critter/'
L=W+'levels/the-scout/'
lv=json.load(open(L+'level.json'))
im=Image.open(L+'start.jpg').convert('RGBA'); k=im.width/480
bj=json.load(open(W+'assets/burrow.json')); b=Image.open(W+'assets/burrow.webp').convert('RGBA').resize((round(bj['w']*k),round(bj['h']*k)))
im.alpha_composite(b,(round((lv['burrow']['x']-bj['ax'])*k),round((lv['burrow']['y']-bj['ay'])*k)))
sheets=[Image.open(W+'assets/lem%s.webp'%s).convert('RGBA') for s in ('','_2','_3','_4','_5','_6','_7','_8','_9')]
cw,ch=round(55*k),round(68.75*k)
for n,t in enumerate([t for t in sys.argv[2].split(';') if t]):
    x,y,d=[float(v) for v in t.split(',')]
    c=sheets[n%9]; i=n%6
    cell=c.crop((i%8*256,i//8*320,i%8*256+256,i//8*320+320)).resize((cw,ch))
    if d<0: cell=cell.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(cell,(round(x*k-cw/2),round(y*k-0.86*ch)))
im=im.convert('RGB')
if len(sys.argv)>3 and sys.argv[3]: im=im.crop([round(float(v)*k) for v in sys.argv[3].split(',')])
z=float(sys.argv[4]) if len(sys.argv)>4 else 1
if z!=1: im=im.resize((round(im.width*z),round(im.height*z)))
im.save(sys.argv[1],quality=88); print(im.size)
