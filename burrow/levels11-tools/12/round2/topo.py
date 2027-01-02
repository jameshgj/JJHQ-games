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
R={'surface':(84,290),'1R':(350,400),'1L':(150,400),'2L':(180,520),'2R':(350,520),'door room':(300,650),'decoyA':(40,400),'decoyB':(40,520),'decoyC':(150,650),'outside':(20,800)}
real={'gap1':(370,300,396,310),'wall1':(248,328,286,430),'gap2':(152,430,178,440),'wall2':(258,456,296,560),'gap3':(356,560,382,570)}
dec={'A':(54,300,80,310),'B':(76,456,110,560),'C':(116,560,142,570)}
def show(name,closed,start=(84,290)):
    o=ok.copy()
    for a,b,c,d in closed: o[b:d,a:c]=False
    s=comp(o,*start);print(name,'-> reach:',[k for k,(x,y) in R.items() if s[y,x]])
show('all soft diggable',[])
for k,v in real.items(): show('without '+k,[v])
for k,v in dec.items(): show('without decoy '+k,[v])
show('all decoys open, all five real closed',list(real.values()))
for k,v in dec.items(): show('from inside decoy '+k+' with its own opening closed',[v],R['decoy'+k])
s=comp(ok,84,290);mx=0
for x in range(480):
    run=0
    for y in range(290,700):
        if s[y,x]: run+=1; mx=max(mx,run)
        else: run=0
print('deepest non-hard column in any room from y 290 (10 of it above the surface):',mx)
# distances between decoy openings and real openings (rectangle to rectangle; walls: the part a Tunnel cuts, floor-18..floor)
cut=dict(real,wall1=(250,412,282,430),wall2=(262,542,294,560)); dc=dict(dec,B=(76,542,108,560))
def d(p,q): return np.hypot(max(q[0]-p[2],p[0]-q[2],0),max(q[1]-p[3],p[1]-q[3],0))
for k,v in dc.items(): n=min(cut,key=lambda r:d(v,cut[r])); print('decoy',k,v,'nearest real',n,'%.0f'%d(v,cut[n]))
best=[]
for x in range(480):
    run=0
    for y in range(290,700):
        if s[y,x]:
            run+=1
            if run>=170: best.append((x,y-run+1,y))
        else: run=0
xs=sorted(set(b[0] for b in best)); print('columns with 170+ of non-hard:',xs[:3],'...',xs[-3:] if xs else '', {(b[1]) for b in best})
