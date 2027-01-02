import numpy as np
from collections import deque
m=np.fromfile('/home/claude/work/critter/levels/blue-ice/mask.bin',dtype=np.uint8).reshape(1040,480)
print('water cells',int((m&4>0).sum()))
ok=(m&2)==0   # anything not hard: air, snow, soil
def comp(ok,sx,sy):
    seen=np.zeros_like(ok);seen[sy,sx]=1;q=deque([(sx,sy)])
    while q:
        x,y=q.popleft()
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                a,b=x+dx,y+dy
                if 0<=a<480 and 0<=b<1040 and ok[b,a] and not seen[b,a]: seen[b,a]=1;q.append((a,b))
    return seen
R={'surface':(84,290),'1R':(350,400),'1L':(150,400),'2L':(150,520),'2R':(350,520),'3':(200,650),'outside':(20,400),'soil':(200,800)}
O={'gap1':(370,300,396,310),'wall1':(248,328,286,430),'gap2':(152,430,178,440),'wall2':(258,456,296,560),'gap3':(356,560,382,570)}
def show(name,ok):
    s=comp(ok,84,290);print(name,'-> reach from surface:',[k for k,(x,y) in R.items() if s[y,x]])
show('all soft diggable',ok)
for k,(a,b,c,d) in O.items():
    o=ok.copy();o[b:d,a:c]=False;show('without '+k,o)
# longest possible fall: no fall can go through hard ground
s=comp(ok,84,290)
mx=0
for x in range(480):
    run=0
    for y in range(290,1040):
        if s[y,x]: run+=1; mx=max(mx,run if y<700 else run)
        else: run=0
print('deepest column of non-hard reachable cells from y 290:',mx,'(minus 10 above the surface)')
