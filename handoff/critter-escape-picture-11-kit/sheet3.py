from common import *
S=Sheet(2400,3200); P=R+'/shots/page/'
S.text(16,14,'Break the Fall in the page (390 x 844 phone, shot at twice the density)',24,'Bold')
def ph(n,w=390):
    i=Image.open(P+n+'.png').convert('RGB'); return i.resize((w,round(w*i.height/i.width)),Image.LANCZOS)
def cut(n,top=120,bot=945,w=390):
    i=ph(n,780); i=i.crop((0,top*780//390 if False else top,780,bot if bot else i.height)); return i
x=16
for n,lab in (('b_guard','A guard at the lip, the band turning'),('c2_slope_open','The slope breaks into the cave'),('e_fall','One falls from the cave mouth'),('f2_door_open','The door open')):
    S.put(x,52,ph(n),lab); x+=406
y=S.mh+24; x=16
for n,lab,top in (('a_start_zoom','The burrow against the sky',130),('c1_cutting_zoom','Cutting the slope',130),('d_cave_zoom','In the cave',130),('f1_door_jump_zoom','Jumping at the door',230)):
    i=ph(n).crop((0,top,390,top+340)); S.put(x,y,i,lab); x+=406
y=S.mh+24; x=16
for n,lab in (('g_fall_415_zoom','No taps, off the lip: the one in purple, y 418'),('g_fall_470_zoom','The same one, y 473'),('g_fall_535_zoom','y 538, before the trees'),('g_fall_598_zoom','y 603, before the blue shadow')):
    i=ph(n).crop((0,215,390,565)); S.put(x,y,i,lab); x+=406
y=S.mh+24
c=ph('h_coats_sky_zoom').crop((110,270,390,500)).resize((327,269),Image.LANCZOS)
S.put(16,y,c,'The nine coats against the sky (ten critters, stood there by hand)')
t=Image.open(P+'h_trees.png').convert('RGB'); S.put(560,y,t,'The nine coats against the trees')
y=S.mh+24
strip=Image.open(R+'/door_strip.jpg').convert('RGB'); strip=strip.resize((1620,round(1620*strip.height/strip.width)),Image.LANCZOS)
S.put(16,y,strip,'Going in at the door, every 1/30 s: as the tool wrote it, mended, Level 9, Level 7')
S.save(R+'/break-the-fall-in-the-page.jpg')
