"""The lightness (Lab L, 0 to 100) of named places of Level 15's picture(s), and of the caves of Levels 7, 9, 10, 11 and 16.
usage: tones.py NAME=start.jpg ..."""
import sys, numpy as np
from PIL import Image
from skimage import color
P=1075/480; LV='/home/claude/work/critter/levels/'
def lab(p): return color.rgb2lab(np.asarray(Image.open(p).convert('RGB'),float)/255)
def box(a,x0,y0,x1,y1): return a[round(y0*P):round(y1*P),round(x0*P):round(x1*P)].reshape(-1,3).mean(0)
B={'cave on the hill':(90,250,190,300),'hollow':(230,360,290,405),'cave over the pool':(340,345,440,390),"door's cave":(190,515,310,550),'hole':(447,430,459,490),'ice of the shore':(325,403,365,411),'ice wall, right':(464,380,472,480),'snow':(120,345,205,370),'slab':(130,578,280,590),'water, cut':(382,410,420,424)}
for a in sys.argv[1:]:
    n,p=a.split('='); L=lab(p)
    print(n+': '+', '.join('%s %.0f'%(k,box(L,*b)[0]) for k,b in B.items()))
for n,b,t in (('hold-the-line',(120,330,380,420),'Level 7 cave'),('long-way-round',(190,520,320,590),"Level 9 door's cave"),('home-before-dark',(120,380,270,425),'Level 10 cave'),('break-the-fall',(150,470,370,492),'Level 11 cave'),('over-the-ice',(300,330,420,400),'Level 16 cave')):
    print(t,'%.0f'%box(lab(LV+n+'/start.jpg'),*b)[0])
