from common import *
S=Sheet(2400,1200)
S.text(16,14,'Break the Fall: which way to draw the open side',24,'Bold')
x=16; h=[]
for lab,p in (("The tool's own camera",R+'/prev/std.png'),('Camera at the foot, sun in the cave (shade 32)',R+'/shade32/start.jpg'),('Camera at the foot, no sun in the cave (taken)',L+'break-the-fall/start.jpg'),('A back wall and a dark drop (not taken)',R+'/prev/wall.png'),("The level's own sketch",L+'break-the-fall/sketch.png')):
    im=Image.open(p).convert('RGB'); im=im.resize((390,round(390*im.height/im.width)),Image.LANCZOS); S.put(x,54,im,lab); x+=406
S.save(R+'/break-the-fall-compare.jpg')
