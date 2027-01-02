# the sheet to decide by: the picture of the tool as it is, the one with a drop that is black by 175 units, Level 7; below, the shafts at full size and what the options do at the door
from common import *
S=Sheet(1900,2600)
S.text(16,14,'Step by Step: two pictures, and what the options do',24,'Bold')
A=Image.open(D13+'start.jpg').convert('RGB'); B=Image.open(R+'/alt/step-by-step/start.jpg').convert('RGB'); L7=Image.open(L+'hold-the-line/start.jpg').convert('RGB')
x=16
for lab,im in (('1. In the level folder: the tool as it is',A),('2. Beside it: the drop black by 175 units',B),('Level 7, for comparison',L7),("The level's flat stand-in",Image.open(R+'/before/start_flat.jpg').convert('RGB'))):
    S.put(x,54,im.resize((390,845),Image.LANCZOS),lab); x+=406
y=S.mh+24; x=16
def cut(im,x0,y0,w=95,h=360): return im.crop((round(x0*P),round(y0*P),round(x0*P)+round(w*P),round(y0*P)+round(h*P)))
for lab,im in (('1, the shaft, full size',cut(A,385,470)),('2, the same',cut(B,385,470)),("Level 7's",cut(L7,0,400))): S.put(x,y,im,lab); x+=223
x+=14
for lab,f in (('Standard alone: a scratch of sun on the wall','c_rock_std'),('With --fine (both pictures): gone','c_rock_fine'),('And --door-wall 34 (not taken): the page would cut each critter at full size','c_rock_dw')):
    S.put(x,y,Image.open(R+'/prev/%s.png'%f).convert('RGB'),lab); x+=305
S.save(R+'/step-by-step-compare.jpg')
