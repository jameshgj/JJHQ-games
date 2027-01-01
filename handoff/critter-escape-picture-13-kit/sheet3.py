from common import *
S=Sheet(1900,2600); PG=R+'/shots/page/'; W=266
S.text(16,14,'Step by Step in the page (390 x 844 phone, shot at twice the density)',24,'Bold')
def row(y,items,crop=None):
    x=16
    for n,lab in items:
        i=Image.open(PG+n+'.png').convert('RGB'); k=i.width/390
        if crop: i=i.crop(tuple(round(c*k) for c in crop))
        S.put(x,y,i.resize((W,round(W*i.height/i.width)),Image.LANCZOS),lab); x+=W+10
    return S.mh+22
Z=(0,130,390,600)
y=row(52,(('a_start','The start'),('b_guard','The guard in the passage'),('c_stair_half','The first stair'),('d_second_stair','The second, begun on it'),('e_stairs_done','Both stairs done'),('f2_door_open','The door open')))
y=row(y,(('a_start_zoom','The burrow'),('b_guard_zoom','The guard'),('c_stair_half_zoom','The first stair'),('d_second_stair_zoom','The second stair'),('e_stairs_done_zoom','The stairs over the foothold'),('f1_door_jump_zoom','Jumping at the door')),Z)
y=row(y,tuple(('g_fall_%d_zoom'%h,'No taps: falling, y %d'%h) for h in (560,640,700,760))+(('h_coats_hall_zoom','The nine coats (by hand)'),('h_coats_shaft_zoom','The coats in the dark (by hand)')),Z)
strip=Image.open(R+'/door_strip.jpg').convert('RGB'); strip=strip.resize((1646,round(1646*strip.height/strip.width)),Image.LANCZOS)
S.put(16,y,strip,'Going in at the door, every 1/30 s: Level 13 above Level 7')
S.save(R+'/step-by-step-in-the-page.jpg')
