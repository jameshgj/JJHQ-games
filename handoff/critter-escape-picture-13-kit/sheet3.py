# the page shots on one screen: six phones, six close-ups, falls and coats, the same falls in picture 2, the door's frames
from common import *
S=Sheet(1900,3000); W=266; PG=R+'/shots_new/'
S.text(16,14,'Step by Step in the page for twenty levels (390 x 844 phone, shot at twice the density)',24,'Bold')
def row(y,items,crop=None):
    x=16
    for n,lab in items:
        i=Image.open(PG+n+'.png').convert('RGB'); k=i.width/390
        if crop: i=i.crop(tuple(round(c*k) for c in crop))
        S.put(x,y,i.resize((W,round(W*i.height/i.width)),Image.LANCZOS),lab); x+=W+10
    return S.mh+22
Z=(0,130,390,600); A='page1/'; B='page2/'
y=row(52,((A+'a_start','The start'),(A+'b_guard','The guard in the passage'),(A+'c_stair_half','The first stair'),(A+'d_second_stair','The second, begun on it'),(A+'e_stairs_done','Both stairs done'),(A+'f2_door_open','The door open')))
y=row(y,((A+'a_start_zoom','The burrow'),(A+'b_guard_zoom','The guard'),(A+'c_stair_half_zoom','The first stair'),(A+'d_second_stair_zoom','The second stair'),(A+'e_stairs_done_zoom','The stairs over the foothold'),(A+'f1_door_jump_zoom','Jumping at the door')),Z)
y=row(y,tuple((A+'g_fall_%d_zoom'%h,'Picture 1, no taps: y %d'%h) for h in (560,640,700,760))+((A+'h_coats_hall_zoom','The nine coats (by hand)'),(A+'h_coats_shaft_zoom','The coats in the dark (by hand)')),Z)
y=row(y,tuple((B+'g_fall_%d_zoom'%h,'Picture 2, the same: y %d'%h) for h in (560,640,700,760)),Z)
strip=Image.open(R+'/door_strip.jpg').convert('RGB'); strip=strip.resize((1646,round(1646*strip.height/strip.width)),Image.LANCZOS)
S.put(16,y,strip,'Going in at the door, every 1/30 s: Level 13 above Level 7')
S.save(R+'/step-by-step-in-the-page.jpg')
